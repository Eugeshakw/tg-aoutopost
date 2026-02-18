from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from jose import JWTError, jwt
from passlib.context import CryptContext
from pydantic import BaseModel, Field
from datetime import datetime, timedelta
from typing import Union, List
from app.models import db
from config import config

import logging

logger = logging.getLogger(__name__)

# Router and OAuth2 password bearer setup
auth_router = APIRouter()
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/token")

# Secret key, algorithm, and token expiration configuration
SECRET_KEY = config.SECRET_KEY
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60

# Password context setup for hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Pydantic models
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Union[str, None] = None

class User(BaseModel):
    id: str = Field(..., alias="_id")  # Alias for MongoDB's _id field
    username: str
    disabled: Union[bool, None] = None

class UserCreate(BaseModel):
    username: str
    password: str
    disabled: Union[bool, None] = None

class UserInDB(User):
    hashed_password: str

# Utility functions for user authentication and password hashing
async def get_user(username: str):
    user = await db.users.find_one({"username": username})
    if user:
        user["_id"] = str(user["_id"])  # Convert ObjectId to string
        return UserInDB(**user)

def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

async def authenticate_user(username: str, password: str):
    user = await get_user(username)
    if not user or not verify_password(password, user.hashed_password):
        return False
    return user

def create_access_token(data: dict, expires_delta: Union[timedelta, None] = None):
    to_encode = data.copy()
    expire = datetime.utcnow() + (expires_delta if expires_delta else timedelta(minutes=15))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

# OAuth2 token endpoint
@auth_router.post("/token", response_model=Token)
async def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends()):
    user = await authenticate_user(form_data.username, form_data.password)
    if not user:
        raise HTTPException(
            status_code=401,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.username}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

# Get current user from token
async def get_current_user(token: str = Depends(oauth2_scheme)):
    credentials_exception = HTTPException(
        status_code=401,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise credentials_exception
        token_data = TokenData(username=username)
    except JWTError:
        raise credentials_exception

    user = await get_user(token_data.username)
    if user is None:
        raise credentials_exception
    return user

# Get current active user (check if user is not disabled)
async def get_current_active_user(current_user: User = Depends(get_current_user)):
    # Логируем текущего пользователя для диагностики
    logger.info(f"Current user: {current_user}")

    # Проверяем, существует ли current_user и его идентификатор
    if not current_user or not current_user.id:
        logger.error("User is not authenticated or missing ID")
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    user_id = ObjectId(current_user.id)  # Преобразуем строковый ID в ObjectId
    user = await db.users.find_one({"_id": user_id})
    
    if user is None:
        logger.error(f"User with ID {user_id} not found")
        raise HTTPException(status_code=404, detail="User not found")
    
    if user.get("disabled"):
        logger.error(f"User {user_id} is disabled")
        raise HTTPException(status_code=400, detail="Inactive user")
    
    logger.info(f"User {user_id} is active and authenticated")
    return str(user["_id"])

# Endpoint to create a new user (only accessible by admin)
@auth_router.post("/create_user", response_model=User)
async def create_user(user: UserCreate, current_user: User = Depends(get_current_active_user)):
    if current_user.username != "admin":
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    hashed_password = get_password_hash(user.password)
    user_data = {
        "username": user.username,
        "hashed_password": hashed_password,
        "disabled": user.disabled if user.disabled is not None else False,
    }

    # Check if the user already exists
    existing_user = await db.users.find_one({"username": user.username})
    if existing_user:
        raise HTTPException(status_code=400, detail="User already exists")

    # Add the user to the database
    result = await db.users.insert_one(user_data)
    
    # Return the created user, converting ObjectId to string
    user_data["_id"] = str(result.inserted_id)
    return User(**user_data)

# Endpoint to get all users (only accessible by admin)
@auth_router.get("/users", response_model=List[User])
async def get_all_users(current_user: User = Depends(get_current_active_user)):
    if current_user.username != "admin":
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    users = await db.users.find().to_list(length=100)
    return users

# Endpoint to delete a user (only accessible by admin)
@auth_router.delete("/users/{username}")
async def delete_user(username: str, current_user: User = Depends(get_current_active_user)):
    if current_user.username != "admin":
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    delete_result = await db.users.delete_one({"username": username})
    if delete_result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    
    return {"detail": f"User {username} deleted"}