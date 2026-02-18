import { createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import qs from "qs"; // Импортируем пакет qs

export const token = {
    set(access_token) {
        axios.defaults.headers.common.Authorization = `Bearer ${access_token}`;
        localStorage.setItem('access_token', access_token); 
    },
    unset() {
        axios.defaults.headers.common.Authorization = '';
        localStorage.removeItem('access_token'); 
    },
};

export default axios;

export const login = createAsyncThunk(
    'auth/login',
    async ({ username, password }, thunkApi) => {
        try {
            
            const data = qs.stringify({
                grant_type: '',
                username,
                password,
                scope: '',
                client_id: '',
                client_secret: '',
            });

            const response = await axios.post('/auth/token', data, {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
            });

            token.set(response.data.access_token);

            return response.data;
        } catch (err) {
            
            // console.error("Error response:", err.response);
            return thunkApi.rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

export const fetchUsers = createAsyncThunk(
    'users/fetchUsers', 
    async (_, { getState, rejectWithValue }) => {
        try {
            const state = getState();
            const accessToken = state.auth.access_token; 
           
            const response = await axios.get('/auth/users', {
                headers: {
                    'Authorization': `Bearer ${accessToken}`
                }
            });
            
            return response.data; 
        } catch (err) {
            console.error("Error response:", err.response);
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

export const createUser = createAsyncThunk(
    'users/createUser', 
    async (user, { getState, rejectWithValue }) => {
        try {
           
            const state = getState();
            const token = state.auth.access_token;
            const response = await axios.post('/auth/create_user', user, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            
            return response.data; 
        } catch (err) {
            console.error("Error response:", err.response);
            return rejectWithValue(err.response?.data?.message || err.message); 
        }
    }
);

export const deleteUser = createAsyncThunk(
    'users/deleteUser',
    async (username, { getState, rejectWithValue }) => {
        try {
            const state = getState();
            const token = state.auth.access_token;
            const response = await axios.delete(`/auth/users/${username}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });
            return response.data;
        } catch (error) {
            console.error("Error response:", error.response);
            return rejectWithValue(error.response?.data?.message || error.message);
        }
    }
);

export const logoutUser = createAsyncThunk(
    'auth/logoutUser',
    async (_, { getState, rejectWithValue }) => {
        try {
            const state = getState();
            const token = state.auth.access_token; // Получаем токен из состояния

            const response = await axios.post('/auth/logout', {}, {
                headers: {
                    'Authorization': `Bearer ${token}` // Передаем токен
                }
            });

            return response.data; // Возвращаем ответ от сервера
        } catch (err) {
            console.error("Error response:", err.response);
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);



