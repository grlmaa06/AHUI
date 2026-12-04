from fastapi import APIRouter, Depends, HTTPException

from services.auth_service import get_current_user
from services.agent_service import generate_advice

from routers.products import (
    check_household,
    get_products
)

from routers.budgets import get_budget
from routers.reminders import get_reminders
from routers.shopping_list import get_shopping_list

router = APIRouter(
    prefix="/agent",
    tags=["AI Agent"]
)


@router.post("/analyze")
def analyze_household(
    household_id: str,
    user: dict = Depends(get_current_user)
):

    household = check_household(
        household_id,
        user
    )

    products = get_products(
        household_id,
        user
    )

    budget = get_budget(
        household_id,
        user
    )

    reminders = get_reminders(
        household_id,
        user
    )

    shopping = get_shopping_list(
        household_id,
        user
    )

    context = {

        "household": {
            "member_count": household["member_count"]
        },

        "products": [
            {
                "name": product["name"],
                "category": product["category"],
                "quantity": product["quantity"],
                "unit": product["unit"],
                "remaining_percentage": product[
                    "remaining_percentage"
                ],
                "status": product["status"],
                "consumption_prediction": product.get(
                    "consumption_prediction"
                )
            }
            for product in products
        ],

        "budget": {
            "monthly_budget": budget["monthly_budget"],
            "total_spent": budget["total_spent"],
            "remaining_budget": budget["remaining_budget"]
        },

        "reminders": reminders["reminders"],

        "shopping_list": shopping["items"],

        "estimated_shopping_total": shopping[
            "estimated_total"
        ],

        "within_budget": shopping["within_budget"]
    }

    try:

        advice = generate_advice(context)

        if not advice:
            raise ValueError("Empty AI response")

    except Exception as error:

        print(type(error).__name__)

        raise HTTPException(
            status_code=502,
            detail="AI advice generation failed"
        )

    return {
        "household_id": household_id,
        "advice": advice,
        "budget": budget,
        "reminders": reminders,
        "shopping_list": shopping
    }