import requests
import uuid

BASE_URL = "http://127.0.0.1:8000"

email = f"test_{uuid.uuid4().hex[:8]}@example.com"
password = "TestPassword123"


def test(method, path, expected=200, **kwargs):
    response = requests.request(
        method,
        BASE_URL + path,
        timeout=45,
        **kwargs
    )

    if response.status_code == expected:
        print(f"PASS | {method} {path}")
        return response.json()

    print(f"FAIL | {method} {path}")
    print(response.status_code, response.text)
    raise SystemExit(1)


db = test("GET", "/db-test")

if db["status"] != "success":
    raise SystemExit("MongoDB connection failed")

test("POST", "/users/register", 201, json={
    "name": "Auto Test",
    "email": email,
    "password": password
})

login = test("POST", "/users/login", json={
    "email": email,
    "password": password
})

headers = {
    "Authorization": f"Bearer {login['access_token']}"
}

household = test("POST", "/households", 201,
    headers=headers,
    json={
        "name": "Test Home",
        "member_count": 4,
        "monthly_budget": 800000
    }
)

hid = household["_id"]

product = test("POST", "/products", 201,
    headers=headers,
    json={
        "household_id": hid,
        "name": "Сүү",
        "category": "Хүнс",
        "quantity": 1000,
        "unit": "ml",
        "full_quantity": 1000,
        "min_quantity": 250,
        "price": 4500
    }
)

pid = product["_id"]

test("GET", "/households", headers=headers)

test("PATCH", f"/products/{pid}",
    headers=headers,
    json={"quantity": 200}
)

params = {"household_id": hid}

reminders = test("GET", "/reminders",
    headers=headers, params=params)

assert reminders["total"] == 1

shopping = test("GET", "/shopping-list",
    headers=headers, params=params)

assert shopping["total_items"] == 1

test("POST", "/purchases", 201,
    headers=headers,
    json={
        "household_id": hid,
        "product_id": pid,
        "quantity": 1000,
        "total_price": 4500
    }
)

test("GET", "/purchases",
    headers=headers, params=params)

budget = test("GET", "/budgets",
    headers=headers, params=params)

assert budget["total_spent"] == 4500
assert budget["remaining_budget"] == 795500

products = test("GET", "/products",
    headers=headers, params=params)

assert products[0]["quantity"] == 1200

reminders = test("GET", "/reminders",
    headers=headers, params=params)

assert reminders["total"] == 0

shopping = test("GET", "/shopping-list",
    headers=headers, params=params)

assert shopping["total_items"] == 0

from datetime import datetime
from zoneinfo import ZoneInfo

print("\n--- RECEIPT AI TEST ---")

# 1. PDF баримт уншуулах

with open("receipt.pdf", "rb") as file:
    receipt = test(
        "POST",
        "/receipts/scan",
        201,
        headers=headers,
        data={"household_id": hid},
        files={
            "file": (
                "receipt.pdf",
                file,
                "application/pdf"
            )
        }
    )

rid = receipt["_id"]

assert receipt["status"] == "pending"
assert len(receipt["extracted_data"]["items"]) > 0

print("AI extracted data:")
print(receipt["extracted_data"])


# 2. Баталгаажуулахаас өмнөх төсөв

budget_before = test(
    "GET",
    "/budgets",
    headers=headers,
    params=params
)

spent_before = budget_before["total_spent"]


# 3. Баримт баталгаажуулах

today = datetime.now(
    ZoneInfo("Asia/Ulaanbaatar")
).date().isoformat()

confirm_data = {
    "purchase_date": today,
    "items": [
        {
            "name": "Йогурт",
            "category": "Сүүн бүтээгдэхүүн",
            "quantity": 900,
            "unit": "g",
            "full_quantity": 900,
            "total_price": 8400
        },
        {
            "name": "Банана",
            "category": "Жимс",
            "quantity": 918,
            "unit": "g",
            "full_quantity": 1000,
            "total_price": 6335
        }
    ],
    "total_amount": 14735
}

confirmed = test(
    "POST",
    f"/receipts/{rid}/confirm",
    headers=headers,
    json=confirm_data
)

assert confirmed["status"] == "confirmed"


# 4. Бүтээгдэхүүн нэмэгдсэн эсэх

products = test(
    "GET",
    "/products",
    headers=headers,
    params=params
)

yogurt = next(
    p for p in products
    if p["name"] == "Йогурт"
)

banana = next(
    p for p in products
    if p["name"] == "Банана"
)

assert yogurt["quantity"] == 900
assert banana["quantity"] == 918

print("PASS | Inventory updated")


# 5. Төсөв шинэчлэгдсэн эсэх

budget = test(
    "GET",
    "/budgets",
    headers=headers,
    params=params
)

assert budget["total_spent"] == spent_before + 14735

print("PASS | Budget updated")


# 6. Давхар баталгаажуулалтаас хамгаалах

test(
    "POST",
    f"/receipts/{rid}/confirm",
    409,
    headers=headers,
    json=confirm_data
)

print("PASS | Duplicate confirmation blocked")


# 7. Баримтын түүх шалгах

receipts = test(
    "GET",
    "/receipts",
    headers=headers,
    params=params
)

saved_receipt = next(
    r for r in receipts
    if r["_id"] == rid
)

assert saved_receipt["status"] == "confirmed"

print("\n--- ML TEST ---")

prediction = test(
    "POST",
    "/ml/predict",
    headers=headers,
    json={
        "department": "dairy eggs",
        "order_number": 10,
        "product_id": 24852
    }
)

assert 0 <= prediction["reorder_probability"] <= 1

print(prediction)


print("\n--- AI AGENT TEST ---")

agent = test(
    "POST",
    "/agent/analyze",
    headers=headers,
    params=params
)

assert len(agent["advice"]) > 0

print(agent["advice"])

print("\nALL TESTS PASSED!")