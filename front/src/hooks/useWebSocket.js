import { useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import { updateDialogs, incrementUnreadCount } from "../redux/dialogs/dialogs-slice";

const useWebSocket = (url, onMessage) => {
  const webSocketRef = useRef(null);
  const dispatch = useDispatch();

  useEffect(() => {
    const ws = new WebSocket(url);
    webSocketRef.current = ws;

    ws.onopen = () => {
      // console.log('WebSocket connection established');
    };

    ws.onmessage = (event) => {
      try {
        const messageData = JSON.parse(event.data);
        console.log('Parsed message:', messageData);

        if (messageData) {
          console.log('Dispatched message:', messageData);
          // Обновляем данные диалогов в Redux
          dispatch(updateDialogs(messageData));

          
          
          
            
            // Логируем перед отправкой экшена
            console.log('Dispatching incrementUnreadCount:', {
              phoneNumber: messageData.phone_number,
              unreadChatsCount: messageData.total_unread_chats,
              unreadMessagesCount: messageData.total_unread_count,
            });
            
            
            dispatch(incrementUnreadCount({
              phoneNumber: messageData.phone_number,
              unreadChatsCount: messageData.total_unread_chats,
              unreadMessagesCount: messageData.total_unread_count
            }));
          
        }

        if (onMessage) {
          onMessage(messageData);
        }

      } catch (error) {
        console.error('Error parsing WebSocket message:', error);
      }
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    ws.onclose = () => {
      // console.log('WebSocket connection closed');
    };

    return () => {
      ws.close();
      // console.log('WebSocket connection closed on cleanup');
    };
  }, [url, dispatch, onMessage]);

  return webSocketRef.current;
};

export default useWebSocket;