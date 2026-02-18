"""SQL модели для работы с MySQL БД"""

from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, Time, Text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship
from datetime import datetime

Base = declarative_base()


class Customer(Base):
    """Модель клиента с номером телефона"""
    __tablename__ = 'customers'
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    phone_number = Column(String(20), unique=True, nullable=False, index=True)
    name = Column(String(255))
    active = Column(Boolean, default=True, index=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Связь с логами сообщений
    message_logs = relationship('MessageLog', back_populates='customer', cascade='all, delete-orphan')
    
    def __repr__(self):
        return f"<Customer(id={self.id}, phone={self.phone_number}, name={self.name})>"
    
    def to_dict(self):
        return {
            'id': self.id,
            'phone_number': self.phone_number,
            'name': self.name,
            'active': self.active,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
        }


class MessageLog(Base):
    """Модель лога отправки сообщения"""
    __tablename__ = 'message_logs'
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    customer_id = Column(Integer, ForeignKey('customers.id', ondelete='CASCADE'), nullable=False, index=True)
    telegram_user_id = Column(Integer)  # ID Telegram аккаунта (accounts.user_id из MongoDB)
    message_text = Column(Text)
    status = Column(String(20), default='pending', index=True)  # pending / sent / error
    sent_at = Column(DateTime, nullable=True, index=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    error_message = Column(Text, nullable=True)
    
    # Связь с клиентом
    customer = relationship('Customer', back_populates='message_logs')
    
    def __repr__(self):
        return f"<MessageLog(id={self.id}, customer_id={self.customer_id}, status={self.status})>"
    
    def to_dict(self):
        return {
            'id': self.id,
            'customer_id': self.customer_id,
            'telegram_user_id': self.telegram_user_id,
            'message_text': self.message_text,
            'status': self.status,
            'sent_at': self.sent_at.isoformat() if self.sent_at else None,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
            'error_message': self.error_message,
        }


class ScheduledJob(Base):
    """Модель расписания отправки"""
    __tablename__ = 'scheduled_jobs'
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    telegram_user_id = Column(Integer, nullable=False, index=True)  # accounts.user_id из MongoDB
    schedule_time = Column(Time, default='13:20:00')
    timezone = Column(String(50), default='Europe/Kyiv')
    message_template = Column(Text)  # Шаблон сообщения
    enabled = Column(Boolean, default=True, index=True)
    last_run = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def __repr__(self):
        return f"<ScheduledJob(id={self.id}, user={self.telegram_user_id}, time={self.schedule_time}, enabled={self.enabled})>"
    
    def to_dict(self):
        return {
            'id': self.id,
            'telegram_user_id': self.telegram_user_id,
            'schedule_time': str(self.schedule_time),
            'timezone': self.timezone,
            'message_template': self.message_template,
            'enabled': self.enabled,
            'last_run': self.last_run.isoformat() if self.last_run else None,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
        }
