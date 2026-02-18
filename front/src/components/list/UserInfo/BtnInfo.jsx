import { ReactComponent as AllChats } from '../../../images/icon/AllChats.svg';
import { ReactComponent as UnreadChats } from '../../../images/icon/UnreadChats.svg';
import { ReactComponent as BlockUsers } from '../../../images/icon/BlockUsers.svg';
import { ReactComponent as StatusUsers } from '../../../images/icon/Status.svg';
import { ReactComponent as DeleteIcon } from '../../../images/icon/DeleteIcon.svg';
import { ReactComponent as SendMessages } from '../../../images/icon/SendMessagesAll.svg';
import { ReactComponent as EditSettings } from '../../../images/icon/EditSettings.svg';

import {
  isOpenAccordionBlockedUsers,
  isOpenAccordionStatusesUsers,
  isOpenAccordionlSendMessages,
  isOpenAccordionDeleteChats,
} from '../../../redux/modal/modal-slice';

import {
  resetUnreadToggle,
  getUnreadDialogsToggle,
  isCloseSelectedCheckbox,
} from '../../../redux/dialogs/dialogs-slice';

import { getUnreadDialogs, getDialogs } from '../../../redux/dialogs/dialogs-operations';
import { useDispatch, useSelector } from 'react-redux';
import { updateAllChats } from '../../../redux/statuses/statuses-slice';
import { BtnInfoContainer } from './BtnInfo.syle';
import { forwardRef, useRef, useState, useEffect, useCallback } from 'react';

export const BtnInfo = forwardRef(({ btnBlockRef, statusEditBlock, trashDialogs, sendMessage }, ref) => {
  const dispatch = useDispatch();
  const phoneNumber = useSelector((state) => state.accounts.phoneNumber);
  const settingsBtnRef = useRef(null);
  const dropdownRef = useRef(null);
  console.log(dropdownRef);
  
  const [isDropdownOpen, setDropdownOpen] = useState(false);

  

  const handleClickAllChats = () => {
    dispatch(getDialogs({ phoneNumber }));
    dispatch(updateAllChats());
    dispatch(resetUnreadToggle());
    setDropdownOpen(false)
    
  };

  const handleClickUnreadChats = () => {
    if (phoneNumber) {
      dispatch(getUnreadDialogs(phoneNumber));
      dispatch(getUnreadDialogsToggle());
      setDropdownOpen(false)
    }
   
  };

  const handleClickStatusesUsers = () => {
    dispatch(isOpenAccordionStatusesUsers());
    dispatch(isCloseSelectedCheckbox());
    setDropdownOpen(false)
    
  };

  const toggleAccordion = () => {
    dispatch(isOpenAccordionBlockedUsers());
    dispatch(isCloseSelectedCheckbox());
    setDropdownOpen(false)
   
  };

  const handleClickDeleteChats = () => {
    dispatch(isOpenAccordionDeleteChats());
    dispatch(isCloseSelectedCheckbox());
    setDropdownOpen(false)
    
  };

  const handleClickSendMessages = () => {
    dispatch(isOpenAccordionlSendMessages());
    dispatch(isCloseSelectedCheckbox());
    setDropdownOpen(false)
    
  };

  const dropDownBackground = useCallback((e) => {
      if (dropdownRef?.current && !dropdownRef.current.contains(e.target)) {
        
        if (settingsBtnRef.current && !settingsBtnRef.current.contains(e.target)) {
          
          setDropdownOpen(false)
          
        }
      }
    },[dropdownRef, settingsBtnRef])

  useEffect(() => {
    if (isDropdownOpen) {
      document.addEventListener('click', dropDownBackground);
    } else {
      document.removeEventListener('click', dropDownBackground);
    }

    return () => {
      document.removeEventListener('click', dropDownBackground);
    };
  }, [dropDownBackground, isDropdownOpen]);

  return (
    <BtnInfoContainer>
      <div className="con-block-btn">
        <div className="con-btn">
          {/* <button type="button" onClick={handleClickAllChats} className="icons">
            <AllChats />
          </button>
          <button type="button" onClick={handleClickUnreadChats} className="icons">
            <UnreadChats />
          </button>
          <button type="button" onClick={toggleAccordion} className="icons" >
            <BlockUsers />
          </button>
          <button type="button" onClick={handleClickStatusesUsers} className="icons" >
            <StatusUsers />
          </button>
          <button type="button" onClick={handleClickDeleteChats} className="icons" >
            <DeleteIcon />
          </button>
          <button type="button" onClick={handleClickSendMessages} className="icons">
            <SendMessages />
          </button> */}
          <button
            type="button"
            className="icons"
            ref={settingsBtnRef}
            onClick={() => setDropdownOpen((prev) => !prev)}
          >
            <EditSettings />
          </button>

          
            <div className="dropdown-menu" ref={dropdownRef} style={{ display: isDropdownOpen ? 'block' : 'none' }}>
              <button onClick={handleClickAllChats}>Все чаты</button>
              <button onClick={handleClickUnreadChats}>Непрочитанные</button>
              <button onClick={toggleAccordion} ref={btnBlockRef}>Заблокированные</button>
              <button onClick={handleClickStatusesUsers} ref={statusEditBlock}>Статусы</button>
              <button onClick={handleClickDeleteChats} ref={trashDialogs}>Удалить чаты</button>
              <button onClick={handleClickSendMessages} ref={sendMessage}>Рассылка</button>
            </div>
         
        </div>
      </div>
    </BtnInfoContainer>
  );
});