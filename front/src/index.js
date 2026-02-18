import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import axios from "axios";
import { API_BASE_URL } from "./config";
import App from "./App.jsx";
import { GlobalStyle } from "./globalStyles/globalStyles.styled.js";
import { store, persistor } from "./redux/store";
import { PersistGate } from "redux-persist/integration/react";
import { Provider } from "react-redux";
import { ThemeProvider } from "styled-components";
// import './index.css'
import { theme } from "./globalStyles/theme";

if (API_BASE_URL) {
  axios.defaults.baseURL = API_BASE_URL;
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <BrowserRouter basename="/">
          <ThemeProvider theme={theme}>
            <GlobalStyle />
            <App />
          </ThemeProvider>
        </BrowserRouter>
      </PersistGate>
    </Provider>
  </React.StrictMode>
);


// @telegram_router.get("/get_chat/{phone_number}/{chat_id}")
// async def get_chat(phone_number: str, chat_id: int, last_message_id: int = 0):
//     client = clients.get(phone_number)  # Получаем клиента по номеру телефона
//     if not client:
//         raise HTTPException(status_code=404, detail="Client not found")

//     try:
//         # Проверяем аккаунт в базе
//         me = await db.accounts.find_one({"phone_number": phone_number})
//         if not me:
//             raise HTTPException(status_code=404, detail="Account not found")

//         # Список для хранения сообщений
//         messages = []

//         async def process_message(message):
//             try:
//                 sender = await client.get_entity(message.sender_id)  # Получаем информацию о отправителе
//                 sender_name = f"{sender.first_name} {sender.last_name}".strip() if isinstance(sender, User) else sender.title
//                 sender_username_or_id = sender.username or sender.id
//                 is_sender_me = (await client.get_me()).id == message.sender_id  # Проверяем, это наше сообщение или нет

//                 # Получаем URL фото, если оно есть
//                 photo_url = f"http://195.191.24.231:8000"
//                 photo_file_path = f"static/uploads/{message.id}.jpg"

//                 # Скачиваем медиа
//                 await client.download_media(message, photo_file_path)

//                 # Проверяем, успешно ли скачался файл
//                 if os.path.exists(photo_file_path):
//                     photo_url = f"/static/uploads/{message.id}.jpg"
//                     logger.info(f"Photo for message {message.id} saved at {photo_file_path}")
//                 else:
//                     logger.error(f"Photo file for message {message.id} was not found after download")
//                     photo_url = None

//                 return {
//                     "message_id": message.id,
//                     "message_text": message.text or "(Photo)",  # Если сообщение - фото, то отображаем "(Photo)"
//                     "date": message.date.isoformat(),
//                     "sender_name": sender_name,
//                     "sender_username_or_id": sender_username_or_id,
//                     "is_sender_me": is_sender_me,
//                     "is_read": message.out,  # Проверяем, прочитано ли сообщение
//                     "photo_url": photo_url,  # Добавляем photo_url, если есть медиа
//                 }
//             except Exception as e:
//                 logger.error(f"Error processing message {message.id}: {str(e)}")
//                 return None

//         # Загружаем сообщения начиная с последнего полученного (или от начала, если last_message_id == 0)
//         message_tasks = [process_message(message) async for message in client.iter_messages(chat_id, limit=50, min_id=last_message_id)]
//         processed_messages = await asyncio.gather(*message_tasks)  # Собираем все сообщения
//         messages = [msg for msg in processed_messages if msg]  # Исключаем None

//         # Логируем количество сообщений и ID последнего
//         logger.info(f"Retrieved {len(messages)} messages for chat {chat_id}")
//         if messages:
//             # Сортируем сообщения по ID
//             messages = sorted(messages, key=lambda x: x["message_id"])
//             last_message_id = messages[-1]["message_id"]
//             logger.info(f"Last message ID: {last_message_id}")

//             # Помечаем сообщения как прочитанные
//             try:
//                 peer = await client.get_input_entity(chat_id)
//                 logger.info(f"Marking messages as read up to message ID: {last_message_id}")

//                 # Используем send_read_acknowledge
//                 await client.send_read_acknowledge(peer, max_id=last_message_id)
//                 logger.info(f"Messages marked as read successfully for chat {chat_id}")

//                 # Обновляем is_read для всех сообщений
//                 for message in messages:
//                     if message["message_id"] <= last_message_id and not message["is_sender_me"]:
//                         message["is_read"] = True
//             except Exception as e:
//                 logger.error(f"Error marking messages as read: {str(e)}")

//         # Сохраняем сообщения в базу данных
//         await db.chats.update_one(
//             {"chat_id": chat_id},
//             {"$set": {"messages": messages}},  # Сохраняем список сообщений
//             upsert=True  # Если чат не существует, создаем его
//         )

//         return {"messages": messages}  # Возвращаем сообщения в ответе

//     except Exception as e:
//         logger.error(f"Error retrieving chat: {str(e)}")
//         raise HTTPException(status_code=500, detail="Failed to retrieve chat")
