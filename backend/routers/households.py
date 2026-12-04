from datetime import datetime, timezone

from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from database import households_collection
from models.schemas import HouseholdCreate
from services.auth_service import get_current_user

router = APIRouter(
    prefix="/households",
    tags=["Households"]
)


class HouseholdUpdate(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    member_count: int = Field(gt=0)
    monthly_budget: float = Field(ge=0)


def household_response(household):

    household["_id"] = str(household["_id"])

    return household


@router.post("", status_code=201)
def create_household(
    household: HouseholdCreate,
    user: dict = Depends(get_current_user)
):

    user_id = str(user["_id"])

    new_household = {
        "name": household.name,
        "owner_id": user_id,
        "member_count": household.member_count,
        "monthly_budget": household.monthly_budget,
        "members": [user_id],
        "created_at": datetime.now(timezone.utc)
    }

    result = households_collection.insert_one(
        new_household
    )

    new_household["_id"] = result.inserted_id

    return household_response(new_household)


@router.get("")
def get_households(
    user: dict = Depends(get_current_user)
):

    households = households_collection.find({
        "members": str(user["_id"])
    })

    return [
        household_response(household)
        for household in households
    ]


@router.get("/{household_id}")
def get_household(
    household_id: str,
    user: dict = Depends(get_current_user)
):

    if not ObjectId.is_valid(household_id):

        raise HTTPException(
            status_code=400,
            detail="Invalid household ID"
        )

    household = households_collection.find_one({
        "_id": ObjectId(household_id),
        "members": str(user["_id"])
    })

    if not household:

        raise HTTPException(
            status_code=404,
            detail="Household not found"
        )

    return household_response(household)


@router.patch("/{household_id}")
def update_household(
    household_id: str,
    update: HouseholdUpdate,
    user: dict = Depends(get_current_user)
):

    if not ObjectId.is_valid(household_id):

        raise HTTPException(
            status_code=400,
            detail="Invalid household ID"
        )

    household = households_collection.find_one({
        "_id": ObjectId(household_id),
        "members": str(user["_id"])
    })

    if not household:

        raise HTTPException(
            status_code=404,
            detail="Household not found"
        )

    if household["owner_id"] != str(user["_id"]):

        raise HTTPException(
            status_code=403,
            detail="Only household owner can edit settings"
        )

    if not update.name.strip():

        raise HTTPException(
            status_code=400,
            detail="Household name is required"
        )

    households_collection.update_one(
        {
            "_id": ObjectId(household_id),
            "owner_id": str(user["_id"])
        },
        {
            "$set": {
                "name": update.name.strip(),
                "member_count": update.member_count,
                "monthly_budget": update.monthly_budget,
                "updated_at": datetime.now(timezone.utc)
            }
        }
    )

    updated_household = households_collection.find_one({
        "_id": ObjectId(household_id)
    })

    return household_response(updated_household)