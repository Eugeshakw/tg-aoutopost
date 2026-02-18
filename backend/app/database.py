"""SQLAlchemy конфигурация и сессии для работы с MySQL"""

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, scoped_session
from config import config
import logging

logger = logging.getLogger(__name__)

# Создаем движок для подключения к MySQL
engine = create_engine(
    config.SQL_DATABASE_URL,
    pool_pre_ping=True,      # Проверка подключения перед использованием
    pool_recycle=3600,       # Переподключение каждый час
    echo=False               # Логирование SQL запросов (False для production)
)

# Создаем фабрику сессий
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Thread-safe сессия
db_session = scoped_session(SessionLocal)


def get_db():
    """Получить сессию БД для использования в роутах"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db():
    """Инициализация БД - создание таблиц"""
    from app.models.models import Base
    Base.metadata.create_all(bind=engine)
    logger.info("✅ SQL БД инициализирована")


def close_db():
    """Закрыть соединение с БД"""
    db_session.remove()
    logger.info("🔌 Соединение с SQL БД закрыто")
