from datetime import datetime, timedelta, timezone
from database import consumption_history_collection


def calculate_consumption(product):

    now = datetime.now(timezone.utc)
    start_date = now - timedelta(days=30)

    history = list(
        consumption_history_collection.find({
            "product_id": str(product["_id"]),
            "household_id": product["household_id"],
            "created_at": {"$gte": start_date}
        }).sort("created_at", 1)
    )

    quantity = product["quantity"]

    result = {
        "history_count": len(history),
        "average_daily_consumption": None,
        "estimated_days_remaining": None,
        "estimated_empty_date": None,
        "prediction_status": "insufficient_data"
    }

    if quantity == 0:
        result["estimated_days_remaining"] = 0
        result["prediction_status"] = "empty"
        return result

    if len(history) < 3:
        return result

    first_date = history[0]["created_at"]

    if first_date.tzinfo is None:
        first_date = first_date.replace(
            tzinfo=timezone.utc
        )

    days = (now - first_date).total_seconds() / 86400

    if days < 3:
        return result

    # Эхний бүртгэлийн хэрэглээ яг хэзээ эхэлснийг мэдэхгүй тул тооцоонд оруулахгүй.
    
    total_consumed = sum(
        item["consumed_quantity"]
        for item in history[1:]
    )

    average_daily = total_consumed / days

    if average_daily <= 0:
        return result

    estimated_days = quantity / average_daily

    estimated_date = now + timedelta(
        days=min(estimated_days, 36500)
    )

    result.update({
        "average_daily_consumption": round(
            average_daily, 2
        ),
        "estimated_days_remaining": round(
            estimated_days, 1
        ),
        "estimated_empty_date": (
            estimated_date.isoformat()
            if estimated_days <= 36500
            else None
        ),
        "prediction_status": "estimated"
    })

    return result