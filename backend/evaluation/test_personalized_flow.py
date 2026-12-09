"""Offline integration tests: no real MongoDB writes, Gemini calls, or pushes.

Run from backend: python evaluation/test_personalized_flow.py
"""
import copy
import sys
import types
import unittest
from pathlib import Path
from unittest.mock import Mock, patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))


def stub(name, **attrs):
    module = types.ModuleType(name)
    module.__dict__.update(attrs)
    sys.modules[name] = module
    return module


# Isolate external services while importing the actual patched routers.
class DuplicateKeyError(Exception):
    pass


stub("pymongo")
stub("pymongo.errors", DuplicateKeyError=DuplicateKeyError)
stub("database", products_collection=Mock(), households_collection=Mock(),
     push_subscriptions_collection=Mock(), notification_logs_collection=Mock(),
     consumption_history_collection=Mock())
stub("services.auth_service", get_current_user=lambda: {"_id": "u1"})
calculate = Mock()
stub("services.consumption_service", calculate_consumption=calculate)
check_household = Mock(return_value={"member_count": 2})
get_products = Mock()
stub("routers.products", check_household=check_household, get_products=get_products)
budget = {"monthly_budget": 100000, "total_spent": 20000, "remaining_budget": 80000}
get_budget = Mock(return_value=budget)
stub("routers.budgets", get_budget=get_budget)
generate = Mock(return_value="Туршилтын зөвлөгөө")
stub("services.agent_service", generate_advice=generate)
notify = Mock(return_value=1)
stub("services.notification_service", notify_user=notify)

from routers import reminders, shopping_list, agent
from services import scheduler_service


def product(pid="p1", qty=800, minimum=200, days=2, rate=100, price=5000,
            status="estimated", method="historical_mean"):
    return {
        "_id": pid, "household_id": "h1", "name": pid, "category": "Хүнс",
        "quantity": qty, "min_quantity": minimum, "full_quantity": 1000,
        "unit": "g", "price": price, "remaining_percentage": qty / 10,
        "status": "empty" if qty == 0 else "low" if qty <= minimum else "normal",
        "consumption_prediction": {
            "prediction_status": status, "estimated_days_remaining": days,
            "average_daily_consumption": rate, "prediction_method": method,
            "estimated_empty_date": None, "history_count": 4,
        },
    }


class PersonalizedFlowTests(unittest.TestCase):
    def setUp(self):
        for mock in (calculate, check_household, get_products, get_budget, generate, notify):
            mock.reset_mock()
        check_household.return_value = {"member_count": 2}
        get_budget.return_value = budget
        generate.return_value = "Туршилтын зөвлөгөө"
        notify.return_value = 1

    def test_real_empty_first_and_forecast_zero_distinct(self):
        rows = [product("forecast", days=0), product("empty", qty=0, days=0, status="empty")]
        result = reminders.build_reminders(rows)["reminders"]
        self.assertEqual([r["status"] for r in result], ["empty", "urgent"])
        self.assertIn("байж болзошгүй", result[1]["message"])
        self.assertEqual(rows[0]["quantity"], 800)
        calculate.assert_not_called()

    def test_boundary_thresholds(self):
        for days, expected in [(0.1, "urgent"), (1, "urgent"),
                               (1.1, "predicted_low"), (3, "predicted_low"), (3.1, None)]:
            p = product(days=days)
            result = reminders.get_product_reminder(p, p["consumption_prediction"])
            self.assertEqual(result["status"] if result else None, expected)

    def test_insufficient_history_never_invents_days(self):
        low = product(qty=100, days=None, rate=None, status="insufficient_data", method=None)
        normal = product("p2", days=None, rate=None, status="insufficient_data", method=None)
        result = reminders.build_reminders([low, normal])["reminders"]
        self.assertEqual(len(result), 1)
        self.assertEqual(result[0]["status"], "low")
        self.assertIsNone(result[0]["estimated_days_remaining"])

    def test_raw_product_calculated_once(self):
        p = product()
        prediction = p.pop("consumption_prediction")
        calculate.return_value = prediction
        result = reminders.build_reminders([p])
        self.assertEqual(result["total"], 1)
        calculate.assert_called_once_with(p)

    def test_stale_large_stock_still_has_forecast_shopping_item(self):
        p = product(qty=3000, days=1, rate=100)
        before = copy.deepcopy(p)
        rs = reminders.build_reminders([p])
        data = shopping_list.build_shopping_list([p], budget, rs)
        item = data["items"][0]
        self.assertEqual(item["quantity_basis"], "forecast")
        self.assertEqual(item["current_quantity"], 3000)
        self.assertEqual(item["estimated_current_quantity"], 100)
        self.assertEqual(item["needed_quantity"], 900)
        self.assertEqual(item["purchase_quantity"], 1000)
        self.assertEqual(p, before)

    def test_unknown_price_not_claimed_complete(self):
        rows = [product("p1", price=0), product("p2", price=5000)]
        data = shopping_list.build_shopping_list(rows, budget, reminders.build_reminders(rows))
        self.assertEqual(data["estimated_total"], 5000)
        self.assertEqual(data["unknown_price_items"], 1)
        self.assertFalse(data["budget_estimate_complete"])
        self.assertFalse(data["items"][0]["price_known"])

    def test_no_unnecessary_purchase(self):
        p = product(days=8, qty=800)
        rs = reminders.build_reminders([p])
        self.assertEqual(shopping_list.build_shopping_list([p], budget, rs)["total_items"], 0)

    def test_agent_uses_one_snapshot_and_one_budget(self):
        rows = [product("p1", price=0, days=0), product("p2", days=2)]
        get_products.return_value = rows
        result = agent.analyze_household("h1", {"_id": "u1"})
        get_products.assert_called_once()
        get_budget.assert_called_once()
        generate.assert_called_once()
        calculate.assert_not_called()
        context = generate.call_args.args[0]
        self.assertIsNone(context["within_budget"])
        self.assertFalse(context["budget_estimate_complete"])
        self.assertEqual(context["prediction_source"], "household_consumption_history")
        self.assertEqual(context["reminders"], result["reminders"]["reminders"])
        self.assertEqual(context["shopping_list"], result["shopping_list"]["items"])

    def test_agent_over_budget_known_subtotal(self):
        get_products.return_value = [product("p1", price=100000), product("p2", price=0)]
        agent.analyze_household("h1", {"_id": "u1"})
        self.assertIs(generate.call_args.args[0]["within_budget"], False)

    def test_notification_distinguishes_real_stock_from_prediction(self):
        rs = reminders.build_reminders([product("Overdue", days=0), product("Empty", qty=0), product("Soon", days=2)])
        _, body = scheduler_service.build_notification_message("Test", rs["reminders"])
        self.assertIn("Empty (дууссан)", body)
        self.assertIn("Overdue (дууссан байж болзошгүй)", body)
        self.assertIn("Soon (~2 хоног)", body)

    def test_scheduler_daily_dedup_and_subscriptions(self):
        houses = Mock()
        houses.find.return_value = [{"_id": "h1", "name": "Test", "members": ["u1", "u2"]}]
        products = Mock()
        products.find.return_value = [product(days=1)]
        subscriptions = Mock()
        subscriptions.find_one.side_effect = lambda query: {"_id": "sub"} if query["user_id"] == "u1" else None
        logs = Mock()
        seen = set()

        def insert(doc):
            if doc["_id"] in seen:
                raise DuplicateKeyError()
            seen.add(doc["_id"])

        logs.insert_one.side_effect = insert
        with patch.multiple(scheduler_service, households_collection=houses,
                            products_collection=products, push_subscriptions_collection=subscriptions,
                            notification_logs_collection=logs):
            self.assertEqual(scheduler_service.check_and_send_reminders(), 1)
            self.assertEqual(scheduler_service.check_and_send_reminders(), 0)
        notify.assert_called_once()
        self.assertEqual(notify.call_args.args[0], "u1")
        self.assertEqual(logs.update_one.call_count, 1)


if __name__ == "__main__":
    unittest.main(verbosity=2)
