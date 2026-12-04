import math

from fastapi import APIRouter, Depends

from database import products_collection
from services.auth_service import get_current_user
from routers.products import check_household
from routers.reminders import get_product_reminder
from routers.budgets import get_budget

router = APIRouter(
    prefix="/shopping-list",
    tags=["Shopping List"]
)


@router.get("")
def get_shopping_list(
    household_id: str,
    user: dict = Depends(get_current_user)
):

    check_household(household_id, user)

    products = products_collection.find({
        "household_id": household_id
    })

    items = []

    for product in products:

        reminder = get_product_reminder(product)

        if not reminder:
            continue

        full_quantity = product["full_quantity"]
        current_quantity = product["quantity"]

        daily = reminder["average_daily_consumption"]

        target_quantity = full_quantity

        if daily is not None:
            target_quantity = max(
                full_quantity,
                daily * 3
            )

        needed_quantity = max(
            0,
            target_quantity - current_quantity
        )

        if needed_quantity <= 0:
            continue

        # Бүтэн савлагаагаар худалдан авах
        package_count = math.ceil(
            needed_quantity / full_quantity
        )

        purchase_quantity = (
            package_count * full_quantity
        )

        estimated_price = round(
            package_count * product["price"],
            2
        )

        items.append({
            "product_id": str(product["_id"]),
            "name": product["name"],
            "category": product["category"],
            "current_quantity": current_quantity,
            "needed_quantity": round(needed_quantity, 2),
            "purchase_quantity": purchase_quantity,
            "package_count": package_count,
            "unit": product["unit"],
            "estimated_price": estimated_price,
            "priority": reminder["priority"],
            "status": reminder["status"],
            "message": reminder["message"],
            "estimated_days_remaining": reminder[
                "estimated_days_remaining"
            ]
        })

    items.sort(
        key=lambda item: (
            0 if item["priority"] == "high" else 1,
            item["estimated_days_remaining"]
            if item["estimated_days_remaining"] is not None
            else float("inf")
        )
    )

    estimated_total = round(
        sum(item["estimated_price"] for item in items),
        2
    )

    budget = get_budget(household_id, user)

    remaining_budget = budget["remaining_budget"]

    return {
        "items": items,
        "total_items": len(items),
        "estimated_total": estimated_total,
        "remaining_budget": remaining_budget,
        "within_budget": estimated_total <= remaining_budget
    }