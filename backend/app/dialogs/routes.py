from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from typing import List, Optional
from bson import ObjectId
from app.models import db
from app.auth.routes import get_current_active_user
from datetime import datetime
import logging

dialogs_router = APIRouter()

class Status(BaseModel):
    status: str = Field(..., description="The name of the status")
    color: str = Field(..., description="The color of the status in HEX format")

class StatusUpdate(BaseModel):
    status: Optional[str] = Field(None, description="The name of the status")
    color: Optional[str] = Field(None, description="The color of the status in HEX format")

class StatusInDB(Status):
    id: str

class AssignStatusToDialog(BaseModel):
    chat_id: int
    status_ids: Optional[List[str]] = []
    remove_status_ids: Optional[List[str]] = []

class AssignStatusesToDialogs(BaseModel):
    updates: List[AssignStatusToDialog]

class RemoveStatusesFromDialogsUpdate(BaseModel):
    chat_id: str  # Идентификатор чата для диалога
    status_ids: List[str]  # Список ID статусов для удаления

class RemoveStatusesFromDialogs(BaseModel):
    updates: List[AssignStatusToDialog]

def serialize_mongo_obj(obj):
    """Convert MongoDB ObjectId to string"""
    if isinstance(obj, ObjectId):
        return str(obj)
    if isinstance(obj, dict):
        return {k: serialize_mongo_obj(v) for k, v in obj.items()}
    if isinstance(obj, list):
        return [serialize_mongo_obj(item) for item in obj]
    return obj

@dialogs_router.post("/add_status", response_model=StatusInDB)
async def add_status(status: Status, current_user: str = Depends(get_current_active_user)):
    status_data = status.dict()
    status_data["user_id"] = current_user  # Связываем статус с пользователем
    new_status = await db.statuses.insert_one(status_data)
    created_status = await db.statuses.find_one({"_id": new_status.inserted_id, "user_id": current_user})
    created_status["id"] = str(created_status["_id"])
    return StatusInDB(**created_status)

@dialogs_router.get("/get_statuses", response_model=List[StatusInDB])
async def get_statuses(current_user: str = Depends(get_current_active_user)):
    statuses = await db.statuses.find({"user_id": current_user}).to_list(length=100)
    if not statuses:
        raise HTTPException(status_code=404, detail="No statuses found")
    result = []
    for status in statuses:
        status["id"] = str(status["_id"])
        if "color" not in status:
            status["color"] = "#000000"  # или любой другой цвет по умолчанию
        result.append(StatusInDB(**status))
    return result


@dialogs_router.get("/get_dialogs_by_status/{status_id}", response_model=dict)
async def get_dialogs_by_status(status_id: str, current_user: str = Depends(get_current_active_user)):
    if status_id == "all":
        dialogs = await db.dialogs.find({"user_id": current_user}).to_list(length=40)
    else:
        try:
            object_id = ObjectId(status_id)
        except:
            raise HTTPException(status_code=400, detail="Invalid status ID")
        dialogs = await db.dialogs.find({"status_id": object_id, "user_id": current_user}).to_list(length=40)

    if not dialogs:
        raise HTTPException(status_code=404, detail="No dialogs found")

    result = [serialize_mongo_obj(dialog) for dialog in dialogs]
    return {"dialogs": result, "total_dialogs": len(result)}

@dialogs_router.put("/update_status/{status_id}", response_model=StatusInDB)
async def update_status(status_id: str, status_update: StatusUpdate, current_user: str = Depends(get_current_active_user)):
    try:
        object_id = ObjectId(status_id)
    except:
        raise HTTPException(status_code=400, detail="Invalid status ID")
    update_data = {k: v for k, v in status_update.dict().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No data to update")
    status = await db.statuses.find_one({"_id": object_id, "user_id": current_user})
    if status is None:
        raise HTTPException(status_code=404, detail="Status not found")
    
    await db.statuses.update_one({"_id": object_id}, {"$set": update_data})
    updated_status = await db.statuses.find_one({"_id": object_id})
    updated_status["id"] = str(updated_status["_id"])
    return StatusInDB(**updated_status)

@dialogs_router.delete("/delete_status/{status_id}", response_model=StatusInDB)
async def delete_status(status_id: str, current_user: str = Depends(get_current_active_user)):
    try:
        object_id = ObjectId(status_id)
    except:
        raise HTTPException(status_code=400, detail="Invalid status ID")
    status = await db.statuses.find_one({"_id": object_id, "user_id": current_user})
    if status is None:
        raise HTTPException(status_code=404, detail="Status not found")
    await db.statuses.delete_one({"_id": object_id})
    status["id"] = str(status["_id"])
    return StatusInDB(**status)

@dialogs_router.put("/assign_status_to_dialog", response_model=dict)
async def assign_status_to_dialog(assign_status: AssignStatusToDialog, current_user: str = Depends(get_current_active_user)):
    dialog = await db.dialogs.find_one({"chat_id": assign_status.chat_id, "user_id": current_user})
    
    if dialog is None:
        dialog_data = {
            "chat_id": assign_status.chat_id,
            "chat_title": "Пример заголовка",
            "last_message": "Пример сообщения",
            "last_message_date": "2024-07-05T09:37:00+00:00",
            "chat_photo_url": "https://example.com/photo.jpg",
            "chat_username_or_id": "example_username",
            "unread_count": 0,
            "user_id": current_user,
            "status_ids": []
        }
        await db.dialogs.insert_one(dialog_data)
        dialog = dialog_data

    # Преобразуем status_ids в ObjectId (если не пустой)
    try:
        status_object_ids = [ObjectId(status_id) for status_id in assign_status.status_ids if status_id]
    except:
        raise HTTPException(status_code=400, detail="Неверный формат ID статусов")

    # Проверяем, существуют ли статусы в БД
    statuses = await db.statuses.find({"_id": {"$in": status_object_ids}, "user_id": current_user}).to_list(length=None)
    
    if len(statuses) != len(status_object_ids):
        raise HTTPException(status_code=404, detail="Один или несколько статусов не найдены")

    # Сохраняем только ID найденных статусов
    status_ids_str = [str(status["_id"]) for status in statuses]

    # Добавляем новые статусы в список (если они еще не добавлены)
    await db.dialogs.update_one(
        {"chat_id": assign_status.chat_id},
        {"$addToSet": {"status_ids": {"$each": status_ids_str}}}  # Добавляем статусы, если их нет в массиве
    )
    
    return {"message": "Статусы успешно добавлены к диалогу"}

@dialogs_router.put("/assign_statuses_to_dialogs", response_model=dict)
async def assign_statuses_to_dialogs(
    assign_statuses: AssignStatusesToDialogs,
    current_user: str = Depends(get_current_active_user)
):
    if not assign_statuses.updates:
        raise HTTPException(status_code=400, detail="Нет данных для обновления")

    for update in assign_statuses.updates:
        # Проверяем, существует ли диалог
        dialog = await db.dialogs.find_one({"chat_id": update.chat_id, "user_id": current_user})
        
        # Если диалога нет — создаем его
        if dialog is None:
            dialog_data = {
                "chat_id": update.chat_id,
                "chat_title": "Пример заголовка",
                "last_message": "Пример сообщения",
                "last_message_date": "2024-07-05T09:37:00+00:00",
                "chat_photo_url": "https://example.com/photo.jpg",
                "chat_username_or_id": "example_username",
                "unread_count": 0,
                "user_id": current_user,
                "status_ids": []
            }
            await db.dialogs.insert_one(dialog_data)
            dialog = dialog_data

        # Преобразуем status_ids в ObjectId
        try:
            status_object_ids = [ObjectId(status_id) for status_id in update.status_ids if status_id]
        except:
            raise HTTPException(status_code=400, detail="Неверный формат ID статусов")

        # Проверяем, существуют ли статусы
        statuses = await db.statuses.find(
            {"_id": {"$in": status_object_ids}, "user_id": current_user}
        ).to_list(length=None)

        if len(statuses) != len(status_object_ids):
            raise HTTPException(status_code=404, detail="Один или несколько статусов не найдены")

        # Сохраняем ID найденных статусов
        status_ids_str = [str(status["_id"]) for status in statuses]

        # Добавляем новые статусы в список (если их нет)
        await db.dialogs.update_one(
            {"chat_id": update.chat_id},
            {"$addToSet": {"status_ids": {"$each": status_ids_str}}}
        )

    return {"message": "Статусы успешно добавлены к диалогам"}

@dialogs_router.put("/remove_statuses_from_dialogs", response_model=dict)
async def remove_statuses_from_dialogs(
    remove_statuses: RemoveStatusesFromDialogs,  # Предполагается, что это схема данных с chat_ids и status_ids
    current_user: str = Depends(get_current_active_user)
):
    if not remove_statuses.updates:
        raise HTTPException(status_code=400, detail="Нет данных для удаления")

    for update in remove_statuses.updates:
        # Находим диалог по chat_id и user_id
        dialog = await db.dialogs.find_one({"chat_id": update.chat_id, "user_id": current_user})

        if dialog is None:
            raise HTTPException(status_code=404, detail=f"Диалог с chat_id {update.chat_id} не найден")

        # Преобразуем status_ids в ObjectId
        try:
            status_object_ids = [ObjectId(status_id) for status_id in update.status_ids if status_id]
        except:
            raise HTTPException(status_code=400, detail="Неверный формат ID статусов")

        # Проверяем существование статусов в БД
        statuses = await db.statuses.find(
            {"_id": {"$in": status_object_ids}, "user_id": current_user}
        ).to_list(length=None)

        if len(statuses) != len(status_object_ids):
            raise HTTPException(status_code=404, detail="Один или несколько статусов не найдены")

        # Сохраняем ID найденных статусов
        status_ids_str = [str(status["_id"]) for status in statuses]

        # Удаляем статусы из списка (если они есть)
        update_query = {"$pullAll": {"status_ids": status_ids_str}}
        await db.dialogs.update_one({"chat_id": update.chat_id}, update_query)

    return {"message": "Статусы успешно удалены из диалогов"}

@dialogs_router.put("/remove_status_from_dialog", response_model=dict)
async def remove_status_from_dialog(assign_status: AssignStatusToDialog, current_user: str = Depends(get_current_active_user)):
    # Находим диалог
    dialog = await db.dialogs.find_one({"chat_id": assign_status.chat_id, "user_id": current_user})

    if dialog is None:
        raise HTTPException(status_code=404, detail="Диалог не найден")

    # Преобразуем ID статусов в ObjectId
    try:
        remove_status_object_ids = [ObjectId(status_id) for status_id in assign_status.status_ids if status_id]
    except:
        raise HTTPException(status_code=400, detail="Неверный формат ID статусов")

    # Проверяем существование статусов в БД
    statuses = await db.statuses.find({"_id": {"$in": remove_status_object_ids}, "user_id": current_user}).to_list(length=None)

    if len(statuses) != len(remove_status_object_ids):
        raise HTTPException(status_code=404, detail="Один или несколько статусов не найдены")

    # Удаляем статусы из списка статусов диалога
    remove_status_ids_str = [str(status["_id"]) for status in statuses]

    # Обновляем диалог
    update_query = {"$pullAll": {"status_ids": remove_status_ids_str}}
    await db.dialogs.update_one({"chat_id": assign_status.chat_id}, update_query)

    return {"message": "Статусы успешно удалены из диалога"}


@dialogs_router.get("/get_dialog/{chat_id}", response_model=dict)
async def get_dialog(chat_id: int, current_user: str = Depends(get_current_active_user)):
    dialog = await db.dialogs.find_one({"chat_id": chat_id})
    if dialog is None:
        raise HTTPException(status_code=404, detail="Dialog not found")
    return serialize_mongo_obj(dialog)

@dialogs_router.post("/archive_dialog/{chat_id}", response_model=dict)
async def archive_dialog(chat_id: int, current_user: str = Depends(get_current_active_user)):
    existing_archive = await db.archived_dialogs.find_one({"chat_id": chat_id, "user_id": current_user})
    if existing_archive:
        raise HTTPException(status_code=400, detail="Dialog already in archive")

    archive_data = {
        "chat_id": chat_id,
        "user_id": current_user,
        "archived_at": datetime.utcnow()
    }

    await db.archived_dialogs.insert_one(archive_data)
    return {"message": "Dialog archived successfully"}

@dialogs_router.get("/trashed_dialogs", response_model=dict)
async def get_trashed_dialogs(current_user: str = Depends(get_current_active_user)):
    """
    Получить все диалоги, которые находятся в мусорке.
    """
    trashed_dialogs = await db.trashed_dialogs.find({"user_id": current_user}).to_list(length=100)

    if not trashed_dialogs:
        raise HTTPException(status_code=404, detail="No trashed dialogs found")

    result = [serialize_mongo_obj(dialog) for dialog in trashed_dialogs]
    return {"trashed_dialogs": result, "total": len(result)}

