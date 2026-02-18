"""Планировщик задач (APScheduler)"""

import logging
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.interval import IntervalTrigger
from config import config
from app.schedulers.jobs import send_scheduled_messages, test_job

logger = logging.getLogger(__name__)

# Глобальный scheduler
scheduler = None


def init_scheduler(clients_dict):
    """
    Инициализация и запуск планировщика
    
    Args:
        clients_dict: Словарь {phone_number: TelegramClient} из telegram/routes.py
    
    ВАЖНО: Вызывать только ОДИН раз при старте приложения!
    """
    global scheduler
    
    if scheduler is not None:
        logger.warning("⚠️  Scheduler уже был инициализирован")
        return scheduler
    
    logger.info("🔧 Инициализация APScheduler...")
    
    # Создаем scheduler с поддержкой asyncio
    scheduler = AsyncIOScheduler(timezone=config.SCHEDULE_TIMEZONE)
    
    # Обертка для передачи clients_dict в jobs
    async def send_messages_wrapper():
        await send_scheduled_messages(clients_dict)
    
    # Добавляем задачу отправки сообщений
    # Выполняется каждую минуту, а в jobs проверяется время каждой рассылки из БД
    scheduler.add_job(
        send_messages_wrapper,
        trigger=IntervalTrigger(minutes=1),
        id='send_scheduled_messages',
        name='Отправка сообщений по расписанию',
        replace_existing=True,
        misfire_grace_time=300  # 5 минут на выполнение если пропустили время
    )
    
    logger.info("✅ Задача добавлена: проверка рассылок каждую минуту")
    
    # Опционально: Добавляем тестовую задачу (каждую минуту)
    # Раскомментируйте для тестирования
    # scheduler.add_job(
    #     test_job,
    #     trigger=IntervalTrigger(minutes=1),
    #     id='test_job',
    #     name='Тестовая задача',
    #     replace_existing=True
    # )
    
    # Запускаем scheduler
    scheduler.start()
    logger.info("🚀 APScheduler запущен!")
    
    # Выводим информацию о запланированных задачах
    jobs = scheduler.get_jobs()
    logger.info(f"📋 Активных задач: {len(jobs)}")
    for job in jobs:
        logger.info(f"   - {job.name} (id: {job.id}) - следующий запуск: {job.next_run_time}")
    
    return scheduler


def shutdown_scheduler():
    """Остановка планировщика"""
    global scheduler
    
    if scheduler is not None:
        logger.info("🛑 Остановка APScheduler...")
        scheduler.shutdown()
        scheduler = None
        logger.info("✅ APScheduler остановлен")


def get_scheduler():
    """Получить экземпляр планировщика"""
    return scheduler


def list_jobs():
    """Получить список всех задач"""
    if scheduler is None:
        return []
    jobs = scheduler.get_jobs()
    return [
        {
            'id': job.id,
            'name': job.name,
            'next_run_time': job.next_run_time.isoformat() if job.next_run_time else None,
            'trigger': str(job.trigger)
        }
        for job in jobs
    ]


def trigger_job_now(job_id: str):
    """Запустить задачу немедленно (для тестирования)"""
    if scheduler is None:
        logger.error("Scheduler не инициализирован")
        return False
    
    try:
        job = scheduler.get_job(job_id)
        if job:
            job.modify(next_run_time=None)  # Запустить сейчас
            logger.info(f"✅ Задача {job_id} запущена вручную")
            return True
        else:
            logger.error(f"Задача {job_id} не найдена")
            return False
    except Exception as e:
        logger.error(f"Ошибка при запуске задачи {job_id}: {e}")
        return False
