import { useDispatch, useSelector } from "react-redux";
// import styles from './ChatsModalUseAccordion.module.css'; // Импортируем стили
import { useState } from "react";
import {Accordion, ChatItem, Button } from './ChatsModalUseAccordion.style';
import {selectChatId} from '../../../redux/dialogs/dialogs-slice';
export const ChatsModalUseAccordion = ({ handleChatClick, selectedChatId, handleForwardMessages }) => {
  const dispatch = useDispatch();
  const dialogsChatsId = useSelector(state => state.dialogs.dialogs);
  const selectChats = useSelector(state => state.dialogs.selectedChatsId)
  // console.log(selectChats);
  
  
  // console.log("selectedChatId", selectedChatId );
  
  const handleCheckboxChange = (chatId) => {
    dispatch(selectChatId(chatId))
  };
  
  return (
    <Accordion>
  <div className="accordionHeader">Ваш заголовок</div>
  <div className="accordionBody">
    <ul>
      {dialogsChatsId.dialogs.map((dialog) => (
        <ChatItem key={dialog.chat_id}>
          <label>
            <input type="checkbox" 
            // checked={dialog.includes(dialog.chat_id)}
            onChange={() => handleCheckboxChange(dialog.chat_id)}
            />
            <span>{dialog.chat_title}</span>
          </label>
        </ChatItem>
      ))}
    </ul>
    <Button type="button" onClick={handleForwardMessages}>
      Ответ
    </Button>
  </div>
</Accordion>
  );
};