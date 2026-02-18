import { createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';


const token = localStorage.getItem('access_token');

if (token) {
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
}

export const requestCode = createAsyncThunk(
    'accounts/requestCode',
    async ({ phoneNumber, proxySettings }, { rejectWithValue }) => {
        try {
            const data = {
                request: {
                    phone_number: phoneNumber
                },
                proxy: proxySettings
            };
            const response = await axios.post(`/telegram/request_code`, data);
            return response.data; 
        } catch (error) {
            const errorMessage = error.response?.data?.detail || error.response?.data || error.message || "Ошибка запроса кода";
            return rejectWithValue(errorMessage); 
        }
    }
);


export const addAccount = createAsyncThunk(
    'accounts/addAccount',
    async ({ phoneNumber, code, phoneCodeHash, password, proxySettings }, { rejectWithValue }) => {
        try {
            const data = {
                account: {
                    phone_number: phoneNumber,
                    code: code,
                    phone_code_hash: phoneCodeHash,
                    password: password
                },
                proxy: proxySettings
            };
            const response = await axios.post(`/telegram/add_account`, data);
            return response.data; 
        } catch (error) {
            const errorMessage = error.response?.data?.detail || error.response?.data || error.message || "Ошибка при добавлении аккаунта";
            return rejectWithValue(errorMessage);
        }
    }
);


export const getAccounts = createAsyncThunk(
    'accounts/getAccounts',
    async (_, { rejectWithValue }) => {
        try {
            const token = localStorage.getItem('access_token');
            const response = await axios.get(`/telegram/accounts`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                }
            });
            return response.data.accounts; 
        } catch (error) {
            const errorMessage = error.response?.data?.detail || error.response?.data || error.message || "Ошибка при получении аккаунтов";
            return rejectWithValue(errorMessage);
        }
    }
);


export const deleteAccount = createAsyncThunk(
    'accounts/deleteAccount',
    async (phoneNumber, { rejectWithValue }) => {
        try {
            const response = await axios.delete(`/telegram/delete_account/${phoneNumber}`);
            return response.data; 
        } catch (error) {
            const errorMessage = error.response?.data?.detail || error.response?.data || error.message || "Ошибка при удалении аккаунта";
            return rejectWithValue(errorMessage);
        }
    }
);