#!/usr/bin/env python3
"""
Скрипт для управления клиентами в БД
Использование:
  python manage_customers.py --clear              # Очистить всех клиентов
  python manage_customers.py --add FILE.txt       # Добавить из файла
  python manage_customers.py --list               # Показать всех клиентов
"""

import sys
import argparse
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker

# Параметры подключения к MySQL
DATABASE_URL = "mysql+pymysql://gi468126_clients:G~du29*nR5@gi468126.mysql.tools/gi468126_clients?charset=utf8mb4"

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(bind=engine)


def clear_customers():
    """Удалить всех клиентов из БД"""
    db = SessionLocal()
    try:
        result = db.execute(text("DELETE FROM customers"))
        db.commit()
        print(f"✅ Удалено клиентов: {result.rowcount}")
    except Exception as e:
        print(f"❌ Ошибка: {e}")
        db.rollback()
    finally:
        db.close()


def add_customer(phone_number: str, name: str = None):
    """Добавить одного клиента"""
    db = SessionLocal()
    try:
        sql = text("""
            INSERT INTO customers (phone_number, name, active) 
            VALUES (:phone, :name, TRUE)
        """)
        db.execute(sql, {"phone": phone_number, "name": name})
        db.commit()
        print(f"✅ Добавлен: {phone_number} ({name})")
        return True
    except Exception as e:
        print(f"❌ Ошибка добавления {phone_number}: {e}")
        db.rollback()
        return False
    finally:
        db.close()


def add_customers_from_file(filename: str):
    """
    Добавить клиентов из файла
    Формат файла (каждая строка):
      +380991234567
      или
      +380991234567,Имя Клиента
    """
    try:
        with open(filename, 'r', encoding='utf-8') as f:
            lines = f.readlines()
        
        added = 0
        skipped = 0
        
        for line in lines:
            line = line.strip()
            if not line or line.startswith('#'):
                continue
            
            parts = line.split(',')
            phone = parts[0].strip()
            name = parts[1].strip() if len(parts) > 1 else None
            
            if add_customer(phone, name):
                added += 1
            else:
                skipped += 1
        
        print(f"\n📊 Итого: добавлено {added}, пропущено {skipped}")
        
    except FileNotFoundError:
        print(f"❌ Файл {filename} не найден")
    except Exception as e:
        print(f"❌ Ошибка: {e}")


def add_customers_from_input():
    """Добавить клиентов вводя в консоли"""
    print("\n📝 Введите номера телефонов (по одному на строку)")
    print("Формат: +380991234567 или +380991234567,Имя")
    print("Для завершения введите пустую строку\n")
    
    added = 0
    while True:
        try:
            line = input("Номер: ").strip()
            if not line:
                break
            
            parts = line.split(',')
            phone = parts[0].strip()
            name = parts[1].strip() if len(parts) > 1 else None
            
            if add_customer(phone, name):
                added += 1
        except KeyboardInterrupt:
            print("\n\n⚠️  Прервано пользователем")
            break
    
    print(f"\n✅ Добавлено клиентов: {added}")


def list_customers():
    """Показать всех клиентов"""
    db = SessionLocal()
    try:
        result = db.execute(text("""
            SELECT id, phone_number, name, active, created_at 
            FROM customers 
            ORDER BY id
        """))
        
        customers = result.fetchall()
        
        if not customers:
            print("📋 Клиентов в БД нет")
            return
        
        print(f"\n📋 Всего клиентов: {len(customers)}\n")
        print(f"{'ID':<5} {'Номер':<18} {'Имя':<25} {'Активен':<10} {'Создан'}")
        print("-" * 85)
        
        for c in customers:
            active = "✅ Да" if c.active else "❌ Нет"
            name = c.name or "-"
            created = c.created_at.strftime("%Y-%m-%d %H:%M") if c.created_at else "-"
            print(f"{c.id:<5} {c.phone_number:<18} {name:<25} {active:<10} {created}")
        
    except Exception as e:
        print(f"❌ Ошибка: {e}")
    finally:
        db.close()


def main():
    parser = argparse.ArgumentParser(description='Управление клиентами в БД')
    parser.add_argument('--clear', action='store_true', help='Очистить всех клиентов')
    parser.add_argument('--add', metavar='FILE', help='Добавить клиентов из файла')
    parser.add_argument('--input', action='store_true', help='Добавить клиентов через консоль')
    parser.add_argument('--list', action='store_true', help='Показать всех клиентов')
    
    args = parser.parse_args()
    
    if args.clear:
        confirm = input("⚠️  Удалить ВСЕХ клиентов? (yes/no): ")
        if confirm.lower() == 'yes':
            clear_customers()
        else:
            print("❌ Отменено")
    
    elif args.add:
        add_customers_from_file(args.add)
    
    elif args.input:
        add_customers_from_input()
    
    elif args.list:
        list_customers()
    
    else:
        parser.print_help()


if __name__ == "__main__":
    main()
