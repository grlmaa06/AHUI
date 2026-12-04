import secrets
import hashlib

from datetime import datetime, timedelta, timezone

from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from database import (
    households_collection,
    users_collection,
    invitations_collection
)

from services.auth_service import get_current_user
from routers.products import check_household

router = APIRouter(
    prefix="/family",
    tags=["Family Sharing"]
)


class JoinRequest(BaseModel):
    code: str = Field(min_length=8, max_length=64)


def hash_code(code):
    return hashlib.sha256(
        code.encode()
    ).hexdigest()


def check_owner(household_id, user):

    household = check_household(
        household_id, user
    )

    if household["owner_id"] != str(user["_id"]):

        raise HTTPException(
            status_code=403,
            detail="Only household owner can manage members"
        )

    return household


@router.post("/invite")
def create_invitation(
    household_id: str,
    user: dict = Depends(get_current_user)
):

    check_owner(household_id, user)

    code = secrets.token_urlsafe(16)

    now = datetime.now(timezone.utc)

    expires_at = now + timedelta(hours=24)

    invitations_collection.insert_one({
        "household_id": household_id,
        "code_hash": hash_code(code),
        "created_by": str(user["_id"]),
        "created_at": now,
        "expires_at": expires_at,
        "used": False
    })

    return {
        "code": code,
        "expires_at": expires_at,
        "message": "Invitation created"
    }


@router.post("/join")
def join_household(
    request: JoinRequest,
    user: dict = Depends(get_current_user)
):

    user_id = str(user["_id"])

    now = datetime.now(timezone.utc)

    with invitations_collection.database.client.start_session() as session:

        with session.start_transaction():

            invitation = invitations_collection.find_one({
                "code_hash": hash_code(request.code.strip()),
                "used": False,
                "expires_at": {"$gt": now}
            }, session=session)

            if not invitation:

                raise HTTPException(
                    status_code=400,
                    detail="Invalid or expired invitation"
                )

            household_id = invitation["household_id"]

            household = households_collection.find_one({
                "_id": ObjectId(household_id)
            }, session=session)

            if not household:

                raise HTTPException(
                    status_code=404,
                    detail="Household not found"
                )

            if user_id in household["members"]:

                return {
                    "household_id": household_id,
                    "message": "Already a member"
                }

            result = invitations_collection.update_one(
                {
                    "_id": invitation["_id"],
                    "used": False,
                    "expires_at": {"$gt": now}
                },
                {
                    "$set": {
                        "used": True,
                        "used_by": user_id,
                        "used_at": now
                    }
                },
                session=session
            )

            if result.modified_count != 1:

                raise HTTPException(
                    status_code=409,
                    detail="Invitation already used"
                )

            households_collection.update_one(
                {"_id": ObjectId(household_id)},
                {
                    "$addToSet": {
                        "members": user_id
                    }
                },
                session=session
            )

    return {
        "household_id": household_id,
        "message": "Successfully joined household"
    }


@router.get("/members")
def get_members(
    household_id: str,
    user: dict = Depends(get_current_user)
):

    household = check_household(
        household_id, user
    )

    members = []

    for member_id in household["members"]:

        if not ObjectId.is_valid(member_id):
            continue

        member = users_collection.find_one(
            {"_id": ObjectId(member_id)},
            {
                "name": 1,
                "email": 1
            }
        )

        if member:

            members.append({
                "id": str(member["_id"]),
                "name": member["name"],
                "email": member["email"],
                "role": (
                    "owner"
                    if member_id == household["owner_id"]
                    else "member"
                )
            })

    return {
        "household_id": household_id,
        "total_members": len(members),
        "members": members
    }


@router.delete("/members/{member_id}")
def remove_member(
    member_id: str,
    household_id: str,
    user: dict = Depends(get_current_user)
):

    household = check_owner(
        household_id, user
    )

    if member_id == household["owner_id"]:

        raise HTTPException(
            status_code=400,
            detail="Cannot remove household owner"
        )

    result = households_collection.update_one(
        {
            "_id": ObjectId(household_id),
            "owner_id": str(user["_id"]),
            "members": member_id
        },
        {
            "$pull": {
                "members": member_id
            }
        }
    )

    if result.modified_count == 0:

        raise HTTPException(
            status_code=404,
            detail="Member not found"
        )

    return {
        "message": "Member removed"
    }