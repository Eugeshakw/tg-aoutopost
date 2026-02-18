import { ChatContainer } from "./Chat.style";
import { Avatar } from "@mui/material";
import {ReactComponent as SendPhoto} from '../../images/icon/SendPhoto.svg'
import { ChatHeader } from "./ChatHeader";
import { ChatMessage } from "./ChatMessage";

import { useDispatch, useSelector } from 'react-redux';
import { addMessage, updateMessageReadStatus, resetScrollToChat, handleScrollToChat } from '../../redux/dialogs/dialogs-slice'; 
import { sendChatMessage, forwardChatMessages, sendPhoto, getChatMessages} from "../../redux/dialogs/dialogs-operations";
import {isOpenModalCheckMessagesChats} from '../../redux/modal/modal-slice';
import { ChatsModalUseAccordion } from "../ModalSettings/ChatsModalUseAccordion/ChatsModalUseAccordion";
import { useEffect, useRef, useState } from "react";
import { updateDialogs } from "../../redux/dialogs/dialogs-slice";
import useWebSocket from '../../hooks/useWebSocket';
import { getWsBaseUrl } from '../../config';

export const Chat = () => {
  const dispatch = useDispatch();

  const chatMessages = useSelector(state => state.dialogs.chatMessages);
  const selectedPhoneNumber = useSelector(state => state.accounts.phoneNumber);
  const isCheckBox = useSelector(state => state.modal.isonOpenCheckBoxChats);
  const isModalOpenCheckboxChats = useSelector(state => state.modal.isOpenModalCheckMessagesChats);
  const selectedChatIds = useSelector(state => state.dialogs.selectedChatsId);
  const lastMessageId = useSelector(state => state.dialogs.lastMessageId);
  const shouldScroll = useSelector(state => state.dialogs.ScrollToChat);
  console.log(lastMessageId);
  console.log(shouldScroll);
  
  
  // const [selectedChatIds, setSelectedChatIds] = useState([])
  // console.log(isCheckBox);
  
  // console.log('select number',selectedPhoneNumber);
  
  const userName = useSelector(state => state.accounts.accounts.sender_name);
  const chatId = useSelector(state => state.statuses.chatID);
  const [selectedMessages, setSelectedMessages] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  

  // console.log('chatId',chatId);
  
  const [newMessage, setNewMessage] = useState('');
  const lastMessageRef = useRef(null);
  console.dir(chatMessages);
  

  const handleMessageReceived = (messageData) => {
    if (messageData.chat_id === chatId) {
      const incomingMessage = {
        message_id: messageData.message_id,
        message_text: messageData.message_text,
        date: messageData.date,
        sender_name: messageData.sender_name,
        sender_username_or_id: messageData.sender_username_or_id,
        is_sender_me: false,
        is_read: messageData.is_read,
        chat_id: messageData.chat_id,
        photo_url: messageData.photo_url
      };

      // Извлечение сообщений из состояния Redux
      const existingMessages = chatMessages || [];
      
      
      // Проверка на существование сообщения в Redux
      const isMessageExist = existingMessages.some(msg => msg.message_id === messageData.message_id);
      if (!isMessageExist) {
        dispatch(addMessage(incomingMessage)); // Добавляем сообщение в Redux
      }

      // Обновляем статус прочтения
      if (messageData.is_read) {
        dispatch(updateMessageReadStatus(messageData.message_id));
      }
    } else {
      console.warn('Ignoring message for other chat_id:', messageData.chat_id);
    }
  };

  const webSocketUrl = `${getWsBaseUrl()}/telegram/ws/${selectedPhoneNumber}`;
  const webSocket = useWebSocket(webSocketUrl, handleMessageReceived);

  const handleSendMessage = async () => {
    dispatch(handleScrollToChat())
    if (newMessage.trim() !== '') {
      try {
        const tempMessageId = new Date().getTime();
        const outgoingMessage = {
          message_id: tempMessageId,
          message_text: newMessage,
          date: new Date().toISOString(),
          sender_name: userName,
          sender_username_or_id: selectedPhoneNumber,
          is_sender_me: true,
          is_read: false,
          chat_id: chatId,
        };
        
        
        // Добавляем отправленное сообщение в Redux
        dispatch(addMessage(outgoingMessage)); 
  
        // Обновляем диалог с новым сообщением
        dispatch(updateDialogs({
          chat_id: chatId,
          message_id: outgoingMessage.message_id,
          message_text: outgoingMessage.message_text,
          date: outgoingMessage.date,
          sender_name: outgoingMessage.sender_name,
          isSentMessage: true,
        }));
  
        // Отправка сообщения через WebSocket
        if (webSocket && webSocket.readyState === WebSocket.OPEN) {
          webSocket.send(JSON.stringify(outgoingMessage));
        } else {
          // console.error('WebSocket is not open or not initialized');
        }
  
        // Отправка сообщения на сервер
        await dispatch(sendChatMessage({
          phoneNumber: selectedPhoneNumber,
          chatId: chatId,
          message: outgoingMessage.message_text,
        }));
  
        // Очистка поля ввода после отправки
        // setNewMessage('');
      } catch (error) {
        // console.error('Error sending message:', error);
      }
    }
  };

  const sortedChat = (chatMessages || [])
    .filter(chat => chat && typeof chat.message_text === 'string')
    .slice()
    .sort((a, b) => new Date(a.date) - new Date(b.date));

    useEffect(() => {
      if (lastMessageRef.current) {
        setTimeout(() => {
          lastMessageRef.current.scrollIntoView({ behavior: "smooth", block: "end" });
        }, 100); 
      }
    }, [chatMessages]);

  const handleSelectMessage = (messageId) => {
    setSelectedMessages(prevState => 
      prevState.includes(messageId) 
        ? prevState.filter(id => id !== messageId)
        : [...prevState, messageId]
    );
  };
console.dir(sortedChat);

  const handleForwardMessages = async () => {
    if (selectedMessages.length > 0 && selectedChatIds.length > 0) {
      try {
        // Перебираем все выбранные чаты и пересылаем сообщения в каждый из них
        await Promise.all(
          selectedChatIds.map(async (toChatId) => {
            const response = await dispatch(forwardChatMessages({
              phoneNumber: selectedPhoneNumber,
              fromChatId: chatId,
              toChatId: toChatId, // Пересылаем в текущий чат
              messageIds: selectedMessages
            }));
    
            // Обработка ответа, например, очищение выбранных сообщений после пересылки
            if (response.type === 'telegram/forwardChatMessages/fulfilled') {
              // console.log('Messages forwarded successfully to chat:', toChatId);
            }
          })
        );
  
        // После пересылки всех сообщений очищаем выбранные сообщения
        setSelectedMessages([]);
      } catch (error) {
        // console.error("Ошибка при пересылке сообщений", error);
      }
    }
  };
  const handleModalCheckBoxOpen = () => {
    dispatch(isOpenModalCheckMessagesChats());
    // console.log(isModalOpenCheckboxChats);
    
  }
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file); // Установите файл в состояние
    } else {
      setSelectedFile(null); // Очистите состояние, если файл не выбран
    }
  }
  const fileInputRef = useRef(null);

const handleSendPhoto = async (file) => {
  dispatch(handleScrollToChat())
  if (file) {
    try {
      const tempMessageId = new Date().getTime();
      const outgoingPhotoMessage = {
        message_id: tempMessageId,
        message_text: '(photo)',
        date: new Date().toISOString(),
        sender_name: userName,
        sender_username_or_id: selectedPhoneNumber,
        is_sender_me: true,
        is_read: false,
        chat_id: chatId,
        photo_url: URL.createObjectURL(file),
      };

      dispatch(addMessage(outgoingPhotoMessage));

      // Обновляем диалог с новым сообщением
      dispatch(updateDialogs({
        chat_id: chatId,
        message_id: outgoingPhotoMessage.message_id,
        message_text: outgoingPhotoMessage.message_text,
        date: outgoingPhotoMessage.date,
        sender_name: outgoingPhotoMessage.sender_name,
        isSentMessage: true,
      }));

      if (webSocket && webSocket.readyState === WebSocket.OPEN) {
        webSocket.send(JSON.stringify(outgoingPhotoMessage));
      } else {
        // console.error('WebSocket is not open or not initialized');
      }

      const formData = new FormData();
      formData.append('photo', file);

      await dispatch(sendPhoto({
        phone_number: selectedPhoneNumber,
        chat_id: chatId,
        photo: file,
      }));

      // Принудительная очистка состояния и поля ввода
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = ''; // Очистка поля ввода
      }
    } catch (error) {
      // console.error('Error sending photo:', error);
    }
  }
}
const loadMoreMessages = () => {
  dispatch(resetScrollToChat());
  // Подгружаем новые сообщения, передавая последний ID сообщения
  dispatch(getChatMessages({ phoneNumber: selectedPhoneNumber, chatId, lastMessageId }));

};
// useEffect(() => {
  
//   setNewMessage('');
// }, [chatId]);
  // Обработчик клика на чат
  // const handleChatClick = (chatId) => {
    
  //   console.log('Selected Chat IDs:', selectedChatIds);
  // }
  
  
  return (
    <ChatContainer>
      <ChatHeader />
      <div className="center">
      <button 
          className="load-more-button"
          onClick={loadMoreMessages}
      >
          Загрузить еще
      </button>

        {sortedChat.map((chat, index) => (
          
          <div
            className={`message ${chat.is_sender_me ? 'own' : ''}`}
            key={chat.message_id}
            ref={index === sortedChat.length - 1 ? lastMessageRef : null}
          >
            {isCheckBox && <input
              type="checkbox"
              onChange={() => handleSelectMessage(chat.message_id)}
              checked={selectedMessages.includes(chat.message_id)}
            />}
            
            <div className="texts">
              <p>{chat.message_text}</p>
              {/* {console.log("chat.photo_url:", `http://195.191.24.231:8000${chat.photo_url}`)} */}
              {chat.photo_url && <img src={`http://185.156.42.147:8000${chat.photo_url}`} alt="Sent photo" style={{ maxWidth: '300px', borderRadius: '8px' }} />}
              
              {/* <img src={`http://localhost:8000/statik/uploads/Screenshot_3`} alt="Photo" style={{ maxWidth: '300px', borderRadius: '8px' }} /> */}
              
            </div>
            <div style={{ visibility: 'hidden' }}>
              <span>{new Date(chat.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            <span className="isRead">
                  {chat.is_read ? '✔✔' : '✔'}
            </span>
            </div>
            
            <div className="con-time-read">
                <span>{new Date(chat.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                <span className="isRead">
                  {chat.is_read ? '✔✔' : '✔'}
                </span>
              </div>
          </div>
        ))}
      </div>
      {isCheckBox && <button onClick={handleModalCheckBoxOpen}>Отправить</button>}
      {isModalOpenCheckboxChats && 
      <ChatsModalUseAccordion
      // handleChatClick={handleChatClick}
      selectedChatId={selectedChatIds}
      handleForwardMessages={handleForwardMessages}
      />}
      <input 
        type="file" 
        className="input-file" 
        ref={fileInputRef} 
        accept="image/*" 
        onChange={handleFileChange} 
      />

      {/* Кнопка, которая будет визуально показываться и активировать выбор файла */}
      
      {/* <button 
        className="custom-file-button" 
        onClick={() => fileInputRef.current.click()}
      >
        <SendPhoto/>
      </button> */}

      {/* Кнопка отправки фото */}
      
      <ChatMessage
        onSend={handleSendMessage}
        newMessage={newMessage}
        setNewMessage={setNewMessage}
        sendPhoto={() => fileInputRef.current.click()}
        selectedFile={selectedFile}
        handleSendPhoto={() => handleSendPhoto(selectedFile)}
      />
    </ChatContainer>
  );
}