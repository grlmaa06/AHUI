from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(
    title="AHUI API",
    version="1.0.0"
)

allowed_origins = [
    origin.strip()
    for origin in os.getenv(
        "ALLOWED_ORIGINS",
        "http://localhost:3000"
    ).split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {
        "message": "Welcome to AHUI API",
        "status": "running"
    }

@app.get("/health")
def health():
    return {"status": "healthy"}

from database import client

@app.get("/db-test")
def test_database():
    try:
        client.admin.command("ping")

        return {
            "status": "success",
            "message": "MongoDB connected successfully"
        }

    except Exception as e:
        print(type(e).__name__, str(e))

        return {
            "status": "error",
            "message": type(e).__name__
        }
        
from routers import users
app.include_router(users.router)

from routers import households, products
app.include_router(households.router)
app.include_router(products.router)

from routers import (
    purchases,
    budgets,
    reminders,
    shopping_list)
app.include_router(purchases.router)
app.include_router(budgets.router)
app.include_router(reminders.router)
app.include_router(shopping_list.router)

from routers import receipts
app.include_router(receipts.router)

from routers import ml, agent
app.include_router(ml.router)
app.include_router(agent.router)

from routers import family
app.include_router(family.router)

from routers import notifications
app.include_router(notifications.router)