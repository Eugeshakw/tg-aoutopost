import os
from dotenv import load_dotenv

# Загрузка переменных окружения из .env файла
load_dotenv()

class Config:
    # MongoDB (текущая БД для диалогов и сообщений)
    MONGO_URI = os.getenv("MONGO_URI", "mongodb+srv://eugeshakw_db_user:uyQd8Vy0c8F867qU@cluster0.rpuulpu.mongodb.net/")
    
    # MySQL (БД для клиентов и рассылки)
    SQL_DATABASE_URL = os.getenv(
        "SQL_DATABASE_URL",
        "mysql+pymysql://gi468126_clients:G~du29*nR5@gi468126.mysql.tools/gi468126_clients?charset=utf8mb4"
    )
    
    # Security
    SECRET_KEY = "b'\xe1\xf0\x7f/\xef\xa5\xca\xfd\xe7\xf1=t\xd7\xd5\x99?\x9c\xb9D\x19\x84\xc7-\xfe'"
    
    # Telegram API
    TELEGRAM_API_ID = int(os.getenv("TELEGRAM_API_ID", "23125216"))
    TELEGRAM_API_HASH = os.getenv("TELEGRAM_API_HASH", "118c1705c72caacc48dcc967bfa2e1af")
    
    # Scheduler settings
    SCHEDULE_TIMEZONE = os.getenv("SCHEDULE_TIMEZONE", "Europe/Kyiv")
    SCHEDULE_TIME = os.getenv("SCHEDULE_TIME", "09:00")

config = Config()


