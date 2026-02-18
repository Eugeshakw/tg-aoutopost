import { useState, useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { ModalBackDropStyled } from "./ModalBackDrop.styled";
import { getStatuses, assignStatusToDialog } from "../../../redux/statuses/statuses-operations";
import { getDialogs, archiveDialog  } from '../../../redux/dialogs/dialogs-operations';
import { removeStatusFromDialog } from "../../../redux/statuses/statuses-operations";  // Импортируем экшен для удаления статусов


export const ModalBackDrop = ({ toggleUserDropCont, closeModal }) => {
  const dispatch = useDispatch();
  const statuses = useSelector((state) => state.statuses.statuses);
  const chatID = useSelector((state) => state.statuses.chatID);
  const phoneNumber = useSelector((state) => state.accounts.accounts[0]?.phone_number);

  // Состояние для хранения выбранных статусов
  const [selectedStatuses, setSelectedStatuses] = useState([]);
  
  useEffect(() => {
    dispatch(getStatuses());
  }, [dispatch]);

  // Функция выбора статусов
  const handleCheckboxChange = (statusId) => {
    setSelectedStatuses((prev) =>
      prev.includes(statusId)
        ? prev.filter((id) => id !== statusId) // Убираем, если уже был выбран
        : [...prev, statusId] // Добавляем, если не был выбран
    );
  };

  // Отправка статусов на сервер
  const handleApplyStatuses = () => {
    if (!chatID) return;

    dispatch(assignStatusToDialog({ chatId: chatID, statusIds: selectedStatuses }))
      .unwrap()
      .then(() => {
        if (phoneNumber) {
          dispatch(getDialogs({ phoneNumber })); // Обновляем диалоги
        }
      })
      .catch((error) => console.error('Ошибка при присвоении статусов:', error));
      closeModal()
  };

  // Удаление статусов с сервера
  const handleRemoveStatuses = () => {
    if (!chatID) return;

    dispatch(removeStatusFromDialog({ chatId: chatID, statusIds: selectedStatuses }))
      .unwrap()
      .then(() => {
        if (phoneNumber) {
          dispatch(getDialogs({ phoneNumber })); // Обновляем диалоги
        }
      })
      .catch((error) => console.error('Ошибка при удалении статусов:', error));
      closeModal()
  };
  // Архивирование диалога
  const handleArchiveDialog = () => {
    if (!chatID) return; // Проверь, что chatID существует
    
    dispatch(archiveDialog({ chatId: chatID }))// передаем chatId
      .unwrap()
      .then(() => {
        if (phoneNumber) {
          dispatch(getDialogs({ phoneNumber })); // Обновляем диалоги после архивирования
        }
      })
      .catch((error) => console.error('Ошибка при архивировании диалога:', error));
      closeModal()
  };
 
  return (
    <ModalBackDropStyled>
      <div className={`backdrop ${toggleUserDropCont()}`} onClick={(e) => e.stopPropagation()}>
        <div className="con-status-overflow">
        <div style={{ display: "flex", alignItems: "center", marginBottom: "10px", gap: "5px" }}>
        <input
          
          type="checkbox"
          checked={selectedStatuses.length === statuses.length && statuses.length > 0}
          onChange={(e) => {
            if (e.target.checked) {
              setSelectedStatuses(statuses.map((s) => s.id));
            } else {
              setSelectedStatuses([]);
            }
          }}
          style={{
            width: "16px",
            height: "16px",
            cursor: "pointer"
          }}
        />
        <span style={{ fontSize: "14px" }}>Выделить все</span>
      </div>
      {statuses.map((status) => (
                <div className="conStatus" key={status.id}>
                  <label style={{ display: "flex", alignItems: "center" }}>
                    
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "5px",
                        padding: "10px 10px",
                        backgroundColor: status.color, // Фон по цвету статуса
                        color: "#fff", // Белый текст
                        borderRadius: "20px", // Закругленные углы
                        boxShadow: "0 2px 5px rgba(0, 0, 0, 0.2)", // Тень для лучшего контраста
                        fontWeight: "400", 
                        width: "100%"
                      }}
                    >
                      <input
                      type="checkbox"
                      className="checkbox"
                      checked={selectedStatuses.includes(status.id)}
                      onChange={() => handleCheckboxChange(status.id)}
                    />
                      {status.status}
                    </div>
                  </label>
                </div>
              ))}
        </div>
        
        <div>
          
        </div>
        <div className="con-btn-status">
            <button type="button" className="btnApplyStatus" onClick={handleApplyStatuses}>
            Применить статусы
          </button>

          <button type="button" className="btnRemoveStatus" onClick={handleRemoveStatuses}>
            Удалить статусы
          </button>
          <button type="button" className="btnArchiveDialog" onClick={handleArchiveDialog}>Архивировать Диалог</button>
        </div>
        
      </div>
    </ModalBackDropStyled>
  );
};
