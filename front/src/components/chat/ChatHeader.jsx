import { ReactComponent as Iconcamera } from "../../images/icon/Iconcamera.svg";
import { ReactComponent as IconPhone } from "../../images/icon/IconPhone.svg";
import { ReactComponent as IconInfo } from "../../images/icon/IconInfo.svg";
import { Avatar } from "@mui/material";
import { getDialogById } from "../../redux/statuses/statuses-operations";
import {blockUser, unblockUser} from "../../redux/dialogs/dialogs-operations";
import {isonOpenCheckBoxChats} from '../../redux/modal/modal-slice';
import { useEffect, useState, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { ChatHeaderModalAccordion } from '../ModalSettings/ChatHeaderModalAccordion/ChatHeaderModalAccordion';

export const ChatHeader = () => {
  const chatid = useSelector((state) => state.statuses.chatID);
  const mass = useSelector((state) => state.statuses.dialogChatHead);
  const isOpenChatsCheckbox = useSelector(state => state.modal.isonOpenCheckBoxChats);
  // console.dir(mass);
  
  const dispatch = useDispatch();

  const [isAccordionOpen, setAccordionOpen] = useState(false); // Состояние для открытия аккордеона
  const accordionRef = useRef(null); // Реф для аккордеона
  const phoneNumber = useSelector(state => state.accounts.phoneNumber);
  const statuses = useSelector(state => state.statuses.statuses);
  // console.log(phoneNumber);
  
  
  useEffect(() => {
    if (chatid) {
      dispatch(getDialogById(chatid));
    }
  }, [chatid, dispatch]);

  const toggleAccordion = () => {
    setAccordionOpen((prev) => !prev); // Открыть/закрыть аккордеон
  };

  // Обработчик клика вне аккордеона
  const handleClickOutside = (event) => {
    if (accordionRef.current && !accordionRef.current.contains(event.target)) {
      setAccordionOpen(false); // Закрыть аккордеон, если кликнули вне
    }
  };

  const getStatusColor = (status_ids) => {
    if (!status_ids || !Array.isArray(status_ids)) return ['#cccccc']; // Цвет по умолчанию
    
    return status_ids.map(status_id => {
      const status = statuses.find(status => status.id === status_id);
      return status ? status.color : '#cccccc'; // Если статус не найден
    });
  };

  // Добавляем обработчик клика вне аккордеона
  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);
  const handleBlockUser = () => {
    const userId = mass?.chat_id; 
    //console.log("Блокировка пользователя с ID:", userId);  Логирование ID пользователя
    if (userId) {
      dispatch(blockUser({ phone_number: phoneNumber, user_id: userId, chat_id: userId }))
        .unwrap()
        .then(() => {
          toast.success("Пользователь заблокирован");
        })
        .catch((error) => {
          toast.warn("Ошибка при блокировке пользователя:", error);
        });
    } else {
      toast.warn("ID пользователя не найден");
    }
  };

  const handleUnblockUser = () => {
    const userId = mass?.chat_id; 
    if (userId) {
      dispatch(unblockUser({ phone_number: phoneNumber, user_id: userId, chat_id: chatid }))
        .unwrap()
        .then(() => {
          toast.success("Пользователь разблокирован");
          
        })
        .catch((error) => {
          toast.warn("Ошибка при разблокировке пользователя:", error);
        });
    }
  };
  const handleCheckBoxMessage = () => {
    dispatch(isonOpenCheckBoxChats());
    // console.log(isOpenChatsCheckbox);
    
  };

  return (
    <>
      <div className="top">
        <div className="user">
          <Avatar alt={mass?.chat_title} src="/static/images/avatar/1.jpg" />
          <div className="text">
            <span className="name">{mass?.chat_title || "Loading..."}</span>
            <div className="statusColors">
              {getStatusColor(mass?.status_ids).map((color, index) => (
                <span
                  key={index}
                  style={{
                    display: 'inline-block',
                    width: '15px',
                    height: '15px',
                    borderRadius: '50%',
                    backgroundColor: color,
                    marginLeft: '5px',
                  }}
                ></span>
              ))}
            </div>
          </div>
        </div>
        <div className="iconsContainer">
          <button type="button" className="chatBtn">
            {/* <Iconcamera /> */}
          </button>
          <button type="button" className="chatBtn">
            {/* <IconPhone /> */}
          </button>
          <button type="button" className="chatBtn" onClick={toggleAccordion}>
            <IconInfo />
          </button>
        </div>
      </div>

      {/* Оборачиваем аккордеон в реф для отслеживания кликов вне его */}
      <div className="conAccordion" ref={accordionRef}>
        {isAccordionOpen && <ChatHeaderModalAccordion 
        onBlockUser={handleBlockUser} 
        onUnblockUser={handleUnblockUser}
        handleCheckBoxMessage={handleCheckBoxMessage}
        />}
      </div>
      <ToastContainer/>
    </>
  );
};
