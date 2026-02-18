import { UserinfoContainer } from "./Userinfo.style";
import React, { forwardRef, useEffect, useRef, useState} from 'react';
import { getStatuses } from "../../../redux/statuses/statuses-operations";
// import { getUnreadDialogs, getDialogs } from "../../../redux/dialogs/dialogs-operations";
import { resetUnreadToggle } from "../../../redux/dialogs/dialogs-slice";
import { useSelector, useDispatch } from 'react-redux';
// import { BtnInfo } from "./BtnInfo";
import { setStatusID } from "../../../redux/statuses/statuses-slice";
// import {isOpenAccordionBlockedUsers, isOpenAccordionStatusesUsers, isOpenAccordionlSendMessages, isOpenAccordionDeleteChats} from '../../../redux/modal/modal-slice';
import { BlockUsersModal } from "../../ModalSettings/BlockUsersModalAccordion/BlockUsersModal";
import { StatusAccordion } from  '../../ModalSettings/StatusesUsersModalAccordion/StatusesUsersModalAccordion'; 
import {DeleteChatsModalAccordion} from '../../ModalSettings/DeleteChatsModalAccordion/DeleteChatsModalAccordion';
import {SendModalAccordionMessages} from '../../ModalSettings/SendModalAccordionMessages/SendModalAccordionMessages';
import { isCloseAccordionBlockedUsers, isOpenAccordionStatusesUsers, isOpenAccordionDeleteChats, isOpenAccordionlSendMessages } from "../../../redux/modal/modal-slice";
import {isCloseSelectedCheckbox} from "../../../redux/dialogs/dialogs-slice";


import { useCallback } from "react";
export const Userinfo = forwardRef(({ onStatusSelect, btnBlockRef, statusEditBlock, trashDialogs, sendMessage}, ref) => {
  const dispatch = useDispatch();
  const statuses = useSelector(state => state.statuses.statuses);
  // const phoneNumber = useSelector((state) => state.accounts.phoneNumber);
  // const unreadToggle = useSelector(state => state.dialogs.unreadToggle);
  // const unreadDialogs = useSelector(state => state.dialogs.unreadDialogs);
  const isAccordionSendMessage = useSelector(state => state.modal.isOpenSendMessagesAccorion)
  const isAccordionOpen = useSelector(
      (state) => state.modal.isOpenAccordionStatusesUsers
    );
  const isAccordionBlockedUsers = useSelector(state => state.modal.isOpenAccordionBlockedUsers);
  const isAccordionStatusUsers = useSelector(state => state.modal.isOpenAccordionStatusesUsers);
  const isAccordionTrashDialogs = useSelector(state => state.modal.isOpenAccordionDeleteChats);
  const isAccordionDeleteChatsOpen = useSelector((state) => state.modal.isOpenAccordionDeleteChats);
  const isAccordionSendMessagesOpen = useSelector((state) => state.modal.isOpenSendMessagesAccorion);
  const dialogs = useSelector(state => state.dialogs.dialogs.dialogs || []);
  console.log(dialogs);
  
  const [activeStatusId, setActiveStatusId] = useState(null);
  
  const blockmodal = useRef(null);
  const statusModal = useRef(null);
  const trashModal = useRef(null);
  const sendModal = useRef(null);
  // console.log(unreadToggle);
  
  // const [isAccordionOpen, setIsAccordionOpen] = useState(false);

  
  useEffect(() => {
    dispatch(getStatuses());
    
  }, [dispatch]);

 const countDialogsWithStatus = (statusId) => {
  return dialogs.filter(dialog => Array.isArray(dialog.status_ids) && dialog.status_ids.includes(statusId)).length;
};

  const handleStatusClick = (statusId) => {
    dispatch(resetUnreadToggle());
    setActiveStatusId(statusId);
    dispatch(setStatusID(statusId));
  };

  const backgroundClick = useCallback((e) => {
    if (blockmodal?.current && !blockmodal.current.contains(e.target)) {
      
      if (btnBlockRef.current && !btnBlockRef.current.contains(e.target)) {
        
        dispatch(isCloseAccordionBlockedUsers());
        dispatch(isCloseSelectedCheckbox());
        console.log('isCloseSelectedBlock', btnBlockRef.current);
      }
    }
  }, [btnBlockRef, dispatch]);

  const statusBackgroundEdit = useCallback((e) => {
    if (statusModal?.current && !statusModal.current.contains(e.target)) {
      
      if (statusEditBlock.current && !statusEditBlock.current.contains(e.target)) {
        
        dispatch(isOpenAccordionStatusesUsers());
        dispatch(isCloseSelectedCheckbox());
        console.log('isCloseSelectedStatus');
      }
    }
  },[dispatch, statusEditBlock])

  const trashedBackgroundDialogs = useCallback((e) => {
    if (trashModal?.current && !trashModal.current.contains(e.target)) {
      
      if (trashDialogs.current && !trashDialogs.current.contains(e.target)) {
        
        dispatch(isOpenAccordionDeleteChats());
        dispatch(isCloseSelectedCheckbox());
        console.log('isCloseSelectedTrash');
      }
    }
  },[dispatch, trashDialogs])
  const sendMessageBackgroundDialogs = useCallback((e) => {
    if (sendModal?.current && !sendModal.current.contains(e.target)) {
      
      if (sendMessage.current && !sendMessage.current.contains(e.target)) {
        
        dispatch(isOpenAccordionlSendMessages());
        dispatch(isCloseSelectedCheckbox());
        
      }
    }
  },[dispatch, sendMessage])
  
  useEffect(() => {
    if (isAccordionBlockedUsers) {
      document.addEventListener('click', backgroundClick);
      
    } else if(isAccordionStatusUsers) {
      document.addEventListener('click', statusBackgroundEdit);
      
      
    } else if(isAccordionTrashDialogs){
      document.addEventListener('click', trashedBackgroundDialogs);
    } 
    else if(isAccordionSendMessagesOpen) {
      document.addEventListener('click', sendMessageBackgroundDialogs);
    }
    else  {
      document.removeEventListener('click', backgroundClick);
      document.removeEventListener('click', statusBackgroundEdit);
      document.removeEventListener('click', trashedBackgroundDialogs);
      document.removeEventListener('click', sendMessageBackgroundDialogs);
    }
  
    return () => {
      document.removeEventListener('click', backgroundClick);
      document.removeEventListener('click', statusBackgroundEdit);
      document.removeEventListener('click', trashedBackgroundDialogs);
      document.removeEventListener('click', sendMessageBackgroundDialogs);
    };
  }, [isAccordionBlockedUsers, backgroundClick, statusBackgroundEdit, isAccordionStatusUsers, isAccordionTrashDialogs, trashedBackgroundDialogs, isAccordionSendMessagesOpen, sendMessageBackgroundDialogs]);

  // const handleClickAllChats = () => {
  //   dispatch(getDialogs({phoneNumber }));
  //   dispatch(updateAllChats());
  //   // dispatch(getDialogs());
  //   dispatch(resetUnreadToggle());
  // };

  // const handleClickUnreadChats = () => {
  //   if (phoneNumber) {
  //     dispatch(getUnreadDialogs(phoneNumber));
  //     dispatch(getUnreadDialogsToggle());
  //   } else {
  //     console.warn('Телефонный номер не выбран.');
  //   }
  // };
  // const HandleClickStatusesUsers = () => {
  //   dispatch(isOpenAccordionStatusesUsers());
  //   dispatch(isCloseSelectedCheckbox());
  // }
  

  // const toggleAccordion = () => {
  //   dispatch(isOpenAccordionBlockedUsers());
  //   // setIsAccordionOpen(prevState => !prevState);
  //   dispatch(isCloseSelectedCheckbox());
  // };
  // const handleClickDeleteChats = () => {
  //   // console.log('delete');
  //   dispatch(isOpenAccordionDeleteChats());
  //   dispatch(isCloseSelectedCheckbox());
    
  // }

  // const handleClickSendMessages = () => {
  //   // console.log('click send messages',isAccordionSendMessage);
    
  //   dispatch(isOpenAccordionlSendMessages())
  //   dispatch(isCloseSelectedCheckbox());
  // }
  return (
    <UserinfoContainer>
      <div className="con-status-owerflow">
        {statuses.map(status => {
          const count = countDialogsWithStatus(status.id);  // Считаем количество диалогов с этим статусом
          
          return (
            <div className="con-status" key={status.id}>
              <div className="inner-conStatus">
                <button
                  type="button"
                  className="btn-status"
                  style={{ 
                    backgroundColor: status.color,
                    borderBottom: activeStatusId === status.id ? "4px solid #000" : "none",
                    position: 'relative'
                  }}
                  onClick={() => handleStatusClick(status.id)}
                >
                  {status.status} 
                </button>
                {count > 0 && (
                  <div 
                    className="status-count"
                    style={{
                      position: 'absolute',
                      top: '-5px',
                      right: '-5px',
                      width: '20px',
                      height: '20px',
                      backgroundColor: "#ff8e8e",
                      borderRadius: '50%',
                      color: '#fff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '12px',
                    }}
                  >
                    {count}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      

      {isAccordionBlockedUsers && <BlockUsersModal refBlockmodal={blockmodal} isAccordionOpen={isAccordionBlockedUsers}/>} 
      {isAccordionOpen && <StatusAccordion statusEditBlock={statusModal}/>}
      {isAccordionDeleteChatsOpen && <DeleteChatsModalAccordion trashDialogs={trashModal}/>}
      {isAccordionSendMessage && <SendModalAccordionMessages sendMessage={sendModal}/>}

    </UserinfoContainer>
  );
});
