import os
from pymongo import MongoClient
from dotenv import load_dotenv

load_dotenv()

MONGODB_URI = os.getenv("MONGODB_URI")
DATABASE_NAME = os.getenv("DATABASE_NAME", "ahui")

client = MongoClient(
    MONGODB_URI,
    serverSelectionTimeoutMS=30000
)

db = client[DATABASE_NAME]

users_collection = db["users"]
households_collection = db["households"]
products_collection = db["products"]
purchases_collection = db["purchases"]
receipts_collection = db["receipts"]
budgets_collection = db["budgets"]
reminders_collection = db["reminders"]
shopping_list_collection = db["shopping_list"]
consumption_history_collection = db["consumption_history"]
invitations_collection = db["invitations"]
push_subscriptions_collection = db["push_subscriptions"]
notification_logs_collection = db["notification_logs"]