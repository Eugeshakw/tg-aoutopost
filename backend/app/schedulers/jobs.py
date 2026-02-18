"""Задачи для планировщика (scheduler jobs)"""

import logging
import asyncio
from datetime import datetime
from pytz import timezone, UTC
from config import config
from app.database import SessionLocal
from app.models.models import Customer, MessageLog, ScheduledJob
from app.services.message_service import MessageService
from app.models import db as mongo_db

logger = logging.getLogger(__name__)


async def send_scheduled_messages(clients_dict):
    """
    Основная задача: отправка сообщений по расписанию
    
    Args:
        clients_dict: Словарь {phone_number: TelegramClient} из telegram/routes.py
    
    Выполняется каждый день в 9:00 по Киеву
    """
    logger.info("=" * 70)
    logger.info(f"🚀 ЗАПУСК ОТПРАВКИ СООБЩЕНИЙ: {datetime.now()}")
    now_utc = datetime.utcnow().replace(tzinfo=UTC)
    logger.info("=" * 70)
    
    db = SessionLocal()
    
    try:
        # 1. Получаем все активные расписания
        active_schedules = db.query(ScheduledJob).filter(ScheduledJob.enabled == True).all()
        
        if not active_schedules:
            logger.warning("⚠️  Нет активных расписаний")
            return
        
        logger.info(f"📋 Найдено активных расписаний: {len(active_schedules)}")
        
        # 2. Для каждого расписания
        for schedule in active_schedules:
            telegram_user_id = schedule.telegram_user_id
            logger.info(f"\n👤 Обработка расписания для пользователя Telegram ID: {telegram_user_id}")
            
            # Получаем phone_number аккаунта из MongoDB
            phone_number = await MessageService.get_account_phone_by_user_id(mongo_db, telegram_user_id)
            
            if not phone_number:
                logger.error(f"   ❌ Аккаунт с user_id {telegram_user_id} не найден в MongoDB")
                continue
            
            # Получаем клиент из памяти
            client = clients_dict.get(phone_number)
            if not client:
                logger.error(f"   ❌ Клиент {phone_number} не подключен")
                continue
            if not is_schedule_due(schedule, now_utc):
                tz_name = schedule.timezone or config.SCHEDULE_TIMEZONE
                tz = timezone(tz_name)
                now_local = now_utc.astimezone(tz)
                logger.info(
                    f"   ⏱️  Не время отправки: сейчас {now_local.strftime('%H:%M')} {tz_name}, "
                    f"запланировано {schedule.schedule_time}"
                )
                continue
            
            logger.info(f"   📱 Использую аккаунт: {phone_number}")
            
            # 3. Получаем всех активных клиентов
            customers = MessageService.get_active_customers(db)
            logger.info(f"   📞 Найдено активных клиентов: {len(customers)}")
            
            sent_count = 0
            skipped_count = 0
            error_count = 0
            
            # 4. Отправляем каждому клиенту
            for customer in customers:
                try:
                    # ВАЖНО: Проверяем, не отправляли ли уже
                    if MessageService.check_if_already_sent(db, customer.id, telegram_user_id):
                        logger.info(f"   ⏭️  Клиент {customer.phone_number} ({customer.name}) - уже получал сообщение. Пропускаем.")
                        skipped_count += 1
                        continue
                    
                    # Подготавливаем сообщение
                    message_text = schedule.message_template or "Добрый день! Это автоматическое сообщение."
                    
                    # Создаем лог сообщения
                    message_log = MessageService.create_message_log(
                        db=db,
                        customer_id=customer.id,
                        telegram_user_id=telegram_user_id,
                        message_text=message_text
                    )
                    
                    # Отправляем сообщение через Telegram
                    try:
                        # Сначала получаем entity по номеру телефона
                        try:
                            entity = await client.get_entity(customer.phone_number)
                            logger.info(f"   🔍 Получен entity для {customer.phone_number}")
                        except Exception as entity_error:
                            logger.error(f"   ❌ Не удалось получить entity для {customer.phone_number}: {entity_error}")
                            raise
                        
                        # Отправляем сообщение по entity
                        await client.send_message(entity, message_text)
                        
                        # Помечаем как отправленное
                        MessageService.mark_as_sent(db, message_log.id)
                        sent_count += 1
                        logger.info(f"   ✅ Отправлено клиенту {customer.phone_number}")
                        
                        # Задержка между сообщениями (ограничение Telegram API)
                        await asyncio.sleep(1)
                        
                    except Exception as send_error:
                        error_msg = str(send_error)
                        MessageService.mark_as_error(db, message_log.id, error_msg)
                        error_count += 1
                        logger.error(f"   ❌ Ошибка отправки клиенту {customer.phone_number}: {error_msg}")
                        
                except Exception as e:
                    error_count += 1
                    logger.error(f"   ❌ Ошибка обработки клиента {customer.phone_number}: {e}")
            
            # Обновляем время последнего запуска
            schedule.last_run = datetime.utcnow()
            db.commit()
            
            # Итоги по этому расписанию
            logger.info(f"\n📊 Статистика для пользователя {telegram_user_id} ({phone_number}):")
            logger.info(f"   ✅ Отправлено: {sent_count}")
            logger.info(f"   ⏭️  Пропущено (уже отправляли): {skipped_count}")
            logger.info(f"   ❌ Ошибок: {error_count}")
        
        logger.info("\n" + "=" * 70)
        logger.info("✅ ОТПРАВКА СООБЩЕНИЙ ЗАВЕРШЕНА")
        logger.info("=" * 70)
        
    except Exception as e:
        logger.error(f"❌ КРИТИЧЕСКАЯ ОШИБКА в scheduler: {e}", exc_info=True)
    finally:
        db.close()


def is_schedule_due(schedule, now_utc: datetime) -> bool:
    """Проверяет, пора ли выполнять расписание."""
    tz_name = schedule.timezone or config.SCHEDULE_TIMEZONE
    tz = timezone(tz_name)
    now_local = now_utc.astimezone(tz)

    if not schedule.schedule_time:
        return False

    # Проверяем, что в этот день рассылка ещё не выполнялась
    if schedule.last_run:
        last_run = schedule.last_run
        if last_run.tzinfo is None:
            last_run = last_run.replace(tzinfo=UTC)
        last_run_local = last_run.astimezone(tz)
        if last_run_local.date() == now_local.date():
            return False

    # Проверяем совпадение времени
    return (now_local.hour == schedule.schedule_time.hour and
            now_local.minute == schedule.schedule_time.minute)


def test_job():
    """Тестовая задача для проверки работы scheduler"""
    logger.info(f"🧪 Тестовая задача выполнена: {datetime.now()}")
