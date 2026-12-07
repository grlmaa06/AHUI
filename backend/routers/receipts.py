from datetime import datetime, timezone
from io import BytesIO

from PIL import Image
from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    UploadFile,
    File,
    Form
)

from database import receipts_collection
from services.auth_service import get_current_user
from services.gemini_service import read_receipt
from routers.products import check_household

router = APIRouter(
    prefix="/receipts",
    tags=["Receipts"]
)


@router.post("/scan", status_code=201)
def scan_receipt(
    household_id: str = Form(...),
    file: UploadFile = File(...),
    user: dict = Depends(get_current_user)
):

    check_household(household_id, user)

    image_bytes = file.file.read(
        10 * 1024 * 1024 + 1
    )

    if len(image_bytes) > 10 * 1024 * 1024:
        raise HTTPException(
            400, "File must be smaller than 10MB"
        )

    if image_bytes.startswith(b"%PDF-"):
        mime_type = "application/pdf"

    else:
        try:
            with Image.open(BytesIO(image_bytes)) as image:
                image_format = image.format
                image.verify()

        except Exception:
            raise HTTPException(
                400, "Invalid image or PDF file"
            )

        allowed_formats = {
            "JPEG": "image/jpeg",
            "PNG": "image/png",
            "WEBP": "image/webp"
        }

        if image_format not in allowed_formats:
            raise HTTPException(
                400, "Only JPG, PNG, WEBP and PDF are supported"
            )

        mime_type = allowed_formats[image_format]

    try:
        extracted_data = read_receipt(
            image_bytes,
            mime_type
        )

    except Exception as e:
        print("Gemini error type:", type(e).__name__, flush=True)
        print("Gemini error code:", getattr(e, "code", None), flush=True)
        print("Gemini error status:", getattr(e, "status", None), flush=True)
        print("Gemini error message:", getattr(e, "message", None), flush=True)

        raise HTTPException(
            status_code=502,
            detail="Gemini receipt processing failed"
        )

    receipt = {
        "household_id": household_id,
        "user_id": str(user["_id"]),
        "filename": file.filename,
        "status": "pending",
        "extracted_data": extracted_data,
        "created_at": datetime.now(timezone.utc)
    }

    result = receipts_collection.insert_one(receipt)

    receipt["_id"] = str(result.inserted_id)

    return receipt


@router.get("")
def get_receipts(
    household_id: str,
    user: dict = Depends(get_current_user)
):

    check_household(household_id, user)

    receipts = list(
        receipts_collection.find({
            "household_id": household_id
        }).sort("created_at", -1)
    )

    for receipt in receipts:
        receipt["_id"] = str(receipt["_id"])

    return receipts


from bson import ObjectId
from datetime import time
from zoneinfo import ZoneInfo
from pymongo import ReturnDocument

from database import (
    client,
    products_collection,
    purchases_collection
)

from models.schemas import ReceiptConfirm


@router.post("/{receipt_id}/confirm")
def confirm_receipt(
    receipt_id: str,
    data: ReceiptConfirm,
    user: dict = Depends(get_current_user)
):

    if not ObjectId.is_valid(receipt_id):
        raise HTTPException(400, "Invalid receipt ID")

    receipt = receipts_collection.find_one({
        "_id": ObjectId(receipt_id)
    })

    if not receipt:
        raise HTTPException(404, "Receipt not found")

    household_id = receipt["household_id"]

    check_household(household_id, user)

    if receipt["status"] != "pending":
        raise HTTPException(
            409, "Receipt already confirmed"
        )

    items_total = sum(
        item.total_price for item in data.items
    )

    if abs(items_total - data.total_amount) > 0.01:
        raise HTTPException(
            400, "Item prices do not match receipt total"
        )

    now = datetime.now(timezone.utc)

    purchase_date = datetime.combine(
        data.purchase_date,
        time.min,
        tzinfo=ZoneInfo("Asia/Ulaanbaatar")
    ).astimezone(timezone.utc)

    if data.purchase_date > datetime.now(
        ZoneInfo("Asia/Ulaanbaatar")
    ).date():
        raise HTTPException(
            400, "Purchase date cannot be in the future"
        )

    updated_products = []

    with client.start_session() as session:
        with session.start_transaction():

            claimed = receipts_collection.update_one(
                {
                    "_id": ObjectId(receipt_id),
                    "status": "pending"
                },
                {
                    "$set": {
                        "status": "confirmed",
                        "confirmed_at": now,
                        "confirmed_by": str(user["_id"]),
                        "confirmed_data": data.model_dump(
                            mode="json"
                        )
                    }
                },
                session=session
            )

            if claimed.modified_count != 1:
                raise HTTPException(
                    409, "Receipt already confirmed"
                )

            for item in data.items:

                name = item.name.strip()

                if not name:
                    raise HTTPException(
                        400, "Product name is required"
                    )

                existing_product = products_collection.find_one(
                    {
                        "household_id": household_id,
                        "name": name,
                        "unit": item.unit
                    },
                    session=session
                )

                if existing_product:

                    product = products_collection.find_one_and_update(
                        {"_id": existing_product["_id"]},
                        {
                            "$inc": {
                                "quantity": item.quantity
                            },
                            "$set": {
                                "updated_at": now
                            }
                        },
                        return_document=ReturnDocument.AFTER,
                        session=session
                    )

                    product_id = product["_id"]
                    new_quantity = product["quantity"]

                else:

                    new_product = {
                        "household_id": household_id,
                        "name": name,
                        "category": item.category,
                        "quantity": item.quantity,
                        "unit": item.unit,
                        "full_quantity": item.full_quantity,
                        "min_quantity": item.full_quantity * 0.25,
                        "price": round(
                            item.total_price
                            / item.quantity
                            * item.full_quantity,
                            2
                        ),
                        "created_at": now,
                        "updated_at": now
                    }

                    result = products_collection.insert_one(
                        new_product,
                        session=session
                    )

                    product_id = result.inserted_id
                    new_quantity = item.quantity

                purchases_collection.insert_one(
                    {
                        "household_id": household_id,
                        "product_id": str(product_id),
                        "product_name": name,
                        "quantity": item.quantity,
                        "total_price": item.total_price,
                        "receipt_id": receipt_id,
                        "user_id": str(user["_id"]),
                        "created_at": purchase_date,
                        "recorded_at": now
                    },
                    session=session
                )

                updated_products.append({
                    "product_id": str(product_id),
                    "name": name,
                    "quantity": new_quantity,
                    "unit": item.unit
                })

    return {
        "message": "Receipt confirmed successfully",
        "receipt_id": receipt_id,
        "status": "confirmed",
        "total_amount": data.total_amount,
        "updated_products": updated_products
    }