from datetime import datetime, timezone
from zoneinfo import ZoneInfo

from pymongo.errors import DuplicateKeyError

from database import (
    households_collection,
    products_collection,
    push_subscriptions_collection,
    notification_logs_collection,
)

from routers.reminders import get_product_reminder

from services.notification_service import notify_user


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

        reminders = []

        products = products_collection.find({
            "household_id": household_id
        })

        for product in products:

            reminder = get_product_reminder(product)

            if reminder:
                reminders.append(reminder)

        if not reminders:
            continue

        reminders.sort(
            key=lambda item: (
                0 if item["priority"] == "high" else 1,
                item["estimated_days_remaining"]
                if item["estimated_days_remaining"] is not None
                else float("inf")
            )
        )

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

            names = [
                item["product_name"]
                for item in reminders[:3]
            ]

            product_names = ", ".join(names)

            remaining = len(reminders) - len(names)

            if remaining > 0:
                product_names += f" болон {remaining} бусад"

            title = "AHUI — Нөөцийн сануулга"

            body = (
                f"{household['name']}: "
                f"{product_names} бүтээгдэхүүний "
                "нөөцөө шалгаарай."
            )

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