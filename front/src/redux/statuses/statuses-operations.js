import { createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const getAuthToken = () => {
    return localStorage.getItem('access_token');
};

// Получить статусы
export const getStatuses = createAsyncThunk('statuses/getStatuses', async (_, thunkAPI) => {
    const token = getAuthToken();
    try {
        const response = await axios.get('/dialogs/get_statuses', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        return response.data;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response.data);
    }
});

// Добавить статус
export const addStatus = createAsyncThunk('statuses/addStatus', async (status, thunkAPI) => {
    const token = getAuthToken();
    try {
        const response = await axios.post('/dialogs/add_status', status, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return response.data;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response.data);
    }
});

// Удалить статус
export const deleteStatus = createAsyncThunk('statuses/deleteStatus', async (statusId, thunkAPI) => {
    const token = getAuthToken();
    try {
        const response = await axios.delete(`/dialogs/delete_status/${statusId}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return response.data;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response.data);
    }
});

// Обновить статус
export const editStatus = createAsyncThunk('statuses/editStatus', async ({ statusId, updatedStatus }, thunkAPI) => {
    const token = getAuthToken();
    try {
        const response = await axios.put(`/dialogs/update_status/${statusId}`, updatedStatus, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return response.data;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response.data);
    }
});

// Назначить статус диалогу
export const assignStatusToDialog = createAsyncThunk('statuses/assignStatusToDialog', async ({ chatId, statusIds }, thunkAPI) => {
    const token = getAuthToken();
    try {
        const response = await axios.put('/dialogs/assign_status_to_dialog', {
            chat_id: chatId,
            status_ids: statusIds  // Заменили status_id на status_ids
        }, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return response.data;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response.data);
    }
});

export const removeStatusFromDialog = createAsyncThunk(
    'statuses/removeStatusFromDialog',
    async ({ chatId, statusIds }, thunkAPI) => {
      const token = getAuthToken();
      try {
        const response = await axios.put('/dialogs/remove_status_from_dialog', {
          chat_id: chatId,
          status_ids: statusIds,  // Передаем только статус IDs для удаления
        }, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        return response.data;
      } catch (error) {
        return thunkAPI.rejectWithValue(error.response.data);
      }
});

// назначить массово статусы диалогам


export const assignStatusesToDialog = createAsyncThunk(
    "statuses/assignStatusToDialog",
    async ({ chatIds, statusIds }, { rejectWithValue }) => {
      try {
        // Отправляем один запрос для нескольких chatIds
        const response = await axios.put("/dialogs/assign_statuses_to_dialogs", {
          updates: chatIds.map(chatId => ({
            chat_id: chatId, 
            status_ids: statusIds
          })),
        });
        return response.data; // Возвращаем успешный ответ
      } catch (error) {
        return rejectWithValue(error.response?.data || "Ошибка при добавлении статусов");
      }
    }
  );


  export const removeStatusesFromDialog = createAsyncThunk(
    "statuses/removeStatusFromDialog",
    async ({ chat_ids, status_ids }, { rejectWithValue }) => {
      try {
        const response = await axios.put("/dialogs/remove_statuses_from_dialogs", {
          updates: chat_ids.map((chat_id) => ({
            chat_id,
            status_ids,
          })),
        });
        return response.data;
      } catch (error) {
        return rejectWithValue(error.response.data);
      }
    }
  )

// Получить диалог по ID
export const getDialogById = createAsyncThunk('dialogs/getDialogById', async (chatId, thunkAPI) => {
    const token = getAuthToken();
    try {
        const response = await axios.get(`/dialogs/get_dialog/${chatId}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        // console.log(response.data);
        
        return response.data;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response.data);
    }
});

// Получить диалоги по статусу
export const getDialogsByStatus = createAsyncThunk('dialogs/getDialogsByStatus', async (statusId, thunkAPI) => {
    const token = getAuthToken();
    try {
        const response = await axios.get(`/dialogs/get_dialogs_by_status/${statusId}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        // console.log(response.data);
        return response.data;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response.data);
    }
});