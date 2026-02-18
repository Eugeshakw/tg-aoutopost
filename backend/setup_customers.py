#!/usr/bin/env python3
from sqlalchemy import create_engine, text

# Подключение к базе
engine = create_engine('mysql+pymysql://gi468126_clients:G~du29*nR5@gi468126.mysql.tools/gi468126_clients?charset=utf8mb4')
conn = engine.connect()

# Деактивируем всех
conn.execute(text('UPDATE customers SET active=FALSE'))
print('✅ Все клиенты деактивированы')

# Нужные номера
phones = [
    ('+380502157587', 'Клиент 1'),
    ('+380667771210', 'Клиент 2'),
    ('+380932663359', 'Клиент 3')
]

# Добавляем/активируем
for phone, name in phones:
    existing = conn.execute(text('SELECT id FROM customers WHERE phone_number = :phone'), {'phone': phone}).fetchone()
    if existing:
        conn.execute(text('UPDATE customers SET active=TRUE, name=:name WHERE phone_number=:phone'), {'phone': phone, 'name': name})
        print(f'✅ Активирован: {phone}')
    else:
        conn.execute(text('INSERT INTO customers (phone_number, name, active) VALUES (:phone, :name, TRUE)'), {'phone': phone, 'name': name})
        print(f'➕ Добавлен: {phone}')

conn.commit()

# Показываем результат
print('\n📱 Активные клиенты:')
rows = conn.execute(text('SELECT phone_number, name FROM customers WHERE active=TRUE ORDER BY id')).fetchall()
for row in rows:
    print(f'   {row[0]} - {row[1]}')
print(f'\nВсего: {len(rows)} клиентов')
