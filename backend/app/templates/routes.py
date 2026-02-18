from fastapi import APIRouter, Depends, HTTPException
from bson import ObjectId
from pydantic import BaseModel
from typing import List, Optional
from app.models import db
from app.auth.routes import get_current_active_user

templates_router = APIRouter()

class Template(BaseModel):
    name: str
    template: str

class TemplateUpdate(BaseModel):
    name: Optional[str] = None
    template: Optional[str] = None

class TemplateInDB(Template):
    id: str
    user_id: str

@templates_router.post("/add_template", response_model=TemplateInDB)
async def add_template(template: Template, current_user: str = Depends(get_current_active_user)):
    # Добавляем user_id в данные шаблона
    template_data = template.dict()
    template_data["user_id"] = current_user  # связываем с текущим пользователем
    new_template = await db.templates.insert_one(template_data)
    created_template = await db.templates.find_one({"_id": new_template.inserted_id})
    created_template["id"] = str(created_template["_id"])  # Преобразуем _id в строку
    created_template["user_id"] = str(created_template["user_id"])  # Преобразуем user_id в строку
    return created_template

@templates_router.get("/get_templates", response_model=List[TemplateInDB])
async def get_templates(current_user: str = Depends(get_current_active_user)):
    templates = await db.templates.find({"user_id": current_user}).to_list(length=100)
    if not templates:
        raise HTTPException(status_code=404, detail="No templates found")
    
    result = []
    for template in templates:
        template["id"] = str(template["_id"])  # Преобразуем _id в строку
        template["user_id"] = str(template["user_id"])  # Преобразуем user_id в строку
        result.append(TemplateInDB(**template))  # Используем Pydantic модель для данных
    return result

@templates_router.get("/use_template/{template_id}", response_model=TemplateInDB)
async def use_template(template_id: str, current_user: str = Depends(get_current_active_user)):
    template = await db.templates.find_one({"_id": ObjectId(template_id), "user_id": current_user})
    if template is None:
        raise HTTPException(status_code=404, detail="Template not found or not owned by user")
    template["id"] = str(template["_id"])  # Преобразуем _id в строку
    return template

@templates_router.delete("/delete_template/{template_id}", response_model=TemplateInDB)
async def delete_template(template_id: str, current_user: str = Depends(get_current_active_user)):
    template = await db.templates.find_one({"_id": ObjectId(template_id), "user_id": current_user})
    if template is None:
        raise HTTPException(status_code=404, detail="Template not found or not owned by user")
    await db.templates.delete_one({"_id": ObjectId(template_id)})
    template["id"] = str(template["_id"])  # Преобразуем _id в строку
    return template

@templates_router.put("/edit_template/{template_id}", response_model=TemplateInDB)
async def edit_template(template_id: str, template_update: TemplateUpdate, current_user: str = Depends(get_current_active_user)):
    template = await db.templates.find_one({"_id": ObjectId(template_id), "user_id": current_user})
    if template is None:
        raise HTTPException(status_code=404, detail="Template not found or not owned by user")
    
    update_data = {k: v for k, v in template_update.dict().items() if v is not None}
    if update_data:
        await db.templates.update_one({"_id": ObjectId(template_id)}, {"$set": update_data})
    
    updated_template = await db.templates.find_one({"_id": ObjectId(template_id)})
    updated_template["id"] = str(updated_template["_id"])  # Преобразуем _id в строку
    return updated_template
