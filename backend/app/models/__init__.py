# app/models/__init__.py
from motor.motor_asyncio import AsyncIOMotorClient
from config import config

client = AsyncIOMotorClient(config.MONGO_URI)
db = client.get_database("telegramproject")
