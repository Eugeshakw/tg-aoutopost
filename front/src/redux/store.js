import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { modalReducer } from './modal/modal-slice';
import { authReducer } from './Auth/auth-slice';
import { accReducer } from './Account/account-slice';
import { dialogReducer } from './dialogs/dialogs-slice';
import { templateReducer } from './templates/tempaltes-slice';
import { statusReducer } from './statuses/statuses-slice';
import { scheduledReducer } from './scheduled/scheduled-slice';
import {
  persistStore,
  persistReducer,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER
} from 'redux-persist';
import storage from 'redux-persist/lib/storage';


const authPersistConfig = {
  key: 'auth',
  storage,
  whitelist: ['access_token'],
};

export const rootReducer = combineReducers({
  auth: persistReducer(authPersistConfig, authReducer),
  modal: modalReducer,
  accounts: accReducer,
  dialogs: dialogReducer,
  templates: templateReducer,
  statuses: statusReducer,
  scheduled: scheduledReducer,
});

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({ 
      serializableCheck: false,
    }),
});

export const persistor = persistStore(store);