import { createSlice } from '@reduxjs/toolkit';
import { getDialogs, getUnreadDialogs, getChatMessages, sendPhoto, getAllDialogs, sendChatMessage, forwardChatMessages, fetchBlockedUsers, blockUser, unblockUser  } from './dialogs-operations';

const initialState = {
  dialogs: [],               // Список всех диалогов
  unreadDialogs: [],          // Список непрочитанных диалогов
  chatMessages: [],           // Сообщения текущего чата
  phoneNumber: null,          // Телефонный номер для работы с аккаунтом
  loading: false,             // Состояние загрузки
  activeChat: null,           // Текущий активный чат
  isChatOpenState: false,     // Открыт ли чат
  error: null,
  unreadToggle: false,
  totalUnreadCount: 0,                // Ошибка, если возникла
  blockedUsers: [],
  selectedBlockChats: [],
  selectCheckBoxUser: false,
  unreadChats: {},
  selectedUserStatuses: [],
  selectedChatsId: [],
  lastMessageId: null,
  ScrollToChat: false,

};

const dialogsSlice = createSlice({
  name: 'dialogs',
  initialState,
  reducers: {

    // updateLastMessage(state, action) {
    //   const { chat_id, last_message, unread_count } = action.payload;
    //   console.log('Тип state.dialogs:', Array.isArray(state.dialogs), state.dialogs);
    //   const existingDialog = state.dialogs.find(dialog => dialog.chat_id === chat_id);
    // },
    handleScrollToChat: (state) => {
      state.ScrollToChat = true
    },
    resetScrollToChat: (state) => {
      state.ScrollToChat = false;
    },  
    clearChatMessages: (state) => {
      state.chatMessages = [];
      state.lastMessageId = null;
    },
    setActiveChat: (state, action) => {
      state.isChatOpenState = true;
      state.activeChat = action.payload;
    },
    setCloseChat: (state) => {
      state.isChatOpenState = false;
      state.activeChat = null; // Сбрасываем активный чат при закрытии
    },
    addMessage: (state, action) => {
      // Добавляем новое сообщение в чат
      const existingMessage = state.chatMessages.find(msg => msg.message_id === action.payload.message_id);
      if (!existingMessage) {
        state.chatMessages.push(action.payload);
      }
      console.log("Добавлено сообщение:", action.payload);
      console.log("Текущие сообщения чата:", state.chatMessages);
    },
    setLogoutUser: (state) => {
      // При выходе из системы сбрасываем сообщения
      state.chatMessages = [];
      state.activeChat = null;
      state.isChatOpenState = false;
      state.dialogs = [];
      state.unreadDialogs = [];
      state.phoneNumber = null;
      

    },
    updateUnreadCount: (state, action) => {
      const { chat_id, unread_count } = action.payload;
  
      // Обновляем unread_count в dialogs.dialogs
      const dialogIndex = state.dialogs.dialogs.findIndex(dialog => dialog.chat_id === chat_id);
      if (dialogIndex !== -1) {
          state.dialogs.dialogs[dialogIndex].unread_count = unread_count;
      }
  
      // Если количество непрочитанных сообщений 0, уменьшаем общий счетчик
      if (unread_count === 0) {
          state.dialogs.total_unread_chats -= 1;
      }
  
      // Если количество непрочитанных сообщений больше 0, увеличиваем общий счетчик
      if (unread_count > 0 && !state.dialogs.dialogs[dialogIndex].unread_count) {
          state.dialogs.total_unread_chats += 1;
      }
    },
    updateUnreadDialogs: (state, action) => {
      const { chat_id, message_id, message_text, date, sender_name, isSentMessage } = action.payload;
    
      // Функция для добавления или обновления диалога
      const updateUnreadDialogList = (dialogList) => {
        if (Array.isArray(dialogList)) {
          const existingDialogIndex = dialogList.findIndex(dialog => dialog.chat_id === chat_id);
          
          // Если чат уже существует
          if (existingDialogIndex !== -1) {
            const existingMessage = dialogList[existingDialogIndex].messages?.find(msg => msg.message_id === message_id);
    
            if (!existingMessage) {
              // Обновляем последние данные о сообщении
              dialogList[existingDialogIndex].last_message = message_text;
              dialogList[existingDialogIndex].last_message_date = date;
    
              // Увеличиваем unread_count, если сообщение не отправлено текущим пользователем
              if (!isSentMessage) {
                const currentCount = dialogList[existingDialogIndex].unread_count || 0;
                dialogList[existingDialogIndex].unread_count = currentCount + 1;
              }
    
              // Добавляем новое сообщение в массив сообщений
              dialogList[existingDialogIndex].messages = [
                { message_id, message_text, date, sender_name },
                ...(dialogList[existingDialogIndex].messages || []),
              ];
            }
          } 
          // Если чат не найден и сообщение не отправлено текущим пользователем, добавляем новый чат
          else if (!isSentMessage) {
            dialogList.push({
              chat_id,
              last_message: message_text,
              last_message_date: date,
              sender_name,
              message_id,
              unread_count: 1, // Начинаем с 1 непрочитанного сообщения
              messages: [{ message_id, message_text, date, sender_name }],
            });
          }
    
          // Сортируем чаты по дате последнего сообщения
          dialogList.sort((a, b) => new Date(b.last_message_date) - new Date(a.last_message_date));
        } else {
          // console.error('dialogList не является массивом:', dialogList);
        }
      };
    
      // Обновляем unreadDialogs в state
      updateUnreadDialogList(state.unreadDialogs);
    },
    updateDialogs: (state, action) => {
      const { chat_id, message_id, message_text, date, sender_name, isSentMessage, isUnread = true, photo_url } = action.payload;
    
      // Ищем существующий диалог в общих диалогах
      const existingDialogIndex = state.dialogs.dialogs.findIndex(dialog => dialog.chat_id === chat_id);
    
      if (existingDialogIndex !== -1) {
        // Если диалог найден, обновляем его
        const existingMessage = state.dialogs.dialogs[existingDialogIndex].messages?.find(msg => msg.message_id === message_id);
    
        if (!existingMessage) {
          state.dialogs.dialogs[existingDialogIndex].last_message = message_text;
          state.dialogs.dialogs[existingDialogIndex].last_message_date = date;
    
          // Если пришло фото, добавляем его
          if (photo_url) {
            state.dialogs.dialogs[existingDialogIndex].last_message_photo = photo_url;
          }
    
          // Увеличиваем счетчик непрочитанных сообщений, если это не ваше сообщение
          if (!isSentMessage && isUnread) {
            const currentCount = state.dialogs.dialogs[existingDialogIndex].unread_count || 0;
            state.dialogs.dialogs[existingDialogIndex].unread_count = currentCount + 1;
          }
    
          state.dialogs.dialogs[existingDialogIndex].messages = [
            { message_id, message_text, date, sender_name, photo_url },
            ...(state.dialogs.dialogs[existingDialogIndex].messages || [])
          ];
        }
      } else {
        state.dialogs.dialogs.push({
          chat_id,
          last_message: message_text,
          last_message_date: date,
          sender_name,
          message_id,
          unread_count: !isSentMessage && isUnread ? 1 : 0,
          messages: [{ message_id, message_text, date, sender_name, photo_url }] // Добавляем photo_url в новое сообщение
        });
      }
    
      state.dialogs.dialogs.sort((a, b) => new Date(b.last_message_date) - new Date(a.last_message_date));
    
      // Обновление для непрочитанных диалогов
      if (isUnread) {
        const existingUnreadDialogIndex = state.unreadDialogs.findIndex(dialog => dialog.chat_id === chat_id);
    
        if (existingUnreadDialogIndex !== -1) {
          const existingUnreadMessage = state.unreadDialogs[existingUnreadDialogIndex].messages?.find(msg => msg.message_id === message_id);
    
          if (!existingUnreadMessage) {
            state.unreadDialogs[existingUnreadDialogIndex].last_message = message_text;
            state.unreadDialogs[existingUnreadDialogIndex].last_message_date = date;
            if (photo_url) {
              state.unreadDialogs[existingUnreadDialogIndex].last_message_photo = photo_url;
            }
            state.unreadDialogs[existingUnreadDialogIndex].messages = [
              { message_id, message_text, date, sender_name, photo_url },
              ...(state.unreadDialogs[existingUnreadDialogIndex].messages || [])
            ];
          }
        } else {
          state.unreadDialogs.push({
            chat_id,
            last_message: message_text,
            last_message_date: date,
            sender_name,
            message_id,
            unread_count: 1,
            messages: [{ message_id, message_text, date, sender_name, photo_url }] // Добавляем photo_url в сообщение
          });
        }
    
        state.unreadDialogs.sort((a, b) => new Date(b.last_message_date) - new Date(a.last_message_date));
      }
    
      // Обновляем total_unread_chats, который хранит количество диалогов с непрочитанными сообщениями
      state.dialogs.total_unread_chats = state.dialogs.dialogs.reduce((count, dialog) => {
        return count + (dialog.unread_count > 0 ? 1 : 0);
      }, 0);
    },
    
    incrementUnreadCount(state, action) {
      const { phoneNumber, unreadChatsCount, unreadMessagesCount } = action.payload;

      // Логируем текущее состояние и номер телефона
      console.log("Before update:", state.unreadChats);

      // Если для данного номера телефона уже есть данные о непрочитанных чатах
      if (state.unreadChats[phoneNumber]) {
        const previousState = { ...state.unreadChats[phoneNumber] }; // Создаем копию предыдущего состояния для логирования

        // Обновляем количество чатов и сообщений для этого аккаунта
        state.unreadChats = {
          ...state.unreadChats,
          [phoneNumber]: {
            chats: unreadChatsCount,
            messages: unreadMessagesCount
          }
        };

        // Логируем изменения для конкретного номера телефона
        console.log(`Updated for ${phoneNumber}:`, {
          previous: previousState,
          updated: state.unreadChats[phoneNumber]
        });
      } else {
        // Если данных для данного номера телефона нет, добавляем новые
        state.unreadChats = {
          ...state.unreadChats,
          [phoneNumber]: {
            chats: unreadChatsCount,
            messages: unreadMessagesCount
          }
        };

        // Логируем добавление нового номера телефона
        console.log(`Added new entry for ${phoneNumber}:`, state.unreadChats[phoneNumber]);
      }

      // Логируем финальное состояние
      console.log("After update:", state.unreadChats);
    },
    // updateGetAllDialogs: (state, action) => {
    //   state.dialogs = action.payload
    //   console.log(state.dialogs = action.payload);
      
    // },
    getUnreadDialogsToggle(state) {
      state.unreadToggle = true;
    },
    resetUnreadToggle(state) {
      state.unreadToggle = false; 
    },
    updateMessageReadStatus: (state, action) => {
      const { messageId } = action.payload;
      const message = state.chatMessages.find(msg => msg.message_id === messageId);
      if (message) {
        message.is_read = true;
      }
    },
    addChat: (state, action) => {
      state.selectedBlockChats.push(action.payload);
    },
    removeChat: (state, action) => {
      state.selectedBlockChats = state.selectedBlockChats.filter(chatId => chatId !== action.payload);
    },
    clearChats: (state) => {
      state.selectedBlockChats = [];
    },
    clearDialogs: (state) => {
      state.dialogs = [];
    },
    isSelectedCheckbox: (state, action) => {
      state.selectCheckBoxUser = true;
    },
    isCloseSelectedCheckbox: (state, action) => {
      state.selectCheckBoxUser = false;
      state.selectedBlockChats = []
    },
    isSelectedCheckBoxStatuses: (state, action) => {
      
    },
    updateGetAllDialogs: (state, action) => {
      const allDialogs = action.payload;

      // Обновляем список всех диалогов и агрегируем данные о непрочитанных сообщениях
      state.chatMessages = allDialogs.map((accountData) => {
        const { account, account_name, dialogs, total_unread_chats, total_unread_messages } = accountData;

        // Обновляем информацию о каждом аккаунте
        state.unreadChats[account] = total_unread_chats;

        // Аггрегируем общее количество непрочитанных сообщений и чатов
        state.totalUnreadMessages += total_unread_messages;
        state.totalUnreadChats += total_unread_chats;

        return {
          account,
          account_name,
          dialogs,
        };
      });
    },
    selectChatId: (state, action) => {
      const chatId = action.payload;

      if (state.selectedChatsId.includes(chatId)) {
        // Удаляем chatId, если он уже выбран
        state.selectedChatsId = state.selectedChatsId.filter(id => id !== chatId);
      } else {
        // Добавляем chatId в список
        state.selectedChatsId.push(chatId);
      }
    },
    
   
  },
  extraReducers: (builder) => {
    // Получение всех диалогов
    builder.addCase(getDialogs.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(getDialogs.fulfilled, (state, action) => {
      state.loading = false;
      state.dialogs = action.payload;
      
      // Обновляем количество непрочитанных сообщений для текущего аккаунта
      const phoneNumber = action.meta.arg.phoneNumber; // Получаем номер телефона из аргументов
      const totalUnreadChats = action.payload.total_unread_chats; // Получаем общее количество непрочитанных сообщений
      state.unreadChats[phoneNumber] = totalUnreadChats; // Устанавливаем количество непрочитанных сообщений для аккаунта
    });

    builder.addCase(getDialogs.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
    });

    builder.addCase(getAllDialogs.pending, (state) => {
      state.loading = true;
    })
    builder.addCase(getAllDialogs.fulfilled, (state, action) => {
      state.loading = false;
  
      // Создаем вложенность dialogs.dialogs
      state.dialogs = {
          dialogs: action.payload.allDialogs,
      };
  
      state.totalUnreadMessages = action.payload.totalUnreadMessages;
      state.totalUnreadChats = action.payload.totalUnreadChats;
  });
    builder.addCase(getAllDialogs.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
    });
      
    // Получение непрочитанных диалогов
    builder.addCase(getUnreadDialogs.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(getUnreadDialogs.fulfilled, (state, action) => {
      state.loading = false;
      state.unreadDialogs = action.payload.dialogs; // Обновляем массив непрочитанных диалогов
      state.totalUnreadCount = action.payload.total_unread_count; // Обновляем общее количество непрочитанных чатов
      state.unreadToggle = true;
      // state.dialogs = [];
      // console.log('Непрочитанные диалоги:', state.unreadDialogs);
    });
    builder.addCase(getUnreadDialogs.rejected, (state, action) => {
      state.loading = false;

      state.error = action.payload;
    });

    // Получение сообщений текущего чата
    builder.addCase(getChatMessages.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(getChatMessages.fulfilled, (state, action) => {
      state.loading = false;

      // Добавляем новые сообщения в начало списка
      state.chatMessages = [...action.payload.messages, ...state.chatMessages];

      // Обновляем lastMessageId на ID первого сообщения в новом списке
      if (action.payload.messages.length > 0) {
        state.lastMessageId = action.payload.messages[0].message_id;
      }
    });
    builder.addCase(getChatMessages.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
    });

    // Отправка сообщения
    builder.addCase(sendChatMessage.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(sendChatMessage.fulfilled, (state, action) => {
      state.loading = false;
      const existingMessageIndex = state.chatMessages.findIndex(msg => msg.message_id === action.payload.message_id);
      if (existingMessageIndex === -1) {
        state.chatMessages.push(action.payload);
      }
      // console.log('Текущие сообщения чата после отправки:', state.chatMessages);
    });
    builder.addCase(sendChatMessage.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
    });
    builder.addCase(sendPhoto.pending, (state) => {
      state.loading = true;
      state.error = null;
    })
    .addCase(sendPhoto.fulfilled, (state, action) => {
      state.loading = false;
  
      // Добавляем отправленное фото в чат (если нужно)
      const existingMessageIndex = state.chatMessages.findIndex(
        (msg) => msg.message_id === action.payload.message_id
      );
      if (existingMessageIndex === -1) {
        state.chatMessages.push(action.payload); // Добавляем фото как новое сообщение
      }
      // Логирование можно оставить для отладки
      // console.log('Текущие сообщения чата после отправки фото:', state.chatMessages);
    })
    builder.addCase(sendPhoto.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
    });

    // Пересылка сообщений
    builder.addCase(forwardChatMessages.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(forwardChatMessages.fulfilled, (state) => {
      state.loading = false;
      // console.log('Сообщения пересланы.');
    });
    builder.addCase(forwardChatMessages.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
    });

    builder.addCase(fetchBlockedUsers.pending, (state) => {
      state.loading = true;
      state.error = null; // Сброс ошибки перед началом запроса
    })
    builder.addCase(fetchBlockedUsers.fulfilled, (state, action) => {
      state.loading = false;
      state.blockedUsers = action.payload; // Сохраняем полученные заблокированные пользователи
    })
    builder.addCase(fetchBlockedUsers.rejected, (state, action) => {
      state.loading = false;
      state.error = action.error.message; // Сохраняем сообщение об ошибке
    });

  }
});

// Экспортируем действия и редьюсер
export const { setActiveChat, setCloseChat, updateUnreadCount, handleScrollToChat, clearChatMessages, resetScrollToChat, selectChatId, clearDialogs, updateUnreadDialogs, incrementUnreadCount, isCloseSelectedCheckbox, addChat, removeChat, isSelectedCheckbox, clearChats, resetUnreadToggle, getUnreadDialogsToggle, updateMessageReadStatus, addMessage, setLogoutUser, updateDialogs, updateGetAllDialogs, updateLastMessage} = dialogsSlice.actions;
export const dialogReducer = dialogsSlice.reducer;  