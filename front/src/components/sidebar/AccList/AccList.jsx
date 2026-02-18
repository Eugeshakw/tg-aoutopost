import { AccItem } from "../AccItem/AccItem";
import classes from "./AccList.module.css";
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getAccounts } from '../../../redux/Account/account-operations';
import { setSelectedAccountIndex } from '../../../redux/Account/account-slice';
import { getDialogs } from '../../../redux/dialogs/dialogs-operations';
import { AccItemAllChats } from "../AccItem/AccItemAllChats";
import { resetUnreadToggle, updateGetAllDialogs, clearDialogs, incrementUnreadCount } from '../../../redux/dialogs/dialogs-slice';
import useWebSocket from '../../../hooks/useWebSocket';
import { getWsBaseUrl } from '../../../config';
import { getAllDialogs } from '../../../redux/dialogs/dialogs-operations';

export const AccList = () => {
  const dispatch = useDispatch();
  const accounts = useSelector((state) => state.accounts.accounts);
  const [selectedPhoneNumber, setSelectedPhoneNumber] = useState(null);
  const selectedAccountIndex = useSelector((state) => state.accounts.selectedAccountIndex);
  const dialogsChat = useSelector(state => state.dialogs.chatMessages);
  const unreadChats = useSelector(state => state.dialogs.unreadChats);
  const totalUnreadMessages = useSelector(state => state.dialogs.totalUnreadMessages);
  const totalUnreadChats = useSelector(state => state.dialogs.totalUnreadChats);
  const allDialogs = useSelector(state => state.dialogs.dialogs);
 console.log('Unread Chats:', unreadChats);
  
  // Функция для обработки сообщений
  const handleMessage = (messageData) => {
    switch (messageData.type) {
      case 'new_message':
        const { phoneNumber, unreadChatsCount, unreadMessagesCount } = messageData;
        dispatch(incrementUnreadCount({
          phoneNumber,
          unreadChatsCount,
          unreadMessagesCount
        }));
        break;
      case 'unread_update':
        const { phone_number, total_unread_chats, total_unread_count } = messageData;
        dispatch(incrementUnreadCount({
          phoneNumber: phone_number,
          unreadChatsCount: total_unread_chats,
          unreadMessagesCount: total_unread_count
        }));
        break;
      default:
        console.log('Received unhandled message type:', messageData.type);
        break;
    }
  };

  // Используем WebSocket
  useWebSocket(`${getWsBaseUrl()}/telegram/ws/${selectedPhoneNumber}`, handleMessage);

  // Первоначальная загрузка аккаунтов и последующее обновление каждые 10 секунд
  useEffect(() => {
    const fetchAccounts = async () => {
      await dispatch(getAccounts());
    };

    fetchAccounts();
  }, [dispatch]);

  
  // Вызов useEffect при изменении списка диалогов
  useEffect(() => {
    if (dialogsChat && dialogsChat.length > 0) {
      dispatch(getAccounts());
    }
  }, [dialogsChat, dispatch]);

  // Обработчик выбора аккаунта
  const handleSelectAccount = async (phoneNumber, index) => {
    dispatch(setSelectedAccountIndex(index));
    dispatch(clearDialogs());
    try {
      await dispatch(getDialogs({ phoneNumber }));
      setSelectedPhoneNumber(phoneNumber);
      dispatch(resetUnreadToggle());
    } catch (error) {
      // console.error('Ошибка при получении диалогов:', error);
    }
  };

  // Обработчик для выбора всех чатов
  const handleSelectAllChats = async () => {
    try {
      await dispatch(getAllDialogs(accounts));  // Получаем все диалоги для всех аккаунтов
    } catch (error) {
      // console.error('Ошибка при получении всех диалогов:', error);
    }
  };

  

  return (
    <div className={classes.acc__list}>
      <AccItemAllChats 
        acc={accounts} 
        handleSelectAllChats={handleSelectAllChats}
        totalUnreadChats={totalUnreadChats}
        totalUnreadMessages={totalUnreadMessages}
      />
      
      {accounts && accounts.length > 0 ? (
        accounts.map((account, index) => (
          <AccItem
            key={account.phone_number}
            acc={account}
            handleSelectAccount={() => handleSelectAccount(account.phone_number, index)}
            isSelected={index === selectedAccountIndex}
            unreadChats={unreadChats[account.phone_number]?.chats || 0} // Получаем количество непрочитанных чатов для конкретного аккаунта
          />
        ))
      ) : (
        null
      )}
    </div>
  );
};

