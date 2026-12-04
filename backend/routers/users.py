import os
import jwt

from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, HTTPException
from pwdlib import PasswordHash
from pymongo.errors import DuplicateKeyError

from database import users_collection
from models.schemas import UserCreate, UserLogin

router = APIRouter(
    prefix="/users",
    tags=["Users"]
)

password_hash = PasswordHash.recommended()

SECRET_KEY = os.environ["JWT_SECRET"]
ALGORITHM = "HS256"

@router.post("/register", status_code=201)
def register(user: UserCreate):

    new_user = {
        "name": user.name,
        "email": user.email.lower(),
        "password": password_hash.hash(user.password),
        "created_at": datetime.now(timezone.utc)
    }

    try:
        users_collection.create_index("email", unique=True)
        result = users_collection.insert_one(new_user)
    except DuplicateKeyError:
        raise HTTPException(
            status_code=409,
            detail="Email already registered"
        )

    return {
        "message": "User registered successfully",
        "user_id": str(result.inserted_id),
        "name": user.name,
        "email": new_user["email"]
    }


@router.post("/login")
def login(user: UserLogin):

    existing_user = users_collection.find_one({
        "email": user.email.lower()
    })

    if not existing_user:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    if not password_hash.verify(
        user.password,
        existing_user["password"]
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    token = jwt.encode(
        {
            "sub": str(existing_user["_id"]),
            "exp": datetime.now(timezone.utc)
                   + timedelta(hours=24)
        },
        SECRET_KEY,
        algorithm=ALGORITHM
    )

    return {
        "message": "Login successful",
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": str(existing_user["_id"]),
            "name": existing_user["name"],
            "email": existing_user["email"]
        }
    }