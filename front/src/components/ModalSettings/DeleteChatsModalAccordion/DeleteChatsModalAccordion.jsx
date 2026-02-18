import React, { forwardRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { trashDialog } from "../../../redux/dialogs/dialogs-operations"; // Пример для удаления диалогов
import { isSelectedCheckbox } from "../../../redux/dialogs/dialogs-slice";
import {getDialogs} from '../../../redux/dialogs/dialogs-operations';
import styles from "./DeleteChatsModalAccordion.module.css"; // Ваши стили для аккордеона
import { toast } from 'react-toastify'; // Импортируем toast
import 'react-toastify/dist/ReactToastify.css'; // Стили для тостов

export const DeleteChatsModalAccordion = forwardRef(({trashDialogs}, ref) => {
  const dispatch = useDispatch();
  const selectedDialogIds = useSelector((state) => state.dialogs.selectedBlockChats);
  const isAccordionDeleteChatsOpen = useSelector((state) => state.modal.isOpenAccordionDeleteChats);
  const phoneNumber = useSelector((state) => state.accounts.phoneNumber);

    // console.dir(selectedDialogIds);
    

 

  const handleSelectDialogs = () => {
    dispatch(isSelectedCheckbox());
  };

  const handleDeleteChats = () => {
    if (selectedDialogIds.length === 0) {
      toast.error("Выберите хотя бы один чат для удаления.");
      return;
    }
  
    selectedDialogIds.forEach((userId) => {
      dispatch(trashDialog({ phoneNumber, userId }))
        .unwrap()
        .then(() => {
          toast.success(`Чат с ${userId} удален.`);
          dispatch(getDialogs({ phoneNumber })); // Обновляем список чатов
        })
        .catch((error) => {
          toast.error(`Ошибка удаления: ${error.message || "Не удалось удалить"}`);
        });
    });
  };

  return (
    <div className={`${styles.accordionContainer} ${isAccordionDeleteChatsOpen ? styles.show : styles.hide}`} ref={trashDialogs}>
      {isAccordionDeleteChatsOpen && (
        <div className={styles.accordionContent}>
          <h3>Управление диалогами</h3>
          <div className={styles.actions}>
            <button onClick={handleSelectDialogs} className={styles.selectButton}>
              Выделить диалоги
            </button>
            <button onClick={handleDeleteChats} className={styles.deleteButton}>
              Удалить чаты
            </button>
          </div>
        </div>
      )}
    </div>
  );
})