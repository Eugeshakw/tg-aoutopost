"""Сервис для работы с отправкой сообщений"""

from datetime import datetime
from sqlalchemy.orm import Session
from app.models.models import Customer, MessageLog, ScheduledJob
import logging

logger = logging.getLogger(__name__)


class MessageService:
    """Сервис для работы с отправкой сообщений"""
    
    @staticmethod
    def get_pending_messages(db: Session, telegram_user_id: int = None):
        """Получить все сообщения ожидающие отправки"""
        query = db.query(MessageLog).filter(MessageLog.status == 'pending')
        if telegram_user_id:
            query = query.filter(MessageLog.telegram_user_id == telegram_user_id)
        return query.all()
    
    @staticmethod
    def get_active_customers(db: Session):
        """Получить всех активных клиентов"""
        return db.query(Customer).filter(Customer.active == True).all()
    
    @staticmethod
    def create_message_log(db: Session, customer_id: int, telegram_user_id: int, message_text: str):
        """Создать запись о сообщении для отправки"""
        message_log = MessageLog(
            customer_id=customer_id,
            telegram_user_id=telegram_user_id,
            message_text=message_text,
            status='pending'
        )
        db.add(message_log)
        db.commit()
        db.refresh(message_log)
        return message_log
    
    @staticmethod
    def mark_as_sent(db: Session, message_log_id: int):
        """Пометить сообщение как отправленное"""
        message_log = db.query(MessageLog).filter(MessageLog.id == message_log_id).first()
        if message_log:
            # ВАЖНО: Проверяем что статус еще не 'sent'
            if message_log.status == 'sent':
                logger.warning(f"Сообщение {message_log_id} уже было отправлено ранее. Пропускаем.")
                return False
            
            message_log.status = 'sent'
            message_log.sent_at = datetime.utcnow()
            db.commit()
            logger.info(f"✅ Сообщение {message_log_id} отправлено клиенту {message_log.customer_id}")
            return True
        return False
    
    @staticmethod
    def mark_as_error(db: Session, message_log_id: int, error_message: str):
        """Пометить сообщение как ошибку"""
        message_log = db.query(MessageLog).filter(MessageLog.id == message_log_id).first()
        if message_log:
            message_log.status = 'error'
            message_log.error_message = error_message
            db.commit()
            logger.error(f"❌ Ошибка отправки сообщения {message_log_id}: {error_message}")
            return True
        return False
    
    @staticmethod
    def check_if_already_sent(db: Session, customer_id: int, telegram_user_id: int) -> bool:
        """
        Проверить, было ли уже отправлено сообщение этому клиенту
        
        Args:
            db: Сессия БД
            customer_id: ID клиента
            telegram_user_id: ID Telegram аккаунта
        
        Returns:
            True - уже отправляли (status='sent'), False - еще не отправляли
        """
        sent_message = db.query(MessageLog).filter(
            MessageLog.customer_id == customer_id,
            MessageLog.telegram_user_id == telegram_user_id,
            MessageLog.status == 'sent'
        ).first()
        
        return sent_message is not None
    
    @staticmethod
    async def get_account_phone_by_user_id(db_mongo, telegram_user_id: int):
        """
        Получить phone_number аккаунта по telegram_user_id из MongoDB
        
        Args:
            db_mongo: MongoDB database object (Motor)
            telegram_user_id: ID Telegram аккаунта
        
        Returns:
            phone_number или None
        """
        try:
            account = await db_mongo.accounts.find_one({"user_id": telegram_user_id})
            if account:
                return account.get("phone_number")
        except Exception as e:
            logger.error(f"Ошибка при поиске аккаунта {telegram_user_id}: {e}")
        return None
