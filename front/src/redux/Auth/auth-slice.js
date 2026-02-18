import { createSlice } from "@reduxjs/toolkit";
import { fetchUsers, login, createUser, logoutUser } from "./auth-operation";

const initialState = {
    user: {
        username: null,
        password: null,
    },
    users: [],
    newUser: {
        username: null,
        password: null,
        disabled: null,
    },
    access_token: null,
    avatarURL: null,
    isLoggedIn: false,
    isLoading: false,
    isRefreshing: false,
    error: null,
};

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        saveSignUpForm: (state, action) => {
            state.user = {
                ...state.user,
                name: action.payload.name,
                password: action.payload.password,
            };
        },
        setAccessToken: (state, action) => {
            state.access_token = action.payload;
            state.isLoggedIn = true; // Устанавливаем состояние авторизации
        },
        userLogout: (state) => {
            state.access_token = null;
            state.user = { username: null };
            state.isLoggedIn = false;
            state.isInitial = false; // Предполагая, что это состояние не используется, удалите, если не нужно
            state.error = null;
        },
        createNewUser: (state, action) => {
            state.newUser = {
                username: action.payload.username,
                password: action.payload.password,
            };
        },
        updateNewUserField: (state, action) => {
            const { field, value } = action.payload;
            state.newUser[field] = value;
        },
        resetNewUserForm: (state) => {
            state.newUser = {
                username: null,
                password: null,
                disabled: null,
            };
        },
    },
    extraReducers: builder => {
        builder
            .addCase(login.pending, state => {
                state.isLoading = true;
                state.error = null;
                state.isLoggedIn = false;
            })
            .addCase(login.fulfilled, (state, { payload }) => {
                state.user = {
                    username: payload.username,
                };
                state.access_token = payload.access_token;
                state.isLoading = false;
                state.isLoggedIn = true;
                state.error = null;
                state.isRefreshing = true;
            })
            .addCase(login.rejected, (state, { error }) => {
                state.isLoading = false;
                state.error = error;
            })
            .addCase(fetchUsers.fulfilled, (state, action) => {
                state.isLoading = false;
                state.users = action.payload;
                state.error = null;
                state.isRefreshing = true;
            })
            .addCase(createUser.fulfilled, (state, action) => {
                state.users.push(action.payload);
                state.error = null;
            })
            .addCase(logoutUser.fulfilled, (state) => {
                state.access_token = null; // Сбрасываем токен
                state.user = { username: null }; // Сбрасываем пользователя
                state.isLoggedIn = false; // Устанавливаем статус выхода
                state.error = null; // Сбрасываем ошибки
            });
    }
});

export const authReducer = authSlice.reducer;

export const { saveSignUpForm, userLogout, setAccessToken, createNewUser, updateNewUserField, resetNewUserForm } = authSlice.actions;