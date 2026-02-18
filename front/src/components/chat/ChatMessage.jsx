import { ReactComponent as EmojiIcon } from "../../images/icon/EmojiIcon.svg";
// import { ReactComponent as ImageIcon } from "../../images/icon/ImageIcon.svg";
import {ReactComponent as IconPhoto } from '../../images/icon/SendPhoto.svg';
import {ReactComponent as SendPhotoIcon} from '../../images/icon/SendMessagePhoto.svg';
import { ReactComponent as SendIcon } from "../../images/icon/SendIcon.svg";
import EmojiPicker from "emoji-picker-react";
import { ModalBackDropSentTime } from "../ModalSettings/ModalBackDrop/ModalBackDropSendTime";
import { ReactComponent as TimeOut } from '../../images/icon/TimeOut.svg';
import { useCallback, useEffect, useRef, useState } from "react";
import { ChatTemplate } from "./ChatTemplate";
import { useSelector } from "react-redux";

export const ChatMessage = ({ onSend, newMessage, onSendImage, setNewMessage, sendPhoto, selectedFile, handleSendPhoto }) => {
  const [openEmoji, setOpenEmoji] = useState(false);
  const [isOpenBackDrop, setOpenBackDrop] = useState(false);
  const [delay, setDelay] = useState(null); 
  const chatInputRef = useRef();
  const templates = useSelector((state) => state.templates.templates);
  const textareaRef = useRef(null);
  
  const handleOpenEmoji = () => {
    setOpenEmoji((prev) => !prev);
  };
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "auto";
      textarea.style.height = Math.min(textarea.scrollHeight, 150) + "px"; // ограничим до 150px (около 5 строк)
    }
  }, [newMessage]);
  const handleEmoji = (e) => {
    setNewMessage((prev) => prev + e.emoji);
    setOpenEmoji(false);
  };

  const handleClickTemplate = (template) => (e) => {
    e.preventDefault();
    setNewMessage(template.template);
  };

  const handleSendWithDelay = () => {
    if (!newMessage.trim()) return; // Проверяем, чтобы не отправлялось пустое сообщение
  
    const messageToSend = newMessage; // Сохраняем сообщение перед очисткой
    setNewMessage(''); // Очищаем инпут мгновенно
  
    setTimeout(() => {
      onSend(messageToSend); // Передаем сообщение в отправку
      setDelay(null);
    }, delay || 0); // Если задержка 0, отправляется сразу
  
    setOpenBackDrop(false);
  };

  const toggleBackDrop = () => {
    setOpenBackDrop((prevState) => !prevState);
    return isOpenBackDrop ? "backdrop-visible" : "";
  };

  const handleBackdropClick = useCallback((event) => {
    if (chatInputRef.current && !chatInputRef.current.contains(event.target)) {
      setOpenBackDrop(false);
    }
  }, []);

  

  const handleEnterKeyPress = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault(); // предотвращаем перенос строки по Enter
      handleSendWithDelay();  // отправляем сообщение
    }
    // Если Shift+Enter — ничего не делаем, перенос строки произойдёт сам
  }

  useEffect(() => {
    
    document.addEventListener("click", handleBackdropClick);
    
    return () => {
      
      document.removeEventListener("click", handleBackdropClick);
    };
  }, [handleBackdropClick]);
  
  
  return (
    <>
      <div className="bottom-template">
        <ChatTemplate onClick={handleClickTemplate} />
      </div>

      <div className="bottom" ref={chatInputRef}>
        <div className="icons">
          <div className="imgBtnContainer">
            <button type="button" className="imgIconBtn" onClick={sendPhoto}>
              <IconPhoto/>
            </button>
          </div>

          <div className="emojiContainer">
            <button type="button" className="emojiBtn" onClick={handleOpenEmoji}>
              <EmojiIcon />
            </button>
            {openEmoji && (
              <div className="emojipicker">
                <EmojiPicker
                  pickerStyle={{ width: "100%" }}
                  onEmojiClick={handleEmoji}
                />
              </div>
            )}
          </div>
        </div>

        <textarea
          ref={textareaRef}
          placeholder="Type a message..."
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          onKeyDown={handleEnterKeyPress}
          rows={1}
          
          className="chat-textarea"
        />

        <button
          type="button"
          className="btnMicro"
          onClick={toggleBackDrop}
        >
          <TimeOut/>
        </button>

        {isOpenBackDrop && (
          <ModalBackDropSentTime
            onClose={toggleBackDrop}
            onSelectDelay={(selectedDelay) => {
              setDelay(selectedDelay);
              toggleBackDrop();
            }}
          />
        )}
        {
          selectedFile ? (
            <button
              type="button"
              className="sendImgIconBtn"
              onClick={handleSendPhoto}
            >
              <SendPhotoIcon/>
            </button>
        ) : (
          <button
            type="button"
            className="sendButton"
            onClick={handleSendWithDelay}
          >
            <SendIcon />
          </button>
        )
      }
        
        
      </div>
    </>
  );
};
