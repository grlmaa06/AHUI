from fastapi import APIRouter, Depends

from database import products_collection
from services.auth_service import get_current_user
from services.consumption_service import calculate_consumption
from routers.products import check_household

router = APIRouter(
    prefix="/reminders",
    tags=["Reminders"]
)


def get_product_reminder(product):

    prediction = calculate_consumption(product)

    days = prediction["estimated_days_remaining"]

    quantity = product["quantity"]
    minimum = product["min_quantity"]

    if quantity == 0:

        priority = "high"
        status = "empty"
        message = "Бүтээгдэхүүний нөөц дууссан байна."

    elif days is not None and days <= 1:

        priority = "high"
        status = "urgent"
        message = "Ойролцоогоор 1 хоногийн нөөц үлдсэн."

    elif days is not None and days <= 3:

        priority = "medium"
        status = "predicted_low"
        message = f"Ойролцоогоор {days} хоногийн дараа дуусна."

    elif quantity <= minimum:

        priority = "medium"
        status = "low"
        message = "Бүтээгдэхүүний нөөц багассан байна."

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
        "average_daily_consumption": prediction[
            "average_daily_consumption"
        ]
    }


@router.get("")
def get_reminders(
    household_id: str,
    user: dict = Depends(get_current_user)
):

    check_household(household_id, user)

    products = products_collection.find({
        "household_id": household_id
    })

    reminders = []

    for product in products:

        reminder = get_product_reminder(product)

        if reminder:
            reminders.append(reminder)

    reminders.sort(
        key=lambda item: (
            0 if item["priority"] == "high" else 1,
            item["estimated_days_remaining"]
            if item["estimated_days_remaining"] is not None
            else float("inf")
        )
    )

    return {
        "total": len(reminders),
        "reminders": reminders
    }