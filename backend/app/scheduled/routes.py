"""API endpoints для управления расписанием рассылки"""

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import time, datetime
from app.database import SessionLocal
from app.models.models import ScheduledJob, MessageLog, Customer
from app.models import db as mongo_db
from app.auth.routes import get_current_active_user
import logging

logger = logging.getLogger(__name__)

scheduled_router = APIRouter()


# Pydantic модели для API
class ScheduledJobCreate(BaseModel):
    telegram_user_id: int = Field(..., description="Telegram user_id аккаунта из MongoDB")
    schedule_time: str = Field(default="09:00", description="Время отправки (HH:MM)")
    timezone: str = Field(default="Europe/Kyiv", description="Часовой пояс")
    message_template: str = Field(..., description="Шаблон сообщения для отправки")
    enabled: bool = Field(default=True, description="Включено ли расписание")


class ScheduledJobUpdate(BaseModel):
    schedule_time: Optional[str] = None
    timezone: Optional[str] = None
    message_template: Optional[str] = None
    enabled: Optional[bool] = None


class ScheduledJobResponse(BaseModel):
    id: int
    telegram_user_id: int
    account_phone: Optional[str]  # phone_number из MongoDB
    account_name: Optional[str]   # имя аккаунта
    schedule_time: str
    timezone: str
    message_template: str
    enabled: bool
    last_run: Optional[str]
    created_at: str
    
    class Config:
        from_attributes = True


class MessageLogResponse(BaseModel):
    id: int
    customer_phone: str
    customer_name: Optional[str]
    message_text: Optional[str]
    status: str
    sent_at: Optional[str]
    error_message: Optional[str]
    created_at: str
    
    class Config:
        from_attributes = True


@scheduled_router.get("/jobs", response_model=List[ScheduledJobResponse])
async def get_scheduled_jobs(current_user: str = Depends(get_current_active_user)):
    """Получить все расписания текущего пользователя"""
    db = SessionLocal()
    try:
        # Получаем все аккаунты пользователя из MongoDB
        user_accounts = await mongo_db.accounts.find({"owner_id": current_user}).to_list(length=100)
        user_ids = [acc.get("user_id") for acc in user_accounts if acc.get("user_id")]
        
        if not user_ids:
            return []
        
        # Получаем расписания для аккаунтов пользователя
        jobs = db.query(ScheduledJob).filter(
            ScheduledJob.telegram_user_id.in_(user_ids)
        ).all()
        
        # Добавляем информацию об аккаунтах
        result = []
        for job in jobs:
            account = next((acc for acc in user_accounts if acc.get("user_id") == job.telegram_user_id), None)
            result.append({
                "id": job.id,
                "telegram_user_id": job.telegram_user_id,
                "account_phone": account.get("phone_number") if account else None,
                "account_name": account.get("first_name") if account else None,
                "schedule_time": str(job.schedule_time),
                "timezone": job.timezone,
                "message_template": job.message_template,
                "enabled": job.enabled,
                "last_run": job.last_run.isoformat() if job.last_run else None,
                "created_at": job.created_at.isoformat() if job.created_at else None,
            })
        
        return result
        
    except Exception as e:
        logger.error(f"Ошибка при получении расписаний: {e}")
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        db.close()


@scheduled_router.post("/create", response_model=ScheduledJobResponse)
async def create_scheduled_job(
    job_data: ScheduledJobCreate,
    current_user: str = Depends(get_current_active_user)
):
    """Создать новое расписание рассылки"""
    db = SessionLocal()
    try:
        # Проверяем что аккаунт принадлежит пользователю
        account = await mongo_db.accounts.find_one({
            "user_id": job_data.telegram_user_id,
            "owner_id": current_user
        })
        
        if not account:
            raise HTTPException(status_code=404, detail="Аккаунт не найден или не принадлежит пользователю")
        
        # Проверяем что расписание для этого аккаунта еще не создано
        existing = db.query(ScheduledJob).filter(
            ScheduledJob.telegram_user_id == job_data.telegram_user_id
        ).first()
        
        if existing:
            raise HTTPException(status_code=400, detail="Расписание для этого аккаунта уже существует")
        
        # Создаем новое расписание
        new_job = ScheduledJob(
            telegram_user_id=job_data.telegram_user_id,
            schedule_time=job_data.schedule_time,
            timezone=job_data.timezone,
            message_template=job_data.message_template,
            enabled=job_data.enabled
        )
        
        db.add(new_job)
        db.commit()
        db.refresh(new_job)
        
        logger.info(f"✅ Создано расписание для аккаунта {job_data.telegram_user_id}")
        
        return {
            "id": new_job.id,
            "telegram_user_id": new_job.telegram_user_id,
            "account_phone": account.get("phone_number"),
            "account_name": account.get("first_name"),
            "schedule_time": str(new_job.schedule_time),
            "timezone": new_job.timezone,
            "message_template": new_job.message_template,
            "enabled": new_job.enabled,
            "last_run": None,
            "created_at": new_job.created_at.isoformat(),
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Ошибка при создании расписания: {e}")
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        db.close()


@scheduled_router.put("/{job_id}", response_model=ScheduledJobResponse)
async def update_scheduled_job(
    job_id: int,
    job_data: ScheduledJobUpdate,
    current_user: str = Depends(get_current_active_user)
):
    """Обновить расписание"""
    db = SessionLocal()
    try:
        job = db.query(ScheduledJob).filter(ScheduledJob.id == job_id).first()
        
        if not job:
            raise HTTPException(status_code=404, detail="Расписание не найдено")
        
        # Проверяем что аккаунт принадлежит пользователю
        account = await mongo_db.accounts.find_one({
            "user_id": job.telegram_user_id,
            "owner_id": current_user
        })
        
        if not account:
            raise HTTPException(status_code=403, detail="Нет доступа к этому расписанию")
        
        # Обновляем поля
        if job_data.schedule_time is not None:
            job.schedule_time = job_data.schedule_time
        if job_data.timezone is not None:
            job.timezone = job_data.timezone
        if job_data.message_template is not None:
            job.message_template = job_data.message_template
        if job_data.enabled is not None:
            job.enabled = job_data.enabled
        
        db.commit()
        db.refresh(job)
        
        logger.info(f"✅ Обновлено расписание {job_id}")
        
        return {
            "id": job.id,
            "telegram_user_id": job.telegram_user_id,
            "account_phone": account.get("phone_number"),
            "account_name": account.get("first_name"),
            "schedule_time": str(job.schedule_time),
            "timezone": job.timezone,
            "message_template": job.message_template,
            "enabled": job.enabled,
            "last_run": job.last_run.isoformat() if job.last_run else None,
            "created_at": job.created_at.isoformat(),
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Ошибка при обновлении расписания: {e}")
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        db.close()


@scheduled_router.delete("/{job_id}")
async def delete_scheduled_job(
    job_id: int,
    current_user: str = Depends(get_current_active_user)
):
    """Удалить расписание"""
    db = SessionLocal()
    try:
        job = db.query(ScheduledJob).filter(ScheduledJob.id == job_id).first()
        
        if not job:
            raise HTTPException(status_code=404, detail="Расписание не найдено")
        
        # Проверяем что аккаунт принадлежит пользователю
        account = await mongo_db.accounts.find_one({
            "user_id": job.telegram_user_id,
            "owner_id": current_user
        })
        
        if not account:
            raise HTTPException(status_code=403, detail="Нет доступа к этому расписанию")
        
        db.delete(job)
        db.commit()
        
        logger.info(f"✅ Удалено расписание {job_id}")
        
        return {"status": "success", "message": "Расписание удалено"}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Ошибка при удалении расписания: {e}")
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        db.close()


@scheduled_router.post("/{job_id}/toggle")
async def toggle_scheduled_job(
    job_id: int,
    current_user: str = Depends(get_current_active_user)
):
    """Включить/выключить расписание"""
    db = SessionLocal()
    try:
        job = db.query(ScheduledJob).filter(ScheduledJob.id == job_id).first()
        
        if not job:
            raise HTTPException(status_code=404, detail="Расписание не найдено")
        
        # Проверяем что аккаунт принадлежит пользователю
        account = await mongo_db.accounts.find_one({
            "user_id": job.telegram_user_id,
            "owner_id": current_user
        })
        
        if not account:
            raise HTTPException(status_code=403, detail="Нет доступа к этому расписанию")
        
        job.enabled = not job.enabled
        db.commit()
        db.refresh(job)
        
        status_text = "включено" if job.enabled else "выключено"
        logger.info(f"✅ Расписание {job_id} {status_text}")
        
        return {
            "id": job.id,
            "telegram_user_id": job.telegram_user_id,
            "account_phone": account.get("phone_number"),
            "account_name": account.get("first_name"),
            "schedule_time": str(job.schedule_time),
            "timezone": job.timezone,
            "message_template": job.message_template,
            "enabled": job.enabled,
            "last_run": job.last_run.isoformat() if job.last_run else None,
            "created_at": job.created_at.isoformat(),
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Ошибка при переключении расписания: {e}")
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        db.close()


@scheduled_router.get("/logs", response_model=List[MessageLogResponse])
async def get_message_logs(
    limit: int = 50,
    current_user: str = Depends(get_current_active_user)
):
    """Получить историю отправок"""
    db = SessionLocal()
    try:
        # Получаем все аккаунты пользователя
        user_accounts = await mongo_db.accounts.find({"owner_id": current_user}).to_list(length=100)
        user_ids = [acc.get("user_id") for acc in user_accounts if acc.get("user_id")]
        
        if not user_ids:
            return []
        
        # Получаем логи отправок
        logs = db.query(MessageLog, Customer).join(
            Customer, MessageLog.customer_id == Customer.id
        ).filter(
            MessageLog.telegram_user_id.in_(user_ids)
        ).order_by(
            MessageLog.created_at.desc()
        ).limit(limit).all()
        
        result = []
        for log, customer in logs:
            result.append({
                "id": log.id,
                "customer_phone": customer.phone_number,
                "customer_name": customer.name,
                "message_text": log.message_text,
                "status": log.status,
                "sent_at": log.sent_at.isoformat() if log.sent_at else None,
                "error_message": log.error_message,
                "created_at": log.created_at.isoformat(),
            })
        
        return result
        
    except Exception as e:
        logger.error(f"Ошибка при получении логов: {e}")
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        db.close()


@scheduled_router.get("/customers", response_model=List[dict])
async def get_customers(current_user: str = Depends(get_current_active_user)):
    """Получить список всех клиентов"""
    db = SessionLocal()
    try:
        customers = db.query(Customer).filter(Customer.active == True).all()
        return [c.to_dict() for c in customers]
    except Exception as e:
        logger.error(f"Ошибка при получении клиентов: {e}")
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        db.close()


# Новый endpoint: добавить клиента
from fastapi import Body
class CustomerCreate(BaseModel):
    phone_number: str
    name: Optional[str] = None

@scheduled_router.post("/customers", response_model=dict)
async def add_customer(
    customer: CustomerCreate = Body(...),
    current_user: str = Depends(get_current_active_user)
):
    """Добавить нового клиента (по номеру телефона и имени)"""
    db = SessionLocal()
    try:
        # Проверка на существование
        exists = db.query(Customer).filter(Customer.phone_number == customer.phone_number).first()
        if exists:
            raise HTTPException(status_code=400, detail="Клиент с таким номером уже существует")
        new_customer = Customer(
            phone_number=customer.phone_number,
            name=customer.name,
            active=True
        )
        db.add(new_customer)
        db.commit()
        db.refresh(new_customer)
        return new_customer.to_dict()
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Ошибка при добавлении клиента: {e}")
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        db.close()
