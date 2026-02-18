import React, { useEffect, useState } from 'react';
import ButtonRemove from "../../ui/Button/ButtonRemove";
import ButtonEdit from "../../ui/Button/ButtonEdit";
import Input from "../../ui/Input/Input";
import Button from "../../ui/Button/Button";
import { ColorPicker } from 'antd';
import { updateAllChats } from "../../redux/statuses/statuses-slice";
// import Loader from "../ui/Loader";
import {
  getStatuses,
  addStatus,
  deleteStatus,
  editStatus,
} from '../../redux/statuses/statuses-operations';
import {getDialogs} from '../../redux/dialogs/dialogs-operations'
import { useDispatch, useSelector } from 'react-redux';

const ModalSettingsStatuses = () => {
  const dispatch = useDispatch();
  const phoneNumber = useSelector((state) => state.accounts.accounts[0]?.phone_number);
  // Локальные состояния для добавления/редактирования статусов
  const [newStatus, setNewStatus] = useState({ status: '', color: '#1677ff' });
  const [currentStatusId, setCurrentStatusId] = useState(null);
  
  // Данные из Redux
  const statuses = useSelector((state) => state.statuses.statuses); 
  const isLoading = useSelector((state) => state.statuses.loading); 

  // Загружаем статусы при монтировании компонента
  useEffect(() => {
    dispatch(getStatuses());
  }, [dispatch]);

  // Обработчик добавления/редактирования статуса
  const handleAddOrEditStatus = (e) => {
    e.preventDefault(); // предотвратить стандартное поведение формы
    if (currentStatusId) {
      // Если есть ID текущего статуса, то редактируем его
      dispatch(editStatus({ statusId: currentStatusId, updatedStatus: newStatus }))
        .then(() => {
          // После редактирования статуса получаем обновленные данные
          dispatch(getStatuses());
        });
    } else {
      // Если нет, то добавляем новый статус
      dispatch(addStatus(newStatus))
        .then(() => {
          // После добавления статуса получаем обновленные данные
          dispatch(getStatuses());
        });
    }
    setNewStatus({ status: '', color: '' });
    setCurrentStatusId(null);
  }

  // Обработчик для редактирования статуса
  const handleEditStatus = (status) => {
    
    setCurrentStatusId(status.id);
    setNewStatus({ status: status.status, color: status.color });
  };
 
  const handleColorChange = (color, hex) => {
    setNewStatus({ ...newStatus, color: hex });
};
  // Обработчик для удаления статуса
  const handleDeleteStatus = (statusId) => {
    

    dispatch(deleteStatus(statusId));
    dispatch(updateAllChats())
    
    if (phoneNumber) {
      dispatch(getDialogs({ phoneNumber }));
    }
  };

  return (
    <div className="modal__content">
      <div className="statuses__list">
        <div className="status__head">
          <h1>Название</h1>
          <h1>Цвет и количество</h1>
          <h1 style={{ marginLeft: 25 }}>Изменить</h1>
        </div>
        {isLoading ? (
          <div style={{ display: "flex", justifyContent: "center" }}>
            {/* Тут можно вставить ваш Loader */}
            Загрузка...
          </div>
        ) : (
          <div>
            {statuses.map((item) => (
              <div className="status__item list__item" key={item.id}>
                <div className="status__info">
                  <div className="status__text">
                    <span>{item.status}</span>
                  </div>
                  <div className="status_col">
                    <span
                      style={{
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        width: "30px",
                        height: "30px",
                        borderRadius: "50%",
                        backgroundColor: item.color,
                      }}
                    >
                      <p className="status__cou">{item.count}</p>
                    </span>
                  </div>
                  <div className="status__edit">
                    <ButtonRemove onClick={() => handleDeleteStatus(item.id)}>Удалить</ButtonRemove>
                    <ButtonEdit onClick={() => handleEditStatus(item)}>Изменить</ButtonEdit>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <form className="statuses__add" onSubmit={(e)=> e.preventDefault()}>
        <Input
          type="text"
          placeholder="Введите название статуса"
          value={newStatus.status}
          onChange={(e) => setNewStatus({ ...newStatus, status: e.target.value })}
        />
        <div className="statuses__color">
        <div>
            <span>Цвет статуса:</span>
            <ColorPicker
              color={newStatus.color}
              onChange={handleColorChange}
              style={{ marginTop: 10 }}
            />
          </div>
          <button type="submit" className='btn-status-submit' onClick={handleAddOrEditStatus}>{currentStatusId ? 'Обновить статус' : 'Добавить статус'}</button>
        </div>
      </form>
    </div>
  );
};

export default ModalSettingsStatuses;