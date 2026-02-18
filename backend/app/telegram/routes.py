import json
import os
import shutil
import logging
import traceback
import tempfile
from uuid import uuid4
from fastapi import FastAPI, APIRouter, HTTPException, WebSocket, WebSocketDisconnect, Depends, File, Form, UploadFile, Body
from pydantic import BaseModel
from fastapi.responses import JSONResponse
from typing import Optional, List
from telethon import TelegramClient, events, errors
from telethon.errors import SessionPasswordNeededError, PhoneCodeExpiredError, PhoneCodeInvalidError, FloodWaitError
from telethon.sessions import StringSession
from telethon.tl.functions.messages import ReadHistoryRequest
from telethon.tl.functions.messages import SendReactionRequest
from telethon.tl.types import PeerUser
from telethon.tl.functions.users import GetUsersRequest
from telethon.tl.functions.contacts import BlockRequest
from telethon.tl.functions.contacts import UnblockRequest
from telethon.tl.functions.contacts import GetBlockedRequest
from telethon.tl.functions.messages import DeleteHistoryRequest
from telethon.tl.functions.messages import DeleteChatUserRequest
from telethon.errors import ChatAdminRequiredError
from telethon.tl.types import InputPeerChat
from telethon.tl.types import User, Photo, MessageMediaPhoto, PeerChat, PeerChannel, Chat
from telethon.tl.types import PeerUser, ReactionEmoji
from bson import ObjectId
from pathlib import Path
from fastapi.staticfiles import StaticFiles
from config import config
from app.models import db
from app.utils.emoji import get_all_emojis
import asyncio
from asyncio import gather, create_task
from datetime import datetime
from app.auth.routes import get_current_active_user



logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI()
telegram_router = APIRouter()

static_dir = os.path.abspath("static")
profile_photos_path = os.path.join(static_dir, "profile_photos")
app.mount("/static", StaticFiles(directory="static"), name="static")

# Настройки директорий
BASE_MEDIA_URL = "http://0.0.0.0:8000/static/uploads"  # Относительный путь, доступный клиентам
STATIC_UPLOADS_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "static")

# Создание директории, если она отсутствует
if not os.path.exists(STATIC_UPLOADS_DIR):
    os.makedirs(STATIC_UPLOADS_DIR)

clients = {}
active_connections = []

class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)

    async def send_personal_message(self, message: str, websocket: WebSocket):
        await websocket.send_text(message)

    async def broadcast(self, message: str):
        for connection in self.active_connections:
            await connection.send_text(message)

manager = ConnectionManager()

# Модель для запроса номера телефона
class TelegramAccountRequestTest(BaseModel):
    phone_number: str

class RequestCodeResponseTest(BaseModel):
    status: str
    phone_code_hash: str

class TelegramAccountRequest(BaseModel):
    phone_number: str

class TelegramAccount(BaseModel):
    phone_number: str
    code: str
    phone_code_hash: str
    password: Optional[str] = None

class RequestCodeResponse(BaseModel):
    status: str
    phone_code_hash: str

class SendMessage(BaseModel):
    chat_id: int
    message: str

class SendChatMessage(BaseModel):
    phone_number: str
    chat_id: int
    message: str

class SendPhotoMessage(BaseModel):
    phone_number: str  # Номер телефона клиента
    chat_id: int  # Идентификатор чата
    

class ForwardMessagesRequestModel(BaseModel):
    phone_number: str
    from_chat_id: int
    to_chat_id: int
    message_ids: List[int]

class ProxySettings(BaseModel):
    proxy_type: str
    host: str
    port: int
    username: Optional[str] = None
    password: Optional[str] = None

class RequestCodeRequestInner(BaseModel):
    phone_number: str

class RequestCodeWithProxyRequest(BaseModel):
    request: RequestCodeRequestInner
    proxy: Optional[ProxySettings] = None

class AddAccountRequestInner(BaseModel):
    phone_number: str
    code: str
    phone_code_hash: str
    password: Optional[str] = None

class AddAccountWithProxyRequest(BaseModel):
    account: AddAccountRequestInner
    proxy: Optional[ProxySettings] = None

class AddReactionRequest(BaseModel):
    phone_number: str  # Номер телефона клиента
    chat_id: int  # ID пользователя
    message_id: int  # ID сообщения
    reaction: str  # Реакция, например "👍"

    class Config:
        json_schema_extra = {
            "example": {
                "phone_number": "+1234567890",
                "chat_id": 123456789,  # ID пользователя
                "message_id": 1234,  # ID сообщения
                "reaction": "👍"  # Реакция
            }
        }

def serialize_mongo_obj(obj):
    if isinstance(obj, ObjectId):
        return str(obj)
    if isinstance(obj, dict):
        return {k: serialize_mongo_obj(v) for k, v in obj.items()}
    if isinstance(obj, list):
        return [serialize_mongo_obj(item) for item in obj]
    return obj

async def download_profile_photo(client, user_id):
    try:
        photo_path = await client.download_profile_photo(user_id)
        if photo_path:
            photo_filename = f"{user_id}.jpg"
            photo_full_path = os.path.join(profile_photos_path, photo_filename)

            # Создаем папку, если её нет
            os.makedirs(os.path.dirname(photo_full_path), exist_ok=True)

            # Удаляем старый файл, если он существует
            if os.path.exists(photo_full_path):
                os.remove(photo_full_path)

            # Переименовываем скачанный файл
            os.rename(photo_path, photo_full_path)

            logger.info(f"Profile photo saved to {photo_full_path}")
            return photo_full_path
    except Exception as e:
        logger.error(f"Error downloading profile photo: {str(e)}")
    return None
async def add_reaction_to_message(phone_number: str, chat_id: int, message_id: int, reaction: str):
    client = clients.get(phone_number)

    if not client:
        raise HTTPException(status_code=404, detail="Client not found")

    try:
        # Создаем объект PeerUser для личного чата
        peer = PeerUser(chat_id)

        # Создаем объект ReactionEmoji для реакции
        reaction_emoji = ReactionEmoji(emoticon=reaction)

        # Отправляем запрос для добавления реакции на сообщение
        result = await client(SendReactionRequest(
            peer=peer,
            msg_id=message_id,
            reaction=[reaction_emoji],  # Используем список, даже если только одна реакция
            big=True,  # Опционально, для использования "крупных" реакций
            add_to_recent=True  # Опционально, для добавления в недавние
        ))

        # Возвращаем статус успешной операции
        return {"status": "success"}
    except Exception as e:
        logger.error(f"Error adding reaction: {str(e)}")
        raise HTTPException(status_code=500, detail="Error adding reaction")

async def get_user_info(client, user_ids):
    try:
        result = await client(GetUsersRequest(user_ids))
        return result
    except FloodWaitError as e:
        print(f'Sleeping for {e.seconds} seconds due to rate limiting')
        await asyncio.sleep(e.seconds)
        return await get_user_info(client, user_ids)

async def load_existing_sessions():
    """Загружает сессии из файлов на диске"""
    import os
    import glob
    
    # Ищем все файлы сессий
    session_files = glob.glob('session_*.session')
    logger.info(f"Найдено файлов сессий: {len(session_files)}")
    
    for session_file in session_files:
        # Извлекаем номер телефона из имени файла
        phone_number = session_file.replace('session_', '').replace('.session', '')
        
        # Получаем данные аккаунта из MongoDB для прокси
        account = await db.accounts.find_one({"phone_number": phone_number})
        proxy_settings = account.get("proxy") if account else None
        
        try:
            # Создаём клиент с файловой сессией
            if proxy_settings:
                client = TelegramClient(f'session_{phone_number}', config.TELEGRAM_API_ID, config.TELEGRAM_API_HASH, proxy=proxy_settings)
            else:
                client = TelegramClient(f'session_{phone_number}', config.TELEGRAM_API_ID, config.TELEGRAM_API_HASH)
            
            await client.connect()
            if not await client.is_user_authorized():
                logger.warning(f"❌ Сессия {phone_number} не авторизована")
                continue
            
            logger.info(f"✅ Загружена сессия: {phone_number}")
            clients[phone_number] = client
            
            # Добавляем обработчики для восстановленной сессии можно добавить позже
            
        except Exception as e:
            logger.error(f"❌ Ошибка при загрузке сессии {phone_number}: {e}")
            continue

        @client.on(events.NewMessage)
        async def new_message_handler(event):
            try:
                chat_id = event.chat_id
                message = event.message.id

                # Обработка медиа (например, фото)
                photo_url = None
                
                    
                        # Формируем путь для сохранения изображения
                photo_filename = f"{event.message.id}.jpg"
                photo_path = os.path.join(STATIC_UPLOADS_DIR, photo_filename)
                        
                        # Сохраняем фото в директорию /static/uploads/
                await client.download_media(event.message.media.photo, file=photo_path)
                        
                        # Формируем URL для доступа к фото
                photo_url = f"{BASE_MEDIA_URL}/{photo_filename}"
                    

                # Логика обновления диалогов и сообщений
                async for dialog in client.iter_dialogs():
                    if dialog.id == chat_id:
                        dialog_data = await get_dialog_details(client, dialog)
                        await db.dialogs.update_one({"chat_id": dialog_data["chat_id"]}, {"$set": dialog_data}, upsert=True)
                        break

                # Сохранение сообщений в базу данных
                chat_messages = []
                async for message in client.iter_messages(chat_id, limit=50):
                    message_photo_url = None
                    if message.media and isinstance(message.media, MessageMediaPhoto):
                        try:
                            message_photo_filename = f"{message.id}.jpg"
                            message_photo_path = os.path.join(STATIC_UPLOADS_DIR, message_photo_filename)
                            
                            # Сохраняем фото сообщения
                            await client.download_media(message.media.photo, file=message_photo_path)
                            message_photo_url = f"{BASE_MEDIA_URL}/{message_photo_filename}"
                        except Exception as e:
                            logger.error(f"Ошибка при загрузке фото в сообщении: {e}")
                            message_photo_url = None

                    sender = await client.get_entity(message.sender_id)
                    sender_name = f"{sender.first_name} {sender.last_name}".strip() if isinstance(sender, User) else sender.title
                    sender_username_or_id = sender.username or sender.id
                    is_sender_me = (await client.get_me()).id == message.sender_id

                    chat_messages.append({
                        "message_id": message.id,
                        "message_text": message.text,
                        "date": message.date.isoformat(),
                        "sender_name": sender_name,
                        "sender_username_or_id": sender_username_or_id,
                        "is_sender_me": is_sender_me,
                        "is_read": message.out,
                        "photo_url": message_photo_url
                    })

                await db.messages.update_one({"chat_id": chat_id}, {"$set": {"messages": chat_messages}}, upsert=True)

                # Отправка уведомления через WebSocket
                ws_message = json.dumps({
                    "chat_id": chat_id,
                    "message_id": event.message.id,
                    "message_text": event.message.message,
                    "date": event.message.date.isoformat(),
                    "sender_name": sender_name,
                    "sender_username_or_id": sender_username_or_id,
                    "is_sender_me": is_sender_me,
                    "is_read": event.message.out,
                    "photo_url": photo_url
                })

                await manager.broadcast(ws_message)

                logger.info(f"Новое сообщение в чате {chat_id}: {message}")
            except Exception as e:
                logger.error(f"Ошибка в обработчике new_message_handler: {e}")

@app.on_event("startup")
async def startup_event():
    logger.info("🚀 Запуск приложения: загрузка сессий...")
    try:
        await load_existing_sessions()
        logger.info(f"✅ Startup завершён. Загружено клиентов: {len(clients)}")
    except Exception as e:
        logger.error(f"❌ Ошибка при загрузке сессий: {e}", exc_info=True)

@telegram_router.post("/request_code", response_model=RequestCodeResponse)
async def request_code(data: dict = Body(...)):
    logger.info(f"Received request_code data: {data}")
    
    phone_number = data.get("request", {}).get("phone_number")
    if not phone_number:
        raise HTTPException(status_code=400, detail="phone_number is required")
    
    proxy_data = data.get("proxy")
    proxy_data = data.get("proxy")
    proxy_settings = None
    
    # Проверяем что прокси действительно задан и имеет все необходимые поля (не пустые строки)
    if (proxy_data and isinstance(proxy_data, dict) and 
        proxy_data.get('proxy_type') and 
        proxy_data.get('host') and 
        proxy_data.get('port')):
        try:
            proxy_settings = {
                'proxy_type': proxy_data.get('proxy_type'),
                'addr': proxy_data.get('host'),
                'port': int(proxy_data.get('port')),
                'username': proxy_data.get('username') if proxy_data.get('username') else None,
                'password': proxy_data.get('password') if proxy_data.get('password') else None
            }
            logger.info(f"Using proxy: {proxy_data.get('proxy_type')}://{proxy_data.get('host')}:{proxy_data.get('port')}")
        except (ValueError, TypeError):
            logger.warning("Invalid proxy settings, connecting without proxy")
            proxy_settings = None
    else:
        logger.info("Connecting without proxy (direct connection)")

    # Проверяем, есть ли уже активная сессия для этого номера
    client = clients.get(phone_number)
    
    # Если сессия не найдена, создаем новый клиент
    if not client:
        client = TelegramClient(
            f'session_{phone_number}',
            config.TELEGRAM_API_ID,
            config.TELEGRAM_API_HASH,
            proxy=proxy_settings
        )

    try:
        await client.connect()
        logger.info(f"Requesting code for phone number: {phone_number}")
        
        # Отправка кода на номер
        sent_code = await client.send_code_request(phone_number)
        logger.info(f"Code sent: {sent_code}")

        # Сохраняем клиента в сессии
        clients[phone_number] = client
        
        # Возвращаем информацию о коде
        return {"status": "Code sent", "phone_code_hash": sent_code.phone_code_hash}
    
    except errors.FloodWaitError as e:
        logger.error(f"Flood wait error: {e.seconds}")
        await client.disconnect()
        raise HTTPException(status_code=429, detail=f"Too many requests. Please wait {e.seconds} seconds.")
    
    except errors.PhoneNumberInvalidError:
        logger.error("Invalid phone number")
        await client.disconnect()
        raise HTTPException(status_code=400, detail="Invalid phone number")
    
    except errors.SendCodeUnavailableError:
        logger.error("No available options to send the code")
        await client.disconnect()
        raise HTTPException(status_code=400, detail="All available options for sending the code have been used. Please try again later.")
    
    except ConnectionError as e:
        logger.error(f"Telegram connection error: {str(e)}")
        logger.error(traceback.format_exc())
        raise HTTPException(status_code=503, detail="Failed to connect to Telegram. Please check network/proxy and try again.")
    except Exception as e:
        logger.error(f"Error sending code: {str(e)}")
        logger.error(traceback.format_exc())
        await client.disconnect()
        raise HTTPException(status_code=500, detail="Failed to send code")
    
    finally:
        # Закрываем клиент, если он был подключен
        if client.is_connected():
            await client.disconnect()

@telegram_router.post("/test_connection", response_model=RequestCodeResponse)
async def test_connection(request: TelegramAccountRequest):
    # Получаем или создаем клиента для указанного номера
    client = clients.get(request.phone_number)

    # Если сессия не найдена, создаем новый клиент
    if not client:
        client = TelegramClient(f'session_{request.phone_number}', config.TELEGRAM_API_ID, config.TELEGRAM_API_HASH)
        await client.connect()

    try:
        logger.info(f"Requesting code for phone number: {request.phone_number}")

        # Отправляем код для указанного номера телефона
        sent_code = await client.send_code_request(request.phone_number)
        logger.info(f"Code sent for {request.phone_number}, phone_code_hash: {sent_code.phone_code_hash}")

        # Сохраняем клиента в сессии
        clients[request.phone_number] = client

        # Возвращаем информацию о коде
        return {"status": "Code sent", "phone_code_hash": sent_code.phone_code_hash}

    except errors.FloodWaitError as e:
        logger.error(f"Flood wait error: {e.seconds}")
        await client.disconnect()
        raise HTTPException(status_code=429, detail=f"Too many requests. Please wait {e.seconds} seconds.")
    
    except errors.PhoneNumberInvalidError:
        logger.error("Invalid phone number")
        await client.disconnect()
        raise HTTPException(status_code=400, detail="Invalid phone number")
    
    except errors.SendCodeUnavailableError:
        logger.error("No available options to send the code")
        await client.disconnect()
        raise HTTPException(status_code=400, detail="All available options for sending the code have been used. Please try again later.")
    
    except Exception as e:
        logger.error(f"Error sending code: {str(e)}")
        await client.disconnect()
        raise HTTPException(status_code=500, detail="Failed to send code")
    
    finally:
        # Закрываем клиент, если он был подключен
        if client.is_connected():
            await client.disconnect()

@telegram_router.post("/add_account")
async def add_account(data: dict = Body(...), current_user: str = Depends(get_current_active_user)):
    logger.info(f"Received add_account data: {data}")
    
    account_data = data.get("account", {})
    phone_number = account_data.get("phone_number")
    code = account_data.get("code")
    phone_code_hash = account_data.get("phone_code_hash")
    password = account_data.get("password") or None  # Преобразуем пустую строку в None
    
    if not all([phone_number, code, phone_code_hash]):
        raise HTTPException(status_code=400, detail="phone_number, code, and phone_code_hash are required")
    
    proxy_data = data.get("proxy")
    proxy_settings = None
    
    # Проверяем что прокси действительно задан и имеет все необходимые поля (не пустые строки)
    if (proxy_data and isinstance(proxy_data, dict) and 
        proxy_data.get('proxy_type') and 
        proxy_data.get('host') and 
        proxy_data.get('port')):
        try:
            proxy_settings = {
                'proxy_type': proxy_data.get('proxy_type'),
                'addr': proxy_data.get('host'),
                'port': int(proxy_data.get('port')),
                'username': proxy_data.get('username') if proxy_data.get('username') else None,
                'password': proxy_data.get('password') if proxy_data.get('password') else None
            }
            logger.info(f"Using proxy: {proxy_data.get('proxy_type')}://{proxy_data.get('host')}:{proxy_data.get('port')}")
        except (ValueError, TypeError):
            logger.warning("Invalid proxy settings, connecting without proxy")
            proxy_settings = None
    else:
        logger.info("Connecting without proxy (direct connection)")

    client = clients.get(phone_number)
    if not client:
        client = TelegramClient(f'session_{phone_number}', config.TELEGRAM_API_ID, config.TELEGRAM_API_HASH, proxy=proxy_settings)

    async def update_unread_counts():
        while True:
            try:
                total_unread_chats = 0
                total_unread_count = 0
                async for dialog in client.iter_dialogs():
                    if dialog.unread_count > 0:
                        total_unread_chats += 1
                        total_unread_count += dialog.unread_count

                logger.info(f"[{phone_number}] Обновление непрочитанных: {total_unread_chats} чатов, {total_unread_count} сообщений")

                # Сохраняем в базу
                await db.accounts.update_one(
                    {"phone_number": phone_number},
                    {
                        "$set": {
                            "total_unread_chats": total_unread_chats,
                            "total_unread_count": total_unread_count
                        }
                    }
                )
                # Отправляем обновление всем клиентам по WebSocket
                await manager.broadcast(json.dumps({
                    "type": "unread_update",
                    "phone_number": phone_number,
                    "total_unread_chats": total_unread_chats,
                    "total_unread_count": total_unread_count,
                }))
            except Exception as e:
                logger.warning(f"[{phone_number}] Ошибка при обновлении непрочитанных: {e}")
            await asyncio.sleep(5)

    try:
        logger.info("Starting account addition process")

        if not client.is_connected():
            await client.connect()

        try:
            await client.sign_in(phone=phone_number, code=code, phone_code_hash=phone_code_hash)
        except SessionPasswordNeededError:
            if not password:
                raise HTTPException(status_code=400, detail="Password is required for 2FA")
            await client.sign_in(phone=phone_number, password=password)

        me = await client.get_me()
        logger.info(f"Account details: {me}")

        photo_path = await download_profile_photo(client, me.id)
        photo_url = f"/static/profile_photos/{me.id}.jpg" if photo_path else None

        owner_id = current_user

        account_data = {
            "phone_number": phone_number,
            "first_name": me.first_name,
            "last_name": None,
            "username": me.username,
            "user_id": me.id,
            "session_string": client.session.save(),
            "photo_url": photo_url,
            "proxy": proxy_settings,
            "owner_id": owner_id,
            "total_unread_chats": 0,
            "total_unread_count": 0,
        }

        result = await db.accounts.insert_one(account_data)

        dialog_cache = {}
        client_user = await client.get_me()

        @client.on(events.NewMessage)
        async def new_message_handler(event):
            chat_id = event.chat_id
            message_text = event.message.message

            photo_url = None
            if event.message.media and isinstance(event.message.media, MessageMediaPhoto):
                photo_filename = f"{event.message.id}.jpg"
                photo_path = os.path.join(STATIC_UPLOADS_DIR, photo_filename)
                await client.download_media(event.message.media.photo, file=photo_path)
                photo_url = f"{BASE_MEDIA_URL}/{photo_filename}"

            if chat_id not in dialog_cache:
                async for dialog in client.iter_dialogs():
                    dialog_cache[dialog.id] = dialog
            dialog_data = await get_dialog_details(client, dialog_cache[chat_id])
            await db.dialogs.update_one({"chat_id": dialog_data["chat_id"]}, {"$set": dialog_data}, upsert=True)

            sender = await client.get_entity(event.message.sender_id)
            sender_name = f"{sender.first_name} {sender.last_name}".strip() if isinstance(sender, User) else sender.title
            sender_username_or_id = sender.username or sender.id
            is_sender_me = client_user.id == event.message.sender_id

            message_data = {
                "chat_id": chat_id,
                "message_id": event.message.id,
                "message_text": message_text or "(photo)",
                "date": event.message.date.isoformat(),
                "sender_name": sender_name,
                "sender_username_or_id": sender_username_or_id,
                "is_sender_me": is_sender_me,
                "is_read": event.message.out,
                "photo_url": photo_url
            }
            await db.messages.update_one({"chat_id": chat_id}, {"$push": {"messages": message_data}}, upsert=True)

            logger.info(f"[{phone_number}] Новое сообщение в чате {chat_id}: {message_text}")
            logger.info(f"[{phone_number}] is_out: {event.message.out}")

            ws_message = json.dumps(message_data)
            asyncio.create_task(manager.broadcast(ws_message))

        clients[phone_number] = client

        # ⬇️ Фоновые задачи
        asyncio.create_task(update_unread_counts())
        asyncio.create_task(client.run_until_disconnected())

        return {"status": "Account added", "account": serialize_mongo_obj(result.inserted_id)}

    except FloodWaitError as e:
        logger.error(f"Flood wait error: {e.seconds}")
        raise HTTPException(status_code=429, detail=f"Too many requests. Please wait {e.seconds} seconds.")
    except PhoneCodeExpiredError:
        logger.error("Phone code expired")
        raise HTTPException(status_code=400, detail="Phone code expired")
    except PhoneCodeInvalidError:
        logger.error("Invalid phone code")
        raise HTTPException(status_code=400, detail="Invalid phone code")
    except Exception as e:
        logger.error(f"Error adding account: {str(e)}")
        logger.error(traceback.format_exc())
        raise HTTPException(status_code=500, detail="Failed to add account")

@telegram_router.websocket("/ws/{client_id}")
async def websocket_endpoint(websocket: WebSocket, client_id: str):
    await manager.connect(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            await manager.send_personal_message(f"You wrote: {data}", websocket)
            await manager.broadcast(f"Client #{client_id} says: {data}")
    except WebSocketDisconnect:
        manager.disconnect(websocket)
        await manager.broadcast(f"Client #{client_id} left the chat")

app.include_router(telegram_router, prefix="/telegram")

@telegram_router.get("/accounts")
async def get_accounts(current_user: str = Depends(get_current_active_user)):
    try:
        # Фильтруем аккаунты по owner_id
        accounts = await db.accounts.find({"owner_id": current_user}).to_list(length=None)
        
        return {"accounts": [serialize_mongo_obj(acc) for acc in accounts]}
    except Exception as e:
        logger.error(f"Error retrieving accounts: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to retrieve accounts")

@telegram_router.delete("/delete_account/{phone_number}")
async def delete_account(phone_number: str):
    try:
        # Получение данных аккаунта перед удалением
        account = await db.accounts.find_one({"phone_number": phone_number})
        if not account:
            raise HTTPException(status_code=404, detail="Account not found")

        user_id = account.get("user_id")
        photo_url = account.get("photo_url")

        # Отключение клиента и удаление из словаря
        client = clients.pop(phone_number, None)
        if client:
            try:
                if client.is_connected():
                    await client.disconnect()
            except Exception as e:
                logger.error(f"Error disconnecting client: {str(e)}")

        # Удаление аккаунта из базы данных
        result = await db.accounts.delete_one({"phone_number": phone_number})

        # Проверка на успешное удаление аккаунта
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Account not found")

        # Путь к файлу сессии
        session_file = f'session_{phone_number}.session'
        if os.path.exists(session_file):
            os.remove(session_file)
            logger.info(f"Session file {session_file} removed")

        # Удаление файла аватарки
        if photo_url:
            avatar_file = os.path.join("static", "profile_photos", f"{user_id}.jpg")
            if os.path.exists(avatar_file):
                os.remove(avatar_file)
                logger.info(f"Avatar file {avatar_file} removed")

        return {"status": "Account deleted"}
    except Exception as e:
        logger.error(f"Error deleting account: {str(e)}")
        logger.error(traceback.format_exc())
        raise HTTPException(status_code=500, detail="Failed to delete account")

async def get_dialog_details(client, dialog):
    chat = dialog.entity
    chat_title = None
    chat_username_or_id = None
    status_ids = []  # Используем список для хранения нескольких статусов
    owner_accid = None

    try:
        if isinstance(chat, User):
            user = await client.get_entity(chat)
            chat_title = f"{user.first_name} {user.last_name}".strip() if user.last_name else user.first_name
            chat_username_or_id = user.username or user.id
        elif isinstance(chat, (PeerChat, PeerChannel, Chat)):
            chat_title = chat.title
            chat_username_or_id = chat.id

        # Извлечение списка status_ids из MongoDB
        status_doc = await db.dialogs.find_one({"chat_id": chat.id})
        if status_doc:
            status_ids = [str(status_id) for status_id in status_doc.get("status_ids", [])]  # Преобразуем ObjectId в строку

        # Получение текущего пользователя (аккаунта)
        current_user = await client.get_me()  # Получаем текущий телеграм-аккаунт
        
        # Поиск аккаунта в базе данных по user_id
        account_doc = await db.accounts.find_one({"user_id": current_user.id})  # Используем id текущего пользователя
        if account_doc:
            owner_accid = str(account_doc.get("_id"))  # Преобразование ObjectId в строку

    except Exception as e:
        logger.error(f"Error retrieving chat details: {str(e)}")

    unread_count = dialog.unread_count

    # Определяем, прочитано ли последнее сообщение
    last_message_read = dialog.message.out and not dialog.unread_count or not dialog.message.out and not dialog.unread_count

    # Определяем, кто отправитель последнего сообщения
    is_sender_me = dialog.message.sender_id == (await client.get_me()).id

    # Проверяем, содержит ли последнее сообщение медиа
    last_message = dialog.message.message or "(Photo)" if dialog.message.media else dialog.message.message

    return {
        "chat_id": chat.id,
        "chat_title": chat_title or 'Private Chat',
        "last_message": last_message,
        "last_message_date": dialog.message.date.isoformat(),
        "chat_username_or_id": chat_username_or_id,
        "unread_count": unread_count,
        "last_message_read": last_message_read,
        "is_sender_me": is_sender_me,
        "status_ids": status_ids,  # Возвращаем список статусов
        "owner_accid": owner_accid or '0' 
    }
@telegram_router.get("/get_dialogs/{phone_number}")
async def get_dialogs(phone_number: str, offset: int = 0, limit: int = 20):
    client = clients.get(phone_number)
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")

    try:
        me = await db.accounts.find_one({"phone_number": phone_number})
        if not me:
            raise HTTPException(status_code=404, detail="Account not found")

        # Получаем все chat_id из архива, игнорируя user_id
        archived_dialogs = await db.archived_dialogs.find(
            {},  # Не фильтруем по user_id
            {"chat_id": 1}
        ).to_list(length=100)  # Ограничиваем количество
        archived_chat_ids = {str(dialog["chat_id"]) for dialog in archived_dialogs}  # Преобразуем chat_id в строки

        # Для отладки - выводим содержимое archived_chat_ids
        logger.debug(f"Archived chat_ids: {archived_chat_ids}")

        dialogs = []
        total_unread_messages = 0
        total_unread_chats = 0

        async def process_dialog(dialog):
            dialog_data = await get_dialog_details(client, dialog)

            # Для отладки - выводим chat_id каждого диалога
            logger.debug(f"Processing dialog with chat_id: {dialog_data['chat_id']}")

            # Преобразуем chat_id диалога в строку, если он числовой
            dialog_chat_id = str(dialog_data["chat_id"])

            # Исключаем диалоги, chat_id которых есть в списке архива
            if dialog_chat_id in archived_chat_ids:
                logger.debug(f"Dialog with chat_id {dialog_chat_id} is archived, skipping.")
                return None

            # Обновляем диалог в базе данных
            await db.dialogs.update_one(
                {"chat_id": dialog_data["chat_id"]}, 
                {"$set": dialog_data}, 
                upsert=True
            )
            return dialog_data

        # Обрабатываем диалоги асинхронно
        dialog_tasks = [process_dialog(dialog) async for dialog in client.iter_dialogs(offset_id=offset, limit=limit)]
        dialogs = [dialog for dialog in await asyncio.gather(*dialog_tasks) if dialog is not None]

        # Подсчитываем статистику
        total_unread_messages = sum(dialog["unread_count"] for dialog in dialogs)
        total_unread_chats = sum(1 for dialog in dialogs if dialog["unread_count"] > 0)

        # Обновляем данные в accounts
        await db.accounts.update_one(
            {"phone_number": phone_number},
            {"$set": {
                "total_unread_count": total_unread_messages,
                "total_unread_chats": total_unread_chats
            }}
        )

        return {
            "dialogs": dialogs,
            "total_unread_messages": total_unread_messages,
            "total_unread_chats": total_unread_chats
        }
    except Exception as e:
        logger.error(f"Error retrieving dialogs: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to retrieve dialogs")

@telegram_router.get("/get_all_dialogs")
async def get_all_dialogs():
    try:
        # Получаем все аккаунты из базы данных
        accounts = await db.accounts.find().to_list(length=100)  # Лимит можно настроить

        all_dialogs = []
        total_unread_messages = 0
        total_unread_chats = 0  # Счётчик непрочитанных чатов

        # Обрабатываем диалоги для каждого аккаунта
        for account in accounts:
            phone_number = account['phone_number']
            client = clients.get(phone_number)
            if not client:
                continue  # Если клиент не найден, пропускаем этот аккаунт

            # Получаем диалоги для текущего аккаунта
            async for dialog in client.iter_dialogs(limit=20):  # Лимит может быть изменен
                dialog_data = await get_dialog_details(client, dialog)

                # Логирование для отслеживания данных диалога
                logger.info(f"Processing dialog for chat_id {dialog_data.get('chat_id')}")

                # Получаем имя аккаунта по owner_accid из базы данных
                owner_accid = dialog_data.get('owner_accid')
                if owner_accid:
                    account_info = await db.accounts.find_one({"_id": owner_accid})
                    if account_info:
                        first_name = account_info.get('first_name', 'Unknown')
                        last_name = account_info.get('last_name', '')
                        full_name = f"{first_name} {last_name}".strip()  # Собираем полное имя
                        dialog_data['account_name'] = full_name if full_name else 'Unknown'  # Имя аккаунта
                    else:
                        dialog_data['account_name'] = 'Unknown'  # Если аккаунт не найден
                        logger.warning(f"Account not found for owner_accid: {owner_accid}")
                else:
                    dialog_data['account_name'] = 'Unknown'  # Если owner_accid нет

                # Подсчитываем непрочитанные сообщения и количество непрочитанных чатов
                unread_count = dialog_data.get("unread_count", 0)
                total_unread_messages += unread_count
                if unread_count > 0:
                    total_unread_chats += 1

                # Добавляем информацию о диалоге в общий список
                all_dialogs.append({
                    "chat_id": dialog_data.get("chat_id"),
                    "chat_title": dialog_data.get("chat_title"),
                    "last_message": dialog_data.get("last_message"),
                    "last_message_date": dialog_data.get("last_message_date"),
                    "chat_username_or_id": dialog_data.get("chat_username_or_id"),
                    "unread_count": unread_count,
                    "last_message_read": dialog_data.get("last_message_read"),
                    "is_sender_me": dialog_data.get("is_sender_me"),
                    "status_id": dialog_data.get("status_id"),
                    "owner_accid": dialog_data.get("owner_accid"),
                    "account_name": dialog_data.get("account_name")
                })

        # Возвращаем итоговые данные
        return {
            "total_unread_messages": total_unread_messages,
            "total_unread_chats": total_unread_chats,
            "all_dialogs": all_dialogs
        }

    except Exception as e:
        logger.error(f"Error retrieving all dialogs: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to retrieve all dialogs")   

@telegram_router.get("/get_unread_dialogs/{phone_number}")
async def get_unread_dialogs(phone_number: str):
    client = clients.get(phone_number)
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")

    try:
        me = await db.accounts.find_one({"phone_number": phone_number})
        if not me:
            raise HTTPException(status_code=404, detail="Account not found")

        dialogs = []
        async for dialog in client.iter_dialogs():
            if dialog.unread_count > 0:
                dialog_data = await get_dialog_details(client, dialog)
                dialogs.append(dialog_data)

        total_unread_count = len(dialogs)  # Подсчитываем количество непрочитанных чатов

        return {
            "dialogs": dialogs,
            "total_unread_count": total_unread_count  # Возвращаем общее количество
        }
    except Exception as e:
        logger.error(f"Error retrieving unread dialogs: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to retrieve unread dialogs")

@telegram_router.get("/get_chat/{phone_number}/{chat_id}")
async def get_chat(phone_number: str, chat_id: int, last_message_id: int = 0):
    client = clients.get(phone_number)  # Получаем клиента по номеру телефона
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")

    try:
        # Проверяем аккаунт в базе
        me = await db.accounts.find_one({"phone_number": phone_number})
        if not me:
            raise HTTPException(status_code=404, detail="Account not found")

        # Список для хранения сообщений
        messages = []

        async def process_message(message):
            try:
                sender = await client.get_entity(message.sender_id)  # Получаем информацию о отправителе
                sender_name = f"{sender.first_name} {sender.last_name}".strip() if isinstance(sender, User) else sender.title
                sender_username_or_id = sender.username or sender.id
                is_sender_me = (await client.get_me()).id == message.sender_id  # Проверяем, это наше сообщение или нет

                # Получаем URL фото, если оно есть
                photo_url = f"http://195.191.24.231:8000"
                photo_file_path = f"static/uploads/{message.id}.jpg"

                # Скачиваем медиа
                await client.download_media(message, photo_file_path)

                # Проверяем, успешно ли скачался файл
                if os.path.exists(photo_file_path):
                    photo_url = f"/static/uploads/{message.id}.jpg"
                    logger.info(f"Photo for message {message.id} saved at {photo_file_path}")
                else:
                    logger.error(f"Photo file for message {message.id} was not found after download")
                    photo_url = None

                return {
                    "message_id": message.id,
                    "message_text": message.text or "(Photo)",  # Если сообщение - фото, то отображаем "(Photo)"
                    "date": message.date.isoformat(),
                    "sender_name": sender_name,
                    "sender_username_or_id": sender_username_or_id,
                    "is_sender_me": is_sender_me,
                    "is_read": message.out,  # Проверяем, прочитано ли сообщение
                    "photo_url": photo_url,  # Добавляем photo_url, если есть медиа
                }
            except Exception as e:
                logger.error(f"Error processing message {message.id}: {str(e)}")
                return None

        # Загружаем сообщения начиная с последнего полученного (или от начала, если last_message_id == 0)
        message_tasks = [process_message(message) async for message in client.iter_messages(chat_id, limit=20, max_id=last_message_id)]
        processed_messages = await asyncio.gather(*message_tasks)  # Собираем все сообщения
        messages = [msg for msg in processed_messages if msg]  # Исключаем None

        # Логируем количество сообщений и ID последнего
        logger.info(f"Retrieved {len(messages)} messages for chat {chat_id}")
        if messages:
            # Сортируем сообщения по ID
            messages = sorted(messages, key=lambda x: x["message_id"])
            last_message_id = messages[-1]["message_id"]  # Самое старое сообщение для следующей загрузки
            logger.info(f"Last message ID: {last_message_id}")

            # Помечаем сообщения как прочитанные
            try:
                peer = await client.get_input_entity(chat_id)
                logger.info(f"Marking messages as read up to message ID: {last_message_id}")

                # Используем send_read_acknowledge
                await client.send_read_acknowledge(peer, max_id=last_message_id)
                logger.info(f"Messages marked as read successfully for chat {chat_id}")

                # Обновляем is_read для всех сообщений
                for message in messages:
                    if message["message_id"] <= last_message_id and not message["is_sender_me"]:
                        message["is_read"] = True
            except Exception as e:
                logger.error(f"Error marking messages as read: {str(e)}")

        # Сохраняем сообщения в базу данных
        await db.chats.update_one(
            {"chat_id": chat_id},
            {"$set": {"messages": messages}},  # Сохраняем список сообщений
            upsert=True  # Если чат не существует, создаем его
        )

        return {"messages": messages, "last_message_id": last_message_id}  # Возвращаем сообщения и ID последнего сообщения

    except Exception as e:
        logger.error(f"Error retrieving chat: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to retrieve chat")

@telegram_router.post("/send_chat_message")
async def send_chat_message(data: SendChatMessage):
    client = clients.get(data.phone_number)
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")

    try:
        # Проверяем наличие аккаунта
        me = await db.accounts.find_one({"phone_number": data.phone_number})
        if not me:
            raise HTTPException(status_code=404, detail="Client not found for this phone number")

        # Отправляем сообщение
        sent_message = await client.send_message(data.chat_id, data.message)

        # Рассылаем уведомление через WebSocket (в фоновом режиме)
        create_task(manager.broadcast(f"New message in chat {data.chat_id} from {data.phone_number}"))

        # Получаем последние сообщения чата (асинхронный сбор данных)
        messages = [message async for message in client.iter_messages(data.chat_id, limit=50)]
        
        # Параллельно получаем информацию о пользователях/отправителях
        entities = await gather(*(client.get_entity(message.sender_id) for message in messages))
        
        # Получаем текущего пользователя для проверки `is_sender_me`
        current_user_id = (await client.get_me()).id

        # Формируем данные сообщений
        chat_messages = []
        for message, sender in zip(messages, entities):
            sender_name = (
                f"{sender.first_name} {sender.last_name}".strip()
                if isinstance(sender, User) else sender.title
            )
            sender_username_or_id = sender.username or sender.id
            chat_messages.append({
                "message_id": message.id,
                "message_text": message.text,
                "date": message.date.isoformat(),
                "sender_name": sender_name,
                "sender_username_or_id": sender_username_or_id,
                "is_sender_me": current_user_id == message.sender_id,
                "is_read": message.out
            })

        # Обновляем сообщения чата в базе данных
        await db.messages.update_one(
            {"chat_id": data.chat_id},
            {"$set": {"messages": chat_messages, "last_updated": datetime.utcnow()}},
            upsert=True
        )

        # Возвращаем успешный ответ
        return {
            "status": "Message sent",
            "message_id": sent_message.id,
            "is_read": sent_message.out
        }

    except Exception as e:
        logger.error(f"Error sending chat message: {str(e)}")
        logger.error(traceback.format_exc())
        raise HTTPException(status_code=500, detail="Failed to send chat message")
        
@telegram_router.post("/send_chat_photo")
async def send_chat_photo(
    phone_number: str = Form(...),  # Получаем телефон через форму
    chat_id: int = Form(...),  # Получаем chat_id через форму
    file: UploadFile = File(...),  # Принимаем файл через форму
):
    # Получаем клиента по номеру телефона
    client = clients.get(phone_number)
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")

    try:
        # Создаем временный файл
        with tempfile.NamedTemporaryFile(delete=False, suffix=f"_{file.filename}") as temp_file:
            temp_file.write(await file.read())
            temp_file_path = temp_file.name

        # Отправляем файл в чат
        sent_message = await client.send_file(chat_id, temp_file_path)

        # Используем message_id для названия файла
        static_file_name = f"{sent_message.id}.jpg"  # Здесь вы можете заменить расширение, если нужно
        static_file_path = f"static/uploads/{static_file_name}"
        os.makedirs(os.path.dirname(static_file_path), exist_ok=True)
        shutil.copy(temp_file_path, static_file_path)

        # Удаляем временный файл
        os.remove(temp_file_path)

        # Получаем данные отправленного сообщения
        sender = await client.get_entity(sent_message.sender_id)
        sender_name = (
            f"{sender.first_name} {sender.last_name}".strip()
            if isinstance(sender, User) else sender.title
        )
        sender_username_or_id = sender.username or sender.id

        # Получаем текущего пользователя для проверки is_sender_me
        current_user_id = (await client.get_me()).id

        # Создаем структуру сообщения
        message_data = {
            "message_id": sent_message.id,
            "message_text": sent_message.text or "(Photo)",
            "date": sent_message.date.isoformat(),
            "sender_name": sender_name,
            "sender_username_or_id": sender_username_or_id,
            "is_sender_me": current_user_id == sent_message.sender_id,
            "is_read": sent_message.out,
            "photo_url": f"/static/uploads/{static_file_name}"  # Используем новое имя
        }

        # Обновляем сообщения чата в базе данных
        await db.messages.update_one(
            {"chat_id": chat_id},
            {
                "$push": {"messages": message_data},
                "$set": {"last_updated": datetime.utcnow()}
            },
            upsert=True
        )

        # Возвращаем успешный ответ
        return JSONResponse(content={
            "status": "Photo sent",
            "message_id": sent_message.id,
            "is_read": sent_message.out
        })

    except Exception as e:
        logger.error(f"Error sending chat photo: {str(e)}")
        logger.error(traceback.format_exc())
        raise HTTPException(status_code=500, detail="Failed to send photo")  

@telegram_router.post("/block_user/{phone_number}/{user_id}/{chat_id}")
async def block_user(phone_number: str, user_id: int, chat_id: int):
    client = clients.get(phone_number)
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")

    try:
        me = await db.accounts.find_one({"phone_number": phone_number})
        if not me:
            raise HTTPException(status_code=404, detail="Account not found")

        # Получаем объект пользователя
        user_to_block = await client.get_entity(user_id)

        # Блокируем пользователя
        await client(BlockRequest(user_to_block))

        # Здесь вы можете также сохранить информацию о блокировке в базе данных, если это необходимо

        return {"status": "User blocked"}
    except Exception as e:
        logger.error(f"Error blocking user: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to block user")

from telethon.tl.functions.contacts import UnblockRequest

@telegram_router.post("/unblock_user/{phone_number}/{user_id}/{chat_id}")
async def unblock_user(phone_number: str, user_id: int, chat_id: int):
    client = clients.get(phone_number)
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")

    try:
        me = await db.accounts.find_one({"phone_number": phone_number})
        if not me:
            raise HTTPException(status_code=404, detail="Account not found")

        # Получаем объект пользователя
        user_to_unblock = await client.get_entity(user_id)

        # Разблокируем пользователя
        await client(UnblockRequest(user_to_unblock))

        # Здесь вы можете также сохранить информацию о разблокировке в базе данных, если это необходимо

        return {"status": "User unblocked"}
    except Exception as e:
        logger.error(f"Error unblocking user: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to unblock user")

@telegram_router.get("/get_blocked_users/{phone_number}")
async def get_blocked_users(phone_number: str):
    client = clients.get(phone_number)
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")

    try:
        me = await db.accounts.find_one({"phone_number": phone_number})
        if not me:
            raise HTTPException(status_code=404, detail="Account not found")

        # Получаем заблокированных пользователей (в данном случае ограничение в 100 пользователей)
        blocked_users = await client(GetBlockedRequest(offset=0, limit=100))

        # Формируем список данных о заблокированных пользователях
        blocked_list = []
        for user in blocked_users.blocked:
            entity = await client.get_entity(user.peer_id.user_id)
            blocked_list.append({
                "user_id": entity.id,
                "username": entity.username,
                "first_name": entity.first_name,
                "last_name": entity.last_name
            })

        return {"blocked_users": blocked_list}
    except Exception as e:
        logger.error(f"Error retrieving blocked users: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to retrieve blocked users")
    

                
@telegram_router.post("/forward_messages")
async def forward_messages(data: ForwardMessagesRequestModel):
    client = clients.get(data.phone_number)
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")

    try:
        me = await db.accounts.find_one({"phone_number": data.phone_number})
        if not me:
            raise HTTPException(status_code=404, detail="Client not found for this phone number")

        await client.forward_messages(data.to_chat_id, data.message_ids, data.from_chat_id)
        await manager.broadcast(f"Messages forwarded from chat {data.from_chat_id} to chat {data.to_chat_id} by {data.phone_number}")

        # Обновляем сообщения чата в базе данных
        chat_messages = []
        async for message in client.iter_messages(data.to_chat_id, limit=50):
            sender = await client.get_entity(message.sender_id)
            sender_name = f"{sender.first_name} {sender.last_name}".strip() if isinstance(sender, User) else sender.title
            sender_username_or_id = sender.username or sender.id
            is_sender_me = (await client.get_me()).id == message.sender_id
            chat_messages.append({
                "message_id": message.id,
                "message_text": message.text,
                "date": message.date.isoformat(),
                "sender_name": sender_name,
                "sender_username_or_id": sender_username_or_id,
                "is_sender_me": is_sender_me,
                "is_read": message.out
            })
        await db.messages.update_one({"chat_id": data.to_chat_id}, {"$set": {"messages": chat_messages}}, upsert=True)

        return {"status": "Messages forwarded"}
    except Exception as e:
        logger.error(f"Error forwarding messages: {str(e)}")
        logger.error(traceback.format_exc())
        raise HTTPException(status_code=500, detail="Failed to forward messages")


@telegram_router.delete("/delete_chat")
async def delete_chat(phone_number: str, user_id: int):
    """Удаляет личный чат (из списка диалогов)."""
    if phone_number not in clients:
        raise HTTPException(status_code=404, detail="Клиент не найден")

    client = clients[phone_number]

    try:
        await client(DeleteHistoryRequest(
            peer=PeerUser(user_id),  # Передаем PeerUser
            max_id=0,  # Удаляем все сообщения
            revoke=True  # Удаляет сообщения у обоих, если есть права
        ))
        return {"status": "success", "message": "Чат удален"}

    except Exception as e:
        logger.error(f"Ошибка при удалении чата: {e}")
        return JSONResponse(status_code=500, content={"status": "error", "message": str(e)})


@telegram_router.post("/add_reaction")
async def add_reaction(request: AddReactionRequest):
    try:
        # Получаем номер телефона, на основе которого нужно найти клиента
        phone_number = request.phone_number
        chat_id = request.chat_id
        message_id = request.message_id
        reaction = request.reaction

        # Вызов функции для добавления реакции на сообщение
        result = await add_reaction_to_message(phone_number, chat_id, message_id, reaction)

        return JSONResponse(content=result, status_code=200)
    
    except HTTPException as e:
        # Если произошла ошибка в обработке реакции, возвращаем ошибку
        logger.error(f"Ошибка при добавлении реакции: {str(e.detail)}")
        raise e
    except Exception as e:
        logger.error(f"Неизвестная ошибка при добавлении реакции: {str(e)}")
        raise HTTPException(status_code=500, detail="Error while adding reaction")     

@telegram_router.get("/emojis")
async def get_emojis():
    emojis = get_all_emojis()
    return {"emojis": emojis}

app.include_router(telegram_router, prefix="/telegram")