#!/usr/bin/env python3
"""
Скрипт для создания таблиц в MySQL БД
Запуск: python backend/init_db.py
"""

from sqlalchemy import create_engine, text
import sys

# Параметры подключения к MySQL (БД с клиентами)
DATABASE_URL = "mysql+pymysql://gi468126_clients:G~du29*nR5@gi468126.mysql.tools/gi468126_clients?charset=utf8mb4"

def create_tables():
    """Создает все необходимые таблицы в БД"""
    
    print("🔌 Подключение к MySQL БД...")
    
    try:
        engine = create_engine(DATABASE_URL, echo=True)
        
        with engine.connect() as connection:
            print("\n✅ Подключение успешно!\n")
            
            # SQL скрипт для создания таблиц
            sql_statements = [
                # Таблица с номерами клиентов
                """
                CREATE TABLE IF NOT EXISTS customers (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    phone_number VARCHAR(20) UNIQUE NOT NULL,
                    name VARCHAR(255),
                    active BOOLEAN DEFAULT TRUE,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                    INDEX idx_phone (phone_number),
                    INDEX idx_active (active)
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
                """,
                
                # Таблица для логирования отправок
                """
                CREATE TABLE IF NOT EXISTS message_logs (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    customer_id INT NOT NULL,
                    telegram_user_id VARCHAR(50),
                    message_text LONGTEXT,
                    status VARCHAR(20) DEFAULT 'pending',
                    sent_at TIMESTAMP NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                    error_message TEXT,
                    INDEX idx_customer (customer_id),
                    INDEX idx_status (status),
                    INDEX idx_sent_at (sent_at),
                    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
                """,
                
                # Таблица для расписания отправок
                """
                CREATE TABLE IF NOT EXISTS scheduled_jobs (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    telegram_user_id INT NOT NULL,
                    schedule_time TIME DEFAULT '09:00:00',
                    timezone VARCHAR(50) DEFAULT 'Europe/Kyiv',
                    message_template TEXT,
                    enabled BOOLEAN DEFAULT TRUE,
                    last_run TIMESTAMP NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                    INDEX idx_user (telegram_user_id),
                    INDEX idx_enabled (enabled)
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
                """,
            ]
            
            # Выполняем каждый SQL statement
            for i, sql in enumerate(sql_statements, 1):
                if sql.strip():
                    print(f"📝 Выполняю SQL запрос {i}...")
                    connection.execute(text(sql))
                    connection.commit()
                    print(f"✅ Запрос {i} выполнен успешно!\n")
            
            # Добавляем тестовые данные (опционально)
            print("📊 Добавляю тестовые данные...")
            test_data = """
                INSERT IGNORE INTO customers (phone_number, name) VALUES
                ('+380991234567', 'Тестовый клиент 1'),
                ('+380992345678', 'Тестовый клиент 2'),
                ('+380993456789', 'Тестовый клиент 3')
            """
            connection.execute(text(test_data))
            connection.commit()
            print("✅ Тестовые данные добавлены!\n")
            
            # Проверяем созданные таблицы
            print("🔍 Проверяю созданные таблицы...")
            result = connection.execute(text("SHOW TABLES"))
            tables = [row[0] for row in result]
            
            print("\n📋 Список таблиц в БД:")
            for table in tables:
                print(f"   ✓ {table}")
            
            # Проверяем количество записей
            if 'customers' in tables:
                result = connection.execute(text("SELECT COUNT(*) FROM customers"))
                count = result.scalar()
                print(f"\n👥 Клиентов в БД: {count}")
            
            print("\n" + "="*50)
            print("🎉 ВСЕ ТАБЛИЦЫ УСПЕШНО СОЗДАНЫ!")
            print("="*50)
            
    except Exception as e:
        print(f"\n❌ Ошибка при создании таблиц:")
        print(f"   {type(e).__name__}: {e}")
        sys.exit(1)


if __name__ == "__main__":
    print("="*50)
    print("🚀 ИНИЦИАЛИЗАЦИЯ БАЗЫ ДАННЫХ")
    print("="*50 + "\n")
    
    create_tables()
    
    print("\n✅ Скрипт завершен успешно!")
    print("🔹 Теперь можно запускать основное приложение")
