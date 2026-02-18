import React, { forwardRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { isSelectedCheckbox } from "../../../redux/dialogs/dialogs-slice";
import { assignStatusesToDialog, removeStatusesFromDialog } from "../../../redux/statuses/statuses-operations";
import { getDialogs } from "../../../redux/dialogs/dialogs-operations";
import styles from "./StatusAccordion.module.css";
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export const StatusAccordion = forwardRef(({ statusEditBlock }, ref) => {
  const dispatch = useDispatch();
  const isAccordionOpen = useSelector((state) => state.modal.isOpenAccordionStatusesUsers);
  const statuses = useSelector((state) => state.statuses.statuses);
  const [selectedStatuses, setSelectedStatuses] = useState([]); // Массив для выбранных статусов
  const selectedDialogIds = useSelector((state) => state.dialogs.selectedBlockChats);
  const phoneNumber = useSelector((state) => state.accounts.phoneNumber);
  console.log(selectedStatuses);



  const handleCheckboxChange = (statusId) => {
    setSelectedStatuses((prevSelected) => {
      if (prevSelected.includes(statusId)) {
        return prevSelected.filter(id => id !== statusId); // Удаляем статус из массива
      } else {
        return [...prevSelected, statusId]; // Добавляем статус в массив
      }
    });
  };

  const handleAssignStatuses = () => {
    if (selectedStatuses.length === 0) {
      toast.error("Выберите хотя бы один статус.");
      return;
    }
  
    if (!Array.isArray(selectedDialogIds) || selectedDialogIds.length === 0) {
      toast.error("Выберите хотя бы один диалог для добавления статуса.");
      return;
    }
  
    // Отправляем один запрос для всех диалогов
    dispatch(assignStatusesToDialog({
      chatIds: selectedDialogIds,  // массив chatId
      statusIds: selectedStatuses,  // массив выбранных статус IDs
    }))
      .then((result) => {
        if (result.error) {
          toast.error("Ошибка при добавлении статусов.");
        } else {
          toast.success("Статусы успешно добавлены.");
          dispatch(getDialogs({ phoneNumber }));
        }
      });
  };

  const handleRemoveStatuses = async () => {
    if (selectedStatuses.length === 0) {
      toast.error("Выберите хотя бы один статус для удаления.");
      return;
    }

    if (!Array.isArray(selectedDialogIds) || selectedDialogIds.length === 0) {
      toast.error("Выберите хотя бы один диалог для удаления статуса.");
      return;
    }

    const requestData = {
      chat_ids: selectedDialogIds,  // массив chatId
      status_ids: selectedStatuses,  // массив выбранных статус IDs
    };

    console.log("Request Data:", requestData);  // Добавьте эту строку для отладки

    // Отправляем запрос на удаление статусов с выбранных диалогов
    dispatch(removeStatusesFromDialog(requestData))
      .then((result) => {
        if (result.error) {
          toast.error("Ошибка при удалении статусов.");
        } else {
          toast.success("Статусы успешно удалены.");
          dispatch(getDialogs({ phoneNumber }));
        }
      });
}

  const handleSelectUsers = () => {
    dispatch(isSelectedCheckbox());
  };

  return (
    <div className={`${styles.accordionContainer} ${isAccordionOpen ? styles.show : styles.hide}`} ref={statusEditBlock}>
      <div className={styles.accordionContent}>
        <h3>Управление статусами</h3>
        <ul className={styles.statusList}>
          {statuses.map((status) => (
            <li key={status.id} className={styles.statusItem} style={{ background: `${status.color}` }}>
              <label className={styles.checkboxContainer}>
                <input
                  type="checkbox"
                  name="status"
                  value={status.id}
                  checked={selectedStatuses.includes(status.id)} // Проверка, есть ли статус в массиве выбранных
                  onChange={() => handleCheckboxChange(status.id)}
                  id={`status-${status.id}`}
                  className={styles.customRadioInput}
                />
                <span className={styles.customCheckbox}></span>
                <p className={styles.statusName}>{status.status}</p>
              </label>
            </li>
          ))}
        </ul>
        <div className={styles.actionButtons}>
          <button onClick={handleAssignStatuses} className={styles.addButton}>
            Добавить статус диалогам
          </button>
          <button onClick={handleRemoveStatuses} className={styles.deleteButton}>
            Удалить статус с диалогов
          </button>
        </div>
        <button onClick={handleSelectUsers} className={styles.selectUsersButton}>
          Выделить пользователей
        </button>
      </div>
    </div>
  );
});