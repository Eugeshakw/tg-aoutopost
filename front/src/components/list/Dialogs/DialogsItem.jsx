import { Avatar } from "@mui/material";
import { useState, useEffect, useRef, useCallback } from "react";
import classes from "./DialogsItem.module.css";
import { ReactComponent as MoreIcon } from "../../../images/icon/UserEdit.svg";
import { ModalBackDrop } from "../../ModalSettings/ModalBackDrop/ModalBackDrop";
import { useSelector } from 'react-redux';
import { CircularProgress } from '@mui/material';
import clsx from 'clsx';

export const DialogsItem = ({
  chat_title,
  last_message,
  chat_id,
  avatarUrl,
  onClick,
  onMoreClick,
  statusColor,
  ownerAccountName,
  unread_count,
  isRead,
  isSelected,
  onSelectChat
}) => {
  const isActiveChat = useSelector(state => state.dialogs.activeChat);
  const isSelectChackBox = useSelector(state => state.dialogs.selectCheckBoxUser);
  // console.log(statusColor);
  const { status } = useSelector(state => state.statuses);
  const [isBackDrop, setIsBackDrop] = useState(false);
  const chatlist = useRef();

  const toggleBackDrop = () => {
    setIsBackDrop((prevState) => !prevState);
  };

  const toggleUserDropCont = () => {
    return isBackDrop ? "backdrop-visible" : "";
  };
  
  const closeModal = () => {
    setIsBackDrop(false); // Закрыть модалку
  };
  const clickonBtn = (e) => {
    e.stopPropagation();
    onMoreClick(chat_id);
    toggleBackDrop();
  };

  const handleBackdropClick = useCallback(
    (event) => {
      if (chatlist.current && !chatlist.current.contains(event.target)) {
        setIsBackDrop(false);
      }
    },
    [setIsBackDrop]
  );

  const handleKeyDown = useCallback(
    (event) => {
      if (event.key === "Escape") {
        setIsBackDrop(false);
      }
    },
    [setIsBackDrop]
  );

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("click", handleBackdropClick);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("click", handleBackdropClick);
    };
  }, [handleBackdropClick, handleKeyDown]);

  const isActive = isActiveChat === chat_id;

  return (
    <>
      <div
        className={clsx(classes.chatList, {
          [classes.activeChat]: isActive,
          [classes.chatListShift]: isSelectChackBox,
        })}
        ref={chatlist}
        onClick={onClick}
      >
        <div className={classes.chatListBackground}></div>
        <div className={classes.chatListContent}>
          <div className={classes.avatarContainer}>
            <Avatar
              className={classes.chatAvatar}
              alt={chat_title}
              src={avatarUrl || "/static/images/avatar/1.jpg"}
            />
          </div>
          <div className={classes.name}>
            <div className="inner-tittle-name">
              <span>{chat_title}</span>
              {status === 'loading' ? (
              <CircularProgress size={16} thickness={5} />
            ) : (
              statusColor.map((color, index) => (
                <div
                  key={index}
                  style={{
                    width: "16px",
                    height: "16px",
                    borderRadius: "50%",
                    backgroundColor: color,
                    display: "inline-block",
                    marginRight: "4px",
                  }}
                ></div>
              ))
            )}
              <p className="ownerAcc">{ownerAccountName}</p>
            </div>
            <p className={classes.chatMessage}>{last_message}</p>
          </div>
          {unread_count > 0 && <p className="unread-count">{unread_count}</p>}
        </div>
        <div className="con-editStatus">
          <button type="button" className={classes.btnStatus} onClick={clickonBtn}>
            <MoreIcon />
          </button>
        </div>

        {isBackDrop && <ModalBackDrop toggleUserDropCont={toggleUserDropCont} closeModal={closeModal}/>}
        <div className="conSelectCheckbox">
          {isSelectChackBox && (
            <label className="custom-checkbox" onClick={(e) => e.stopPropagation()}>
              <input type="checkbox" checked={isSelected} onChange={onSelectChat} />
              <span className="checkbox-custom"></span>
            </label>
          )}
        </div>
      </div>
    </>
  );
};



