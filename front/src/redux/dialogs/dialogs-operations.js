import { createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

// Получение диалогов
export const getDialogs = createAsyncThunk(
  'telegram/getDialogs',
  async ({ phoneNumber, offset = 0, limit = 100 }, { rejectWithValue }) => {
    try {
      const response = await axios.get(`/telegram/get_dialogs/${phoneNumber}`, {
        params: { offset, limit }
      });
      
      return response.data;
    } catch (error) {
      console.error("Error fetching dialogs", error);
      return rejectWithValue(error.response ? error.response.data : error.message);
    }
  }
);

// Получение непрочитанных диалогов
export const getUnreadDialogs = createAsyncThunk(
  'telegram/getUnreadDialogs',
  async (phoneNumber, { rejectWithValue }) => {
    try {
      const response = await axios.get(`/telegram/get_unread_dialogs/${phoneNumber}`);
      return response.data;
    } catch (error) {
      console.error("Error fetching unread dialogs", error);
      return rejectWithValue(error.response ? error.response.data : error.message);
    }
  }
);

// Получение сообщений чата
export const getChatMessages = createAsyncThunk(
  'telegram/getChatMessages',
  async ({ phoneNumber, chatId, lastMessageId = 0 }, { rejectWithValue }) => {
    try {
      // Формируем URL с динамическими параметрами
      const url = `/telegram/get_chat/${phoneNumber}/${chatId}`;
      
      // Отправляем запрос с параметром для подгрузки старых сообщений
      const response = await axios.get(url, {
        params: {
          last_message_id: lastMessageId, // Параметр для подгрузки сообщений
        },
      });
      
      return response.data; // Возвращаем данные из ответа
    } catch (error) {
      // Обработка ошибки с дополнительной информацией
      console.error("Error fetching chat messages:", error);

      // Возвращаем ошибку с более подробной информацией
      return rejectWithValue(
        error.response ? error.response.data : error.message
      );
    }
  }
)

// Отправка сообщения в чат
export const sendChatMessage = createAsyncThunk(
  'telegram/sendChatMessage',
  async ({ phoneNumber, chatId, message }, { rejectWithValue }) => {
    try {
      const response = await axios.post('/telegram/send_chat_message', {
        phone_number: String(phoneNumber), // Убедитесь, что номер телефона передается как строка
        chat_id: chatId,                   // ID чата может быть строкой или числом
        message: message                   // Сообщение
      });

      return response.data;
    } catch (error) {
      console.error("Ошибка при отправке сообщения", error);
      // Возвращаем ошибку в action, чтобы обработать её в slice
      return rejectWithValue(error.response ? error.response.data : error.message);
    }
  }
);

// Пересылка сообщений
export const forwardChatMessages = createAsyncThunk(
  'telegram/forwardChatMessages',
  async ({ phoneNumber, fromChatId, toChatId, messageIds }, { rejectWithValue }) => {
    try {
      const response = await axios.post(`/telegram/forward_messages`, {
        phone_number: phoneNumber,
        from_chat_id: fromChatId,
        to_chat_id: toChatId,
        message_ids: messageIds,
      });
      return response.data;
    } catch (error) {
      console.error("Error forwarding chat messages", error);
      return rejectWithValue(error.response ? error.response.data : error.message);
    }
  }
);

// Блокировка пользователя
export const blockUser = createAsyncThunk(
  'users/blockUser',
  async ({ phone_number, user_id, chat_id }, { rejectWithValue }) => {
    try {
      const response = await axios.post(`/telegram/block_user/${phone_number}/${user_id}/${chat_id}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response ? error.response.data : error.message);
    }
  }
);

// Разблокировка пользователя
export const unblockUser = createAsyncThunk(
  'users/unblockUser',
  async ({ phone_number, user_id, chat_id }, { rejectWithValue }) => {
    try {
      const response = await axios.post(`/telegram/unblock_user/${phone_number}/${user_id}/${chat_id}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response ? error.response.data : error.message);
    }
  }
);

export const fetchBlockedUsers = createAsyncThunk(
  'blockedUsers/fetchBlockedUsers',
  async ({ phoneNumber }, { rejectWithValue }) => {
    try {
      const response = await axios.get(`/telegram/get_blocked_users/${phoneNumber}`); // Изменено на правильный путь
      return response.data.blocked_users; // Возвращаем массив заблокированных пользователей
    } catch (error) {
      console.error("Ошибка при получении заблокированных пользователей", error);
      return rejectWithValue(error.response ? error.response.data : error.message);
    }
  }
);

export const getAllDialogs = createAsyncThunk(
  'dialogs/getAllDialogs',
  async (_, { rejectWithValue }) => {
    try {
      // Запрашиваем все диалоги с сервера
      const response = await axios.get('/telegram/get_all_dialogs');
      
      // Возвращаем все диалоги и статистику
      return {
        allDialogs: response.data.all_dialogs,
        totalUnreadMessages: response.data.total_unread_messages,
        totalUnreadChats: response.data.total_unread_chats,
      };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const trashDialog = createAsyncThunk(
  "dialogs/trashDialog",
  async ({ phoneNumber, userId }, { rejectWithValue }) => {
    try {
      const response = await axios.delete(
        `/telegram/delete_chat`,
        {
          params: { phone_number: phoneNumber, user_id: userId },
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "Ошибка при удалении");
    }
  }
);

// Операция для архивирования диалога
export const archiveDialog = createAsyncThunk(
  'dialogs/archiveDialog',
  async ({ chatId }, { rejectWithValue }) => {
    try {
      const response = await axios.post(`/dialogs/archive_dialog/${chatId}`); // URL с параметром chatId
      return response.data; // Вернуть ответ от сервера
    } catch (error) {
      return rejectWithValue(error.response.data); // Вернуть ошибку, если что-то пошло не так
    }
  }
)


// отправка фото
export const sendPhoto = createAsyncThunk(
  'chat/sendPhoto',
  async ({ phone_number, chat_id, photo }, { rejectWithValue }) => {
    try {
      const formData = new FormData();
      formData.append('phone_number', phone_number);
      formData.append('chat_id', chat_id);
      formData.append('file', photo);  // Здесь передаем сам файл

      // Отправляем запрос на сервер с использованием axios
      const response = await axios.post('/telegram/send_chat_photo', formData, {
        headers: {
          'Accept': 'application/json',  // Убедитесь, что сервер ожидает JSON
        },
      });

      return response.data;  // Возвращаем ответ сервера
    } catch (error) {
      // Обработка ошибок, чтобы вернуть их в случае неудачи
      return rejectWithValue(error.response?.data || error.message);
    }
  }
)
