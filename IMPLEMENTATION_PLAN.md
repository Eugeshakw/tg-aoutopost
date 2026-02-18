# 📋 План реализации: Отправка сообщений по расписанию

## 🎯 Цель
Добавить функциональность отправки сообщений клиентам по расписанию (каждый день в 9:00 по Киеву) и предотвратить повторную отправку уже отправленных сообщений.

---

## 📊 Структура БД

### 1. Таблица: `customers` (новая БД с номерами клиентов)
```sql
customers
----------
id (PK)
phone_number    -- номер телефона
name            -- имя клиента (опционально)
active          -- активен ли клиент (boolean)
created_at      -- дата создания
```

### 2. Таблица: `messages` (обновленная)
```sql
messages
----------
id              -- уникальный ID сообщения
user_id         -- telegram id / username (отправитель)
customer_id     -- ID клиента из таблицы customers
text            -- текст сообщения
session_id      -- session identifier
send_at         -- когда планируется отправить
status          -- pending / sent / error / skipped
sent_at         -- когда реально отправили (NULL если еще не отправили)
created_at      -- когда создано сообщение
updated_at      -- последнее обновление
error_message   -- текст ошибки (если status='error')
```

### 3. Таблица: `scheduled_jobs` (для управления расписанием)
```sql
scheduled_jobs
----------
id (PK)
user_id         -- telegram id пользователя
schedule_time   -- время отправки (например: 09:00)
timezone        -- часовой пояс (UTC+2 для Киева)
enabled         -- включено ли расписание
created_at
updated_at
```

---

## 🔧 Технологический стек

### Backend
- **Database**: SQLAlchemy ORM
- **Scheduler**: APScheduler (Advanced Python Scheduler)
- **Timezone**: pytz (для работы с часовыми поясами)
- **API**: Flask

### Frontend
- **State Management**: Redux
- **UI**: React components для управления расписанием

---

## 📝 Логика работы

### ✅ Алгоритм отправки:
1. **Scheduler запускается в 9:00 по Киеву каждый день**
2. Проверяются все сообщения где `status = 'pending'` И `send_at <= now()`
3. Для каждого сообщения:
   - Проверяем `status` - если уже `'sent'` → ПРОПУСКАЕМ
   - Отправляем сообщение на номер телефона (Telegram API / SMS провайдер)
   - Если успешно → обновляем `status = 'sent'` + `sent_at = now()`
   - Если ошибка → `status = 'error'` + записываем ошибку в `error_message`
4. Логируем всё в файл/БД для аудита

### ⚠️ Гарантия от повторной отправки:
```python
# Перед отправкой ВСЕГДА проверяем:
if message.status == 'sent':
    return  # Не отправляем, пропускаем
    
# Отправляем ТОЛЬКО если status = 'pending'
if message.status == 'pending':
    # ... отправка ...
    message.status = 'sent'
    message.sent_at = datetime.now(timezone.utc)
    db.session.commit()
```

---

## 🏗️ Структура файлов Backend

```
backend/app/
├── models/
│   └── models.py          # ✏️ Добавить: Message, Customer, ScheduledJob
├── schedulers/            # 🆕 Новая папка
│   ├── __init__.py
│   ├── message_scheduler.py  # Логика отправки сообщений
│   └── jobs.py              # Функции для выполнения задач
├── services/              # 🆕 Новая папка
│   ├── __init__.py
│   └── message_service.py   # Бизнес-логика отправки
├── main.py                # ✏️ Обновить: инициализация scheduler
└── auth/routes.py         # ✏️ Обновить: возможно добавить API для управления расписанием
```

---

## 🎨 Структура файлов Frontend

```
front/src/
├── redux/
│   └── scheduled/         # 🆕 Новое хранилище для расписания
│       ├── scheduledSlice.js
│       └── hooks.js
├── components/
│   ├── ScheduleManager/   # 🆕 Новый компонент
│   │   ├── ScheduleManager.jsx
│   │   ├── ScheduleManager.style.js
│   │   ├── ScheduleForm.jsx
│   │   └── ScheduleList.jsx
│   └── ModalSettings/     # ✏️ Обновить: добавить вкладку расписания
│       └── ModalSettingsSchedule.jsx
├── api/
│   └── schedule.js        # 🆕 API вызовы для расписания
└── hooks/
    └── useSchedule.js     # 🆕 Custom hook для управления расписанием
```

---

## 🚀 План реализации (по приоритету)

### Этап 1: Backend - БД и модели
- [ ] Создать миграцию (Alembic) для новых таблиц
- [ ] Добавить модели `Message`, `Customer`, `ScheduledJob` в `models.py`
- [ ] Создать `message_service.py` с функциями отправки

### Этап 2: Backend - Scheduler
- [ ] Установить `APScheduler` и `pytz`
- [ ] Создать `message_scheduler.py` с логикой расписания
- [ ] Добавить инициализацию в `main.py`
- [ ] Реализовать функцию `send_scheduled_messages()`

### Этап 3: Backend - API
- [ ] Добавить endpoint для создания расписания (POST)
- [ ] Добавить endpoint для обновления расписания (PUT)
- [ ] Добавить endpoint для удаления расписания (DELETE)
- [ ] Добавить endpoint для просмотра статуса сообщений (GET)

### Этап 4: Frontend - State Management
- [ ] Создать Redux slice для `scheduled` (расписание)
- [ ] Реализовать async thunks для API вызовов

### Этап 5: Frontend - UI
- [ ] Создать компонент `ScheduleManager`
- [ ] Интегрировать в `ModalSettings`
- [ ] Добавить форму для управления расписанием
- [ ] Добавить отображение статуса отправок

---

## 📦 Зависимости для установки

```bash
pip install APScheduler pytz python-dateutil
```

---

## ⚙️ Конфигурация

### Backend: `config.py`
```python
# Timezone для расписания
SCHEDULE_TIMEZONE = 'Europe/Kyiv'  # Киев UTC+2 (зимой UTC+2, летом UTC+3)
SCHEDULE_TIME = '09:00'  # 9 утра

# Максимальное кол-во попыток отправки
MAX_RETRIES = 3
RETRY_DELAY = 300  # 5 минут
```

---

## 🔐 Безопасность

- ✅ Проверка `user_id` перед выполнением операций
- ✅ Блокировка повторной отправки на уровне БД (UNIQUE constraint на `(message_id, sent_at)`)
- ✅ Логирование всех попыток отправки (для аудита)
- ✅ Защита API endpoints (требовать аутентификацию)

---

## 📊 Мониторинг и логирование

### Что логировать:
1. Запуск scheduler'а
2. Каждую попытку отправки сообщения
3. Успешную отправку (с временем)
4. Ошибки и причины (с stack trace)
5. Пропущенные сообщения (уже отправленные)

### Файл логов:
```
backend/logs/scheduler.log
```

---

## 🧪 Тестирование

### Что протестировать:
- [ ] Отправка сообщения в правильное время
- [ ] Не отправлять сообщение дважды (status='sent')
- [ ] Обработка ошибок при отправке
- [ ] Правильная работа с часовыми поясами
- [ ] Scheduler не сбивается при перезагрузке приложения

---

## 🔄 Интеграция с существующей архитектурой

### Как это будет работать с текущим кодом:

1. **Telegram интеграция** (`app/telegram/`)
   - Используем существующие функции отправки сообщений
   - Добавляем логику проверки `status` перед отправкой

2. **Auth система** (`app/auth/`)
   - Проверяем `user_id` при управлении расписанием
   - Используем существующую аутентификацию

3. **WebSocket** (`hooks/useWebSocket.js`)
   - Добавляем обновления статуса отправки в real-time
   - Клиент видит когда сообщение отправилось

---

## 📈 Примеры использования

### Backend:
```python
# Создать расписание
scheduler = ScheduledJob(
    user_id='123456789',
    schedule_time='09:00',
    timezone='Europe/Kyiv',
    enabled=True
)
db.session.add(scheduler)
db.session.commit()

# Создать сообщение для отправки
message = Message(
    user_id='123456789',
    customer_id=1,
    text='Привет! Это автоматическое сообщение',
    status='pending',
    send_at=datetime.now()
)
db.session.add(message)
db.session.commit()
```

### Frontend:
```javascript
// Redux action для создания расписания
dispatch(createSchedule({
  schedule_time: '09:00',
  timezone: 'Europe/Kyiv',
  enabled: true
}));

// Просмотр статуса сообщений
const messages = useSelector(state => state.scheduled.messages);
messages.forEach(msg => {
  console.log(`Статус: ${msg.status}, Отправлено: ${msg.sent_at}`);
});
```

---

## ✅ Чек-лист перед деплоем

- [ ] Все миграции БД применены
- [ ] Scheduler запускается без ошибок
- [ ] Тесты пройдены
- [ ] Логирование работает
- [ ] Фронтенд правильно отображает статусы
- [ ] Документация обновлена

