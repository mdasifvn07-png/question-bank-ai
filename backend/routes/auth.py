from fastapi import APIRouter, HTTPException
from jose import jwt
import os
import hashlib
from datetime import datetime, timedelta
from models.user import RegisterRequest, LoginRequest
from utils.db import get_db

router = APIRouter()


def hash_password(password: str) -> str:
    salt = os.urandom(32)
    key = hashlib.pbkdf2_hmac('sha256', password.encode(), salt, 100000)
    return salt.hex() + ':' + key.hex()


def verify_password(password: str, stored_hash: str) -> bool:
    try:
        salt_hex, key_hex = stored_hash.split(':')
        salt = bytes.fromhex(salt_hex)
        key = hashlib.pbkdf2_hmac('sha256', password.encode(), salt, 100000)
        return key.hex() == key_hex
    except Exception:
        return False


def make_token(user_id: str, role: str) -> str:
    expire = datetime.utcnow() + timedelta(minutes=1440)
    payload = {"sub": user_id, "role": role, "exp": expire}
    return jwt.encode(payload, os.getenv("JWT_SECRET"), algorithm="HS256")


@router.post("/register")
async def register(body: RegisterRequest):
    db = get_db()
    existing = await db.users.find_one({"email": body.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    hashed_pw = hash_password(body.password)
    user_doc = {
        "name": body.name,
        "email": body.email,
        "hashed_password": hashed_pw,
        "role": body.role,
        "created_at": datetime.utcnow(),
        "total_tests": 0,
        "total_score": 0.0
    }
    result = await db.users.insert_one(user_doc)
    token = make_token(str(result.inserted_id), body.role)
    return {"token": token, "name": body.name, "email": body.email, "role": body.role}


@router.post("/login")
async def login(body: LoginRequest):
    db = get_db()
    user = await db.users.find_one({"email": body.email})
    if not user:
        raise HTTPException(status_code=401, detail="Wrong email or password")
    if not verify_password(body.password, user["hashed_password"]):
        raise HTTPException(status_code=401, detail="Wrong email or password")
    token = make_token(str(user["_id"]), user["role"])
    return {"token": token, "name": user["name"], "email": user["email"], "role": user["role"]}