import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getDialogs, getChatMessages, getUnreadDialogs, sendChatMessage } from '../../../redux/dialogs/dialogs-operations';
import { getAccounts } from '../../../redux/Account/account-operations';
import { setActiveChat, updateDialogs, updateUnreadCount, addChat, clearDialogs, removeChat, clearChatMessages, handleScrollToChat } from '../../../redux/dialogs/dialogs-slice';
import { updateChatId } from '../../../redux/statuses/statuses-slice';
import { getStatuses } from '../../../redux/statuses/statuses-operations';
import useWebSocket from '../../../hooks/useWebSocket';
import { getWsBaseUrl } from '../../../config';
import { DialogsItem } from './DialogsItem';
import { ChatlistContainer } from './Chatlist.style';
import { Search } from '../Search/Search';

export const Dialogs = () => {
  const dispatch = useDispatch();

 
  const [searchTerm, setSearchTerm] = useState('');

  
  const accounts = useSelector(state => state.accounts.accounts);
  const dialogs = useSelector(state => state.dialogs.dialogs || []);
  const unreadToggle = useSelector(state => state.dialogs.unreadToggle);
  const unreadDialogs = useSelector(state => state.dialogs.unreadDialogs);
  const statuses = useSelector(state => state.statuses.statuses);
  // console.log('статусы',statuses);
  
  const statusID = useSelector(state => state.statuses.statusID);
  // console.log('cтатус', statusID);
  
  const loading = useSelector(state => state.dialogs.loading);
  const error = useSelector(state => state.dialogs.error);
  const phoneNumber = useSelector(state => state.accounts.phoneNumber);
  const selectedChats = useSelector(state => state.dialogs.selectedBlockChats);
  // console.log(unreadDialogs);
  
 
  const webSocketUrl = phoneNumber ? `${getWsBaseUrl()}/telegram/ws/${phoneNumber}` : '';
  useWebSocket(webSocketUrl, messageData => {
    const { chat_id, message_id, message_text, date, sender_name, photo_url } = messageData;
    if (chat_id && message_id && message_text) {
      console.log("Новое сообщение получено через WebSocket:", messageData);
      dispatch(updateDialogs({
        chat_id,
        message_id,
        message_text,
        date,
        sender_name,
        isSentMessage: sender_name === phoneNumber,
        isUnread: true,
        photo_url: photo_url  
      }));
      console.log("updateDialogs отправлен в Redux:", messageData);
    
    }
  });
  // useEffect(() => {
  //   console.log("Диалоги после обновления:", dialogs);
  // }, [dispatch, dialogs]);
  
  // useEffect(() => {
  //   const fetchData = async () => {
  //     try {
  //       await dispatch(getAccounts()).unwrap();
  //       if (phoneNumber) {
  //         const dialogsResponse = await dispatch(getDialogs({ phoneNumber })).unwrap();
          
  //         dispatch(updateDialogs(dialogsResponse.dialogs));
          
  //       }
  //       await dispatch(getStatuses()).unwrap();
  //     } catch (error) {
  //       // console.error('Ошибка при загрузке данных:', error);
  //     }
  //   };
  //   fetchData();
  // }, [dispatch, phoneNumber]);

  
  const getStatusColor = (status_ids) => {
    if (!status_ids || !Array.isArray(status_ids)) return ['#cccccc'];
    
    // Проходим по всем status_ids и ищем для каждого статус
    const colors = status_ids.map(status_id => {
      const status = statuses.find(status => status.id === status_id);
      return status ? status.color : '#cccccc'; // Если статус не найден, возвращаем '#cccccc'
    });
    
    return colors; // Возвращаем массив цветов
  }

  const processDialogs = useMemo(() => {
    
    const accountsById = accounts.reduce((acc, account) => {
      if (account._id) acc[account._id] = account;
      return acc;
    }, {});

    const baseDialogs = unreadToggle ? unreadDialogs : dialogs.dialogs || [];
    const filteredByStatus = statusID
      ? baseDialogs.filter(dialog => {
          // console.log('Dialog status_ids:', dialog.status_ids); // Логируем статус каждого диалога
          return dialog.status_ids && dialog.status_ids.includes(statusID);
        })
      : baseDialogs;
      console.log("После фильтрации:", filteredByStatus);
   
    
    const enrichedDialogs = filteredByStatus
      .map(dialog => ({
        ...dialog,
        ownerAccountName: accountsById[dialog.owner_accid]?.username || accountsById[dialog.owner_accid]?.first_name || 'undefined',
      }))
      .filter(dialog => dialog.chat_id && dialog.ownerAccountName && dialog.chat_title && dialog.last_message);
      

    return enrichedDialogs
      .filter(dialog => !searchTerm || dialog.chat_title.toLowerCase().includes(searchTerm.toLowerCase()))
      .sort((a, b) => new Date(b.last_message_date) - new Date(a.last_message_date));
  }, [dialogs.dialogs, unreadDialogs, unreadToggle, statusID, accounts, searchTerm]);

  
  const handleChatClick = async (chatId) => {
    try {
      dispatch(clearChatMessages());
      dispatch(handleScrollToChat());
  
      if (!phoneNumber) return;
  
      // Ожидаем завершения получения сообщений чата
      await dispatch(updateChatId(chatId));
      await dispatch(getChatMessages({ phoneNumber, chatId }));
      await dispatch(setActiveChat(chatId));
      console.log("chatId перед отправкой:", chatId);
      await dispatch(updateUnreadCount({ chat_id: chatId, unread_count: 0 }));
      console.log("updateUnreadCount вызван для чата:", chatId);
    } catch (error) {
      console.error("Ошибка при обработке клика на чат:", error);
    }
  };

  const toggleChatSelection = (chatId) => {
    if (selectedChats.includes(chatId)) {
      dispatch(removeChat(chatId));
    } else {
      dispatch(addChat(chatId));
    }
  };

  
  return (
    <ChatlistContainer>
      <Search setSearchTerm={setSearchTerm} />
      {/* {loading && <p>Loading...</p>} */}
      {error && <p>Error: {typeof error === 'object' ? JSON.stringify(error) : error}</p>}
      {processDialogs.length > 0 ? (
        processDialogs.map(dialog => (
          <DialogsItem
            key={dialog.chat_id}
            chat_title={dialog.chat_title}
            last_message={dialog.last_message || 'Нет сообщений'}
            chat_id={dialog.chat_id}
            avatarUrl={dialog.avatarUrl}
            unread_count={dialog.unread_count}
            statusColor={getStatusColor(dialog.status_ids)}
            onMoreClick={() => dispatch(updateChatId(dialog.chat_id))}
            ownerAccountName={dialog.ownerAccountName}
            onClick={() => handleChatClick(dialog.chat_id)}
            onSelectChat={() => toggleChatSelection(dialog.chat_id)}
          />
        ))
      ) : (
        <div className="empty-dialogs">
          <div className="empty-content">
            <span role="img" aria-label="sad" style={{ fontSize: "48px" }}>💬</span>
            <p>Нет доступных диалогов</p>
          </div>
        </div>
      )}
    </ChatlistContainer>
  );
}
