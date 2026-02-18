import asyncio
from app.models import db
from app.auth.routes import get_password_hash

# Инициализация администратора с правами и ролью
async def init_admin():
    # Создаем админа с правами и ролью
    admin = {
        "username": "admin",
        "hashed_password": get_password_hash("admin"),
        "role": "admin",  # Устанавливаем роль администратора
        "permissions": ["create_user", "manage_users", "view_reports"]  # Пример прав администратора
    }
    
    # Проверяем, существует ли уже админ
    existing_admin = await db.users.find_one({"username": "admin"})
    if not existing_admin:
        # Если администратора нет, добавляем его
        await db.users.insert_one(admin)
        print("Admin user created with privileges.")
    else:
        print("Admin user already exists")

if __name__ == "__main__":
    asyncio.run(init_admin())
