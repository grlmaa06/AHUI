from math import isfinite

from fastapi import APIRouter, Depends

from database import products_collection
from services.auth_service import get_current_user
from services.consumption_service import calculate_consumption
from routers.products import check_household

router = APIRouter(prefix="/reminders", tags=["Reminders"])

# Consistent thresholds for all AHUI features.
URGENT_DAYS = 1
LOW_DAYS = 3


def get_product_reminder(product, prediction=None):
    # A supplied prediction must come from the server's product response,
    # never from a request body or from the Instacart repurchase model.
    if prediction is None:
        prediction = calculate_consumption(product)

    days = prediction.get("estimated_days_remaining")
    if (prediction.get("prediction_status") != "estimated" or
            not isinstance(days, (int, float)) or not isfinite(days)):
        days = None

    quantity = product["quantity"]
    minimum = product["min_quantity"]

    if quantity <= 0:
        priority, status = "high", "empty"
        message = "Бүртгэгдсэн нөөц дууссан байна."
        days = 0
    elif days is not None and days <= 0:
        priority, status = "high", "urgent"
        message = "Таамгаар дууссан байж болзошгүй. Бодит үлдэгдлээ шалгаарай."
    elif days is not None and days <= URGENT_DAYS:
        priority, status = "high", "urgent"
        message = f"Ойролцоогоор {days:g} хоногийн нөөцтэй. Үлдэгдлээ шалгаарай."
    elif days is not None and days <= LOW_DAYS:
        priority, status = "medium", "predicted_low"
        message = f"Ойролцоогоор {days:g} хоногийн дараа дуусах төлөвтэй."
    elif quantity <= minimum:
        priority, status = "medium", "low"
        message = "Бүртгэгдсэн нөөц доод хязгаарт хүрсэн байна."
    else:
        return None

    return {
        "product_id": str(product["_id"]),
        "product_name": product["name"],
        "quantity": quantity,
        "unit": product["unit"],
        "priority": priority,
        "status": status,
        "message": message,
        "estimated_days_remaining": days,
        "average_daily_consumption": prediction.get("average_daily_consumption"),
        "estimated_empty_date": prediction.get("estimated_empty_date"),
        "prediction_method": prediction.get("prediction_method"),
        "prediction_status": prediction.get("prediction_status"),
        "history_count": prediction.get("history_count", 0),
    }


def reminder_sort_key(item):
    days = item.get("estimated_days_remaining")
    return (
        0 if item["status"] == "empty" else 1,
        0 if item["priority"] == "high" else 1,
        days if days is not None else float("inf"),
        str(item["product_id"]),
    )


def build_reminders(products):
    reminders = []
    for product in products:
        reminder = get_product_reminder(
            product, product.get("consumption_prediction")
        )
        if reminder:
            reminders.append(reminder)
    reminders.sort(key=reminder_sort_key)

    return {"total": len(reminders), "reminders": reminders}


@router.get("")
def get_reminders(household_id: str, user: dict = Depends(get_current_user)):
    check_household(household_id, user)
    products = products_collection.find({"household_id": household_id})
    return build_reminders(products)
