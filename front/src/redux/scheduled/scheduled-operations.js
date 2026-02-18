import { createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const getAuthToken = () => {
    return localStorage.getItem('access_token');
};

const extractError = (error) => {
    return error.response?.data?.detail || error.response?.data || error.message || "Unknown error";
};

// Получить все запланированные рассылки
export const getScheduledJobs = createAsyncThunk('scheduled/getScheduledJobs', async (_, thunkAPI) => {
    const token = getAuthToken();
    
    try {
        const response = await axios.get('/scheduled/jobs', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return response.data;
    } catch (error) {
        return thunkAPI.rejectWithValue(extractError(error));
    }
});

// Создать новую рассылку
export const createScheduledJob = createAsyncThunk('scheduled/createScheduledJob', async (jobData, thunkAPI) => {
    const token = getAuthToken();
    try {
        const response = await axios.post('/scheduled/create', jobData, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return response.data;
    } catch (error) {
        return thunkAPI.rejectWithValue(extractError(error));
    }
});

// Обновить рассылку
export const updateScheduledJob = createAsyncThunk('scheduled/updateScheduledJob', async ({ jobId, jobData }, thunkAPI) => {
    const token = getAuthToken();
    try {
        const response = await axios.put(`/scheduled/${jobId}`, jobData, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return response.data;
    } catch (error) {
        return thunkAPI.rejectWithValue(extractError(error));
    }
});

// Удалить рассылку
export const deleteScheduledJob = createAsyncThunk('scheduled/deleteScheduledJob', async (jobId, thunkAPI) => {
    const token = getAuthToken();
    try {
        const response = await axios.delete(`/scheduled/${jobId}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return { id: jobId };
    } catch (error) {
        return thunkAPI.rejectWithValue(extractError(error));
    }
});

// Включить/выключить рассылку
export const toggleScheduledJob = createAsyncThunk('scheduled/toggleScheduledJob', async (jobId, thunkAPI) => {
    const token = getAuthToken();
    try {
        const response = await axios.post(`/scheduled/${jobId}/toggle`, {}, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return response.data;
    } catch (error) {
        return thunkAPI.rejectWithValue(extractError(error));
    }
});

// Получить логи отправленных сообщений
export const getMessageLogs = createAsyncThunk('scheduled/getMessageLogs', async (_, thunkAPI) => {
    const token = getAuthToken();
    
    try {
        const response = await axios.get('/scheduled/logs', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return response.data;
    } catch (error) {
        return thunkAPI.rejectWithValue(extractError(error));
    }
});

// Получить список клиентов
export const getCustomers = createAsyncThunk('scheduled/getCustomers', async (_, thunkAPI) => {
    const token = getAuthToken();
    
    try {
        const response = await axios.get('/scheduled/customers', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return response.data;
    } catch (error) {
        return thunkAPI.rejectWithValue(extractError(error));
    }
});

// Добавить клиента
export const addCustomer = createAsyncThunk('scheduled/addCustomer', async (customerData, thunkAPI) => {
    const token = localStorage.getItem('access_token');
    try {
        const response = await axios.post('/scheduled/customers', customerData, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return response.data;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.detail || error.message || 'Ошибка добавления клиента');
    }
});
