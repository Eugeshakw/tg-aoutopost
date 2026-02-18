import { createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';


const getAuthToken = () => {
    return localStorage.getItem('access_token');
};

export const getTemplates = createAsyncThunk('templates/getTemplates', async (_, thunkAPI) => {
    const token = getAuthToken();
    
    try {
        const response = await axios.get('/templates/get_templates', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        // console.log(response.data);
        return response.data;
    } catch (error) {
        const errorMessage = error.response?.data?.detail || error.response?.data || error.message || "Ошибка загрузки шаблонов";
        return thunkAPI.rejectWithValue(errorMessage);
    }
});

export const addTemplate = createAsyncThunk('templates/addTemplate', async (template, thunkAPI) => {
    const token = getAuthToken();
    try {
        const response = await axios.post('/templates/add_template', template, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return response.data;
    } catch (error) {
        const errorMessage = error.response?.data?.detail || error.response?.data || error.message || "Ошибка добавления шаблона";
        return thunkAPI.rejectWithValue(errorMessage);
    }
});

export const deleteTemplate = createAsyncThunk('templates/deleteTemplate', async (templateId, thunkAPI) => {
    const token = getAuthToken();
    try {
        const response = await axios.delete(`/templates/delete_template/${templateId}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return response.data;
    } catch (error) {
        const errorMessage = error.response?.data?.detail || error.response?.data || error.message || "Ошибка удаления шаблона";
        return thunkAPI.rejectWithValue(errorMessage);
    }
});

export const editTemplate = createAsyncThunk('templates/editTemplate', async ({ templateId, updatedTemplate }, thunkAPI) => {
    const token = getAuthToken();
    try {
        const response = await axios.put(`/templates/edit_template/${templateId}`, updatedTemplate, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return response.data;
    } catch (error) {
        const errorMessage = error.response?.data?.detail || error.response?.data || error.message || "Ошибка редактирования шаблона";
        return thunkAPI.rejectWithValue(errorMessage);
    }
});