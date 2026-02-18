import { createSlice } from "@reduxjs/toolkit";
import { requestCode, addAccount, getAccounts, deleteAccount } from './account-operations';

const initialState = {
    accounts: [],
    phone_code_hash: null,
    isLoading: false,
    error: null,
    phoneNumber: null, // Можно оставить для хранения номера телефона выбранного аккаунта
    selectedAccountIndex: null,
    unreadChats: {},
};

const accountsSlice = createSlice({
    name: 'accounts',
    initialState,
    reducers: {
        updatePhoneNumber(state, action) {
            const index = state.selectedAccountIndex; // Получаем индекс выбранного аккаунта
            if (index !== null && index < state.accounts.length) {
                state.accounts[index].phone_number = action.payload.phone_number; // Обновляем номер телефона выбранного аккаунта
                // console.log('номер телефона:', state.accounts[index].phone_number);
            }
        },
        updateProxySettings(state, action) {
            state.proxy = { ...state.proxy, ...action.payload };  
        },
        setSelectedAccountIndex(state, action) {
            state.selectedAccountIndex = action.payload; // Устанавливаем индекс выбранного аккаунта
            const selectedAccount = state.accounts[action.payload]; // Получаем выбранный аккаунт
            if (selectedAccount) {
                state.phoneNumber = selectedAccount.phone_number; // Устанавливаем номер телефона выбранного аккаунта
            }
        },
        setAccountLogout: (state) => {
            state.accounts = [];
            state.phone_code_hash = null;
            state.isLoading = false;
            state.error = null;
            state.phoneNumber = null;
            state.selectedAccountIndex = null;
            state.unreadChats = {};
        }
    },
    extraReducers: builder => {
        builder
            .addCase(requestCode.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(requestCode.fulfilled, (state, { payload }) => {
                state.isLoading = false;
                state.phone_code_hash = payload.phone_code_hash;
            })
            .addCase(requestCode.rejected, (state, { payload }) => {
                state.isLoading = false;
                state.error = payload;
            });

        builder
            .addCase(addAccount.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(addAccount.fulfilled, (state, { payload }) => {
                state.isLoading = false;
                state.accounts.push(payload); 
            })
            .addCase(addAccount.rejected, (state, { payload }) => {
                state.isLoading = false;
                state.error = payload;
            });

        builder
            .addCase(getAccounts.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(getAccounts.fulfilled, (state, { payload }) => {
                state.isLoading = false;
                state.accounts = payload;
                // state.unreadChats = payload.accounts.total_unread_chats
                if (payload.length > 0 && state.selectedAccountIndex !== null) {
                    // Устанавливаем номер телефона только если выбранный аккаунт существует
                    state.phoneNumber = payload[state.selectedAccountIndex].phone_number;
                }
                
            })
            .addCase(getAccounts.rejected, (state, { payload }) => {
                state.isLoading = false;
                state.error = payload;
            });

        builder
            .addCase(deleteAccount.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(deleteAccount.fulfilled, (state, { payload }) => {
                state.isLoading = false;
                state.accounts = state.accounts.filter(account => account.phone_number !== payload.phone_number); 
            })
            .addCase(deleteAccount.rejected, (state, { payload }) => {
                state.isLoading = false;
                state.error = payload;
            });
    }
});

export const accReducer = accountsSlice.reducer;
export const { updatePhoneNumber, updateProxySettings, setAccountLogout, setSelectedAccountIndex } = accountsSlice.actions;
