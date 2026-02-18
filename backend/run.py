import os
import sys
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.security import OAuth2PasswordBearer
from fastapi.middleware.cors import CORSMiddleware

from app.auth.routes import auth_router
from app.telegram.routes import telegram_router, clients
from app.templates.routes import templates_router
from app.dialogs.routes import dialogs_router
from app.scheduled.routes import scheduled_router
from app.database import init_db, close_db
from app.schedulers.message_scheduler import init_scheduler, shutdown_scheduler

# Настройка логирования
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('logs/scheduler.log') if os.path.exists('logs') else logging.NullHandler(),
        logging.StreamHandler()
    ]
)

logger = logging.getLogger(__name__)

# Lifespan context manager для FastAPI
@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Управление жизненным циклом приложения
    - При старте: инициализация БД и scheduler
    - При остановке: закрытие соединений
    """
    # Startup
    logger.info("🚀 Запуск приложения...")
    try:
        init_db()
        # Передаем dictionary clients из telegram/routes.py
        init_scheduler(clients)
        logger.info("✅ Приложение запущено успешно")
    except Exception as e:
        logger.error(f"❌ Ошибка при запуске: {e}")
    
    yield
    
    # Shutdown
    logger.info("🛑 Остановка приложения...")
    shutdown_scheduler()
    close_db()
    logger.info("✅ Приложение остановлено")

app = FastAPI(lifespan=lifespan)


# Добавляем путь к нашему проекту в системный путь
sys.path.insert(0, '/home/host/backend')


# Абсолютный путь к директории статических файлов
static_dir = os.path.abspath("static")
profile_photos_path = os.path.join(static_dir, "profile_photos")

# Создаем директорию, если она не существует
os.makedirs(profile_photos_path, exist_ok=True)

application = app
# Монтируем директорию статических файлов
app.mount("/static", StaticFiles(directory=static_dir), name="static")

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="auth/token")

app.include_router(auth_router, prefix="/auth")
app.include_router(telegram_router, prefix="/telegram")
app.include_router(templates_router, prefix="/templates")
app.include_router(dialogs_router, prefix="/dialogs")
app.include_router(scheduled_router, prefix="/scheduled")

# Добавление CORS middleware для поддержки WebSocket-соединений
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"message": "Hello World"}

# Добавление схемы авторизации в документацию Swagger
app.openapi_schema = app.openapi()
app.openapi_schema["components"]["securitySchemes"] = {
    "OAuth2PasswordBearer": {
        "type": "oauth2",
        "flows": {
            "password": {
                "tokenUrl": "/auth/token",
                "scopes": {}
            }
        }
    }
}
app.openapi_schema["security"] = [{"OAuth2PasswordBearer": []}]

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="localhost", port=8000)

    
