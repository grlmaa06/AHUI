from datetime import datetime, timezone
from urllib.parse import urlparse

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from database import push_subscriptions_collection

from services.auth_service import get_current_user

from services.notification_service import (
    get_public_key,
    notify_user
)

router = APIRouter(
    prefix="/notifications",
    tags=["Notifications"]
)


class PushKeys(BaseModel):
    p256dh: str = Field(min_length=1, max_length=256)
    auth: str = Field(min_length=1, max_length=256)


class PushSubscription(BaseModel):
    endpoint: str = Field(max_length=2048)
    keys: PushKeys
    expirationTime: float | None = None


class UnsubscribeRequest(BaseModel):
    endpoint: str


@router.get("/public-key")
def public_key():

    return {
        "public_key": get_public_key()
    }


@router.post("/subscribe")
def subscribe(
    subscription: PushSubscription,
    user: dict = Depends(get_current_user)
):

    parsed = urlparse(subscription.endpoint)

    allowed_hosts = (
        "fcm.googleapis.com",
        "push.services.mozilla.com",
        "web.push.apple.com",
        "notify.windows.com"
    )

    host = parsed.hostname or ""

    valid_host = any(
        host == allowed or host.endswith("." + allowed)
        for allowed in allowed_hosts
    )

    if (
        parsed.scheme != "https"
        or not valid_host
        or parsed.username
        or parsed.password
        or parsed.port not in (None, 443)
    ):

        raise HTTPException(
            status_code=400,
            detail="Invalid push endpoint"
        )

    push_subscriptions_collection.update_one(
        {
            "endpoint": subscription.endpoint
        },
        {
            "$set": {
                "user_id": str(user["_id"]),
                "subscription": subscription.model_dump(),
                "updated_at": datetime.now(timezone.utc)
            }
        },
        upsert=True
    )

    return {
        "message": "Notifications enabled",
        "enabled": True
    }


@router.post("/unsubscribe")
def unsubscribe(
    request: UnsubscribeRequest,
    user: dict = Depends(get_current_user)
):

    push_subscriptions_collection.delete_one({
        "user_id": str(user["_id"]),
        "endpoint": request.endpoint
    })

    return {
        "message": "Notifications disabled",
        "enabled": False
    }


@router.get("/status")
def notification_status(
    user: dict = Depends(get_current_user)
):

    count = push_subscriptions_collection.count_documents({
        "user_id": str(user["_id"])
    })

    return {
        "enabled": count > 0,
        "devices": count
    }


@router.post("/test")
def test_notification(
    user: dict = Depends(get_current_user)
):

    sent = notify_user(
        str(user["_id"]),
        "AHUI — Туршилтын мэдэгдэл",
        "Таны мэдэгдлийн тохиргоо ажиллаж байна."
    )

    if sent == 0:

        raise HTTPException(
            status_code=400,
            detail="No notification delivered"
        )

    return {
        "message": "Notification sent",
        "sent": sent
    }