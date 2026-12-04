import os
import json
import base64

from pathlib import Path

from dotenv import load_dotenv
from pywebpush import webpush, WebPushException

from cryptography.hazmat.primitives import serialization

from database import push_subscriptions_collection

load_dotenv()

BASE_DIR = Path(__file__).resolve().parents[1]

PRIVATE_KEY = BASE_DIR / os.getenv(
    "VAPID_PRIVATE_KEY", "private_key.pem"
)

PUBLIC_KEY = BASE_DIR / os.getenv(
    "VAPID_PUBLIC_KEY", "public_key.pem"
)

VAPID_SUBJECT = os.environ["VAPID_SUBJECT"]


def get_public_key():

    public_key = serialization.load_pem_public_key(
        PUBLIC_KEY.read_bytes()
    )

    raw_key = public_key.public_bytes(
        encoding=serialization.Encoding.X962,
        format=serialization.PublicFormat.UncompressedPoint
    )

    return base64.urlsafe_b64encode(
        raw_key
    ).decode().rstrip("=")


def send_notification(subscription, title, body):

    try:

        webpush(
            subscription_info=subscription["subscription"],
            data=json.dumps({
                "title": title,
                "body": body,
                "tag": "ahui-reminder"
            }, ensure_ascii=False),
            vapid_private_key=str(PRIVATE_KEY),
            vapid_claims={
                "sub": VAPID_SUBJECT
            },
            ttl=3600,
            timeout=15
        )

        return True

    except WebPushException as error:

        if error.response is not None:

            if error.response.status_code in [404, 410]:

                push_subscriptions_collection.delete_one({
                    "_id": subscription["_id"]
                })

        print("Push notification failed")

        return False

    except Exception as error:

        print("Notification error:", type(error).__name__)

        return False


def notify_user(user_id, title, body):

    subscriptions = list(
        push_subscriptions_collection.find({
            "user_id": user_id
        })
    )

    sent = 0

    for subscription in subscriptions:

        if send_notification(
            subscription,
            title,
            body
        ):
            sent += 1

    return sent