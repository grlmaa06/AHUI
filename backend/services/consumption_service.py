from datetime import datetime, timedelta, timezone
from math import isfinite

import numpy as np
from sklearn.linear_model import LinearRegression

from database import consumption_history_collection


def _utc(value):
    if not isinstance(value, datetime):
        return None
    if value.tzinfo is None:
        return value.replace(tzinfo=timezone.utc)
    return value.astimezone(timezone.utc)


def _rates(points):
    """Fit using observations available up to this moment only."""
    x = np.array([p[0] for p in points], dtype=float)
    y = np.array([p[1] for p in points], dtype=float)

    baseline = y[-1] / x[-1]

    model = LinearRegression()
    model.fit(x.reshape(-1, 1), y)
    learned = float(model.coef_[0])

    return float(baseline), learned


def calculate_consumption(product):
    now = datetime.now(timezone.utc)
    quantity = float(product["quantity"])

    history = list(
        consumption_history_collection.find({
            "product_id": str(product["_id"]),
            "household_id": product["household_id"],
            "created_at": {
                "$gte": now - timedelta(days=30),
                "$lte": now
            }
        }).sort("created_at", 1)
    )

    result = {
        "history_count": len(history),
        "average_daily_consumption": None,
        "estimated_days_remaining": None,
        "estimated_empty_date": None,
        "prediction_status": "insufficient_data",
        "prediction_method": None,
        "validation_samples": 0,
        "validation_mae_baseline": None,
        "validation_mae_linear": None,
        "observed_days": None
    }

    if quantity == 0:
        result.update(
            estimated_days_remaining=0,
            prediction_status="empty",
            prediction_method="actual_stock"
        )
        return result

    # After a recorded stockout, do not infer consumption over the gap
    # before a later restock. Only use the latest observed stock cycle.
    rows = []
    for row in history:
        date = _utc(row.get("created_at"))
        try:
            consumed = float(row.get("consumed_quantity", 0))
        except (ValueError, TypeError):
            continue
        if date is None or not isfinite(consumed) or consumed <= 0:
            continue
        if rows and rows[-1].get("current_quantity") == 0:
            rows = []
        rows.append({
            "date": date,
            "consumed": consumed,
            "current_quantity": row.get("current_quantity")
        })

    if len(rows) < 3:
        return result

    # First event is an anchor: its prior consumption start is unknown.
    first_date = rows[0]["date"]
    points = [(0.0, 0.0)]
    cumulative = 0.0

    for row in rows[1:]:
        day = (row["date"] - first_date).total_seconds() / 86400
        cumulative += row["consumed"]

        if day <= points[-1][0]:
            # No observable time interval for this event. Avoid dividing
            # by zero; combine with the preceding observed point.
            if day > 0:
                points[-1] = (day, cumulative)
            else:
                # Same timestamp as anchor: its start time is unknown.
                cumulative = 0.0
        else:
            points.append((day, cumulative))

    observed_days = points[-1][0]
    result["observed_days"] = round(observed_days, 2)
    if len(points) < 3 or observed_days < 3:
        return result

    baseline, learned = _rates(points)
    if not isfinite(baseline) or baseline <= 0:
        return result

    rate = baseline
    method = "historical_mean"

    # Rolling chronological validation: each next consumption event is
    # held out in turn. At least 3 validation intervals before ML selection.
    baseline_errors, linear_errors = [], []
    for i in range(3, len(points)):
        b, m = _rates(points[:i])
        elapsed = points[i][0] - points[i - 1][0]
        actual = points[i][1] - points[i - 1][1]

        baseline_errors.append(abs(actual - b * elapsed))
        linear_errors.append(abs(actual - max(0.0, m) * elapsed))

    if len(baseline_errors) >= 3:
        b_mae = sum(baseline_errors) / len(baseline_errors)
        m_mae = sum(linear_errors) / len(linear_errors)

        result.update(
            validation_samples=len(baseline_errors),
            validation_mae_baseline=round(b_mae, 3),
            validation_mae_linear=round(m_mae, 3)
        )

        if isfinite(learned) and learned > 0 and m_mae < b_mae:
            rate = learned
            method = "linear_regression"

    # quantity is the last recorded stock, not a live sensor reading.
    # Anchor the forecast to that snapshot so reminders advance with time.
    snapshot = _utc(product.get("updated_at"))
    last_observed = rows[-1]["date"]
    if snapshot is None or snapshot < last_observed:
        snapshot = last_observed
    if snapshot > now:
        snapshot = now

    elapsed_since_snapshot = (now - snapshot).total_seconds() / 86400
    days_from_snapshot = quantity / rate
    days_remaining = max(0.0, days_from_snapshot - elapsed_since_snapshot)

    estimated_empty_date = None
    if isfinite(days_from_snapshot) and days_from_snapshot <= 36500:
        estimated_empty_date = (
            snapshot + timedelta(days=days_from_snapshot)
        ).isoformat()

    if not isfinite(days_remaining):
        return result

    # Do not overwrite inventory or claim actual stockout from a forecast.
    result.update(
        average_daily_consumption=round(rate, 4),
        estimated_days_remaining=round(days_remaining, 1),
        estimated_empty_date=estimated_empty_date,
        prediction_status="estimated",
        prediction_method=method
    )

    return result
