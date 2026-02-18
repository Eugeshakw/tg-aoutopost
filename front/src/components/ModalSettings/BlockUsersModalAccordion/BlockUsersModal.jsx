import { useState, forwardRef } from 'react';
import clasess from './blockUsersStyled.module.css';
import { fetchBlockedUsers, blockUser } from '../../../redux/dialogs/dialogs-operations';
import { isSelectedCheckbox } from '../../../redux/dialogs/dialogs-slice';
import { useDispatch, useSelector } from 'react-redux';
import { ToastContainer, toast } from 'react-toastify';
import {FetchBlockUser} from './FetchBlockUser';
import 'react-toastify/dist/ReactToastify.css';


export const BlockUsersModal = forwardRef(({refBlockmodal}, reff) => {
  const [isAccordionBlociUsersOpen, setAccordionBlociUsersOpen] = useState(false);
  const isAccordionOpen = useSelector(state => state.modal.isOpenAccordionBlockedUsers)
  const blockUsers = useSelector(state => state.dialogs.blockedUsers);
  const phoneNumber = useSelector(state => state.accounts.phoneNumber);
  const selectedBlockUsers = useSelector(state => state.dialogs.selectedBlockChats);
  
  
  const isSelectChackBox = useSelector(state => state.dialogs.selectCheckBoxUser);
  
  const dispatch = useDispatch();
  
  
  const toggleAccordion = () => {
    setAccordionBlociUsersOpen(prevState => !prevState);
    if (isAccordionOpen) {
      dispatch(fetchBlockedUsers({ phoneNumber }));
    }
  };

  const handleBlockSelectedChats = () => {
    if (!selectedBlockUsers || selectedBlockUsers.length === 0) {
      console.error('Нет выбранных чатов для блокировки');
      toast.error('Нет выбранных чатов для блокировки'); 
      return;
    }
  
    selectedBlockUsers.forEach(chatId => {
      dispatch(blockUser({ phone_number: phoneNumber, user_id: chatId, chat_id: chatId }));
    });
  
    toast.success('Пользователи успешно заблокированы!'); // Уведомление об успехе
  };

  const handleSelectUser = () => {
    dispatch(isSelectedCheckbox());
  };

  return (
    <>
      <div className={`${clasess.blockUsersModal} ${isAccordionOpen ? clasess.show : clasess.hide}`} ref={refBlockmodal}>
       
       <button className={clasess.toggleAccordionBtn} onClick={toggleAccordion}>
        {isAccordionBlociUsersOpen ? 'Скрыть заблокиравынных пользователей' : 'Показать заблокированных пользователей' }
         

       </button>

       <div className={`${clasess.accordionContent} ${isAccordionOpen ? clasess.show : clasess.hide}`}>
         <button onClick={handleBlockSelectedChats} className={clasess.massBlockBtn}>
           Заблокировать выделенных
         </button>
         <button type="button" className={clasess.masssubBlockBtn} onClick={handleSelectUser}>
           Выделить пользователей
         </button>
       </div>
       {isAccordionBlociUsersOpen && <FetchBlockUser blockUsers={blockUsers}/>}
        
     </div>


     <ToastContainer />    
    </>
    
  );
});
