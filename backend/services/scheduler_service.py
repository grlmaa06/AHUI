from datetime import datetime, timezone
from zoneinfo import ZoneInfo

from pymongo.errors import DuplicateKeyError

from database import (
    households_collection,
    products_collection,
    push_subscriptions_collection,
    notification_logs_collection,
)

from routers.reminders import build_reminders

from services.notification_service import notify_user


def build_notification_message(household_name, reminders):
    """Compose a small, factual message from already ranked reminders."""
    labels = []
    for item in reminders[:3]:
        name = item["product_name"]
        days = item.get("estimated_days_remaining")
        if item["status"] == "empty":
            label = "дууссан"
        elif days is not None and days <= 0:
            label = "дууссан байж болзошгүй"
        elif item["status"] in {"urgent", "predicted_low"} and days is not None:
            label = f"~{days:g} хоног"
        else:
            label = "нөөц багассан"
        labels.append(f"{name} ({label})")
    other = len(reminders) - len(labels)
    body = f"{household_name}: " + ", ".join(labels)
    if other > 0:
        body += f" болон {other} бусад"
    return "AHUI — Нөөцийн сануулга", body + ". Үлдэгдлээ шалгаарай."


def check_and_send_reminders():

    print("[AHUI] Checking automatic reminders...")

    now = datetime.now(timezone.utc)

    today = now.astimezone(
        ZoneInfo("Asia/Ulaanbaatar")
    ).strftime("%Y-%m-%d")

    sent_count = 0

    for household in households_collection.find():

        household_id = str(household["_id"])

        members = household.get("members", [])

        products = products_collection.find({
            "household_id": household_id
        })
        reminders = build_reminders(products)["reminders"]

        if not reminders:
            continue

        title, body = build_notification_message(household["name"], reminders)

        for member_id in members:

            user_id = str(member_id)

            has_subscription = (
                push_subscriptions_collection.find_one({
                    "user_id": user_id
                })
            )

            if not has_subscription:
                continue

            log_id = f"{user_id}:{household_id}:{today}"

            try:
                notification_logs_collection.insert_one({
                    "_id": log_id,
                    "user_id": user_id,
                    "household_id": household_id,
                    "date": today,
                    "status": "processing",
                    "created_at": now
                })

            except DuplicateKeyError:
                continue

            try:

                sent = notify_user(
                    user_id,
                    title,
                    body
                )

                if sent > 0:

                    notification_logs_collection.update_one(
                        {"_id": log_id},
                        {
                            "$set": {
                                "status": "sent",
                                "sent_devices": sent,
                                "sent_at": datetime.now(
                                    timezone.utc
                                )
                            }
                        }
                    )

                    sent_count += sent

                else:

                    notification_logs_collection.delete_one({
                        "_id": log_id
                    })

            except Exception as error:

                notification_logs_collection.delete_one({
                    "_id": log_id
                })

                print(
                    "[AHUI] Notification error:",
                    type(error).__name__
                )

    print(
        f"[AHUI] Reminder check complete. "
        f"Sent: {sent_count}"
    )

    return sent_count
