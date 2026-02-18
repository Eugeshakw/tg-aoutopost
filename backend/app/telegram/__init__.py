# app/__init__.py
from fastapi import FastAPI
from app.auth.routes import auth_router
from app.telegram.routes import telegram_router
from app.templates.routes import templates_router
from app.dialogs.routes import dialogs_router

app = FastAPI()

app.include_router(auth_router, prefix="/auth")
app.include_router(telegram_router, prefix="/telegram")
app.include_router(templates_router, prefix="/templates")
app.include_router(dialogs_router, prefix="/dialogs")
