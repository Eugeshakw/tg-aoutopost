import  styled  from "styled-components";


export const ModalBackDropStyled = styled.div`
    
    .backdrop {
    width: 50%;
    background: #fff; /* Полупрозрачный черный фон */
    position: absolute;
    top: 0;
    right: 0;
    padding: 15px; /* Увеличенный отступ для лучшего визуального восприятия */
    border-radius: 15px;
    visibility: hidden;
    opacity: 0;
    transition: visibility 0s, opacity 0.3s ease-in-out; /* Плавный переход */
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.5); /* Тень для глубины */
}
.btnRemoveStatus {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 10px;
  width: 100%;
  border-radius: 20px;
  background-color: inherit;
  color: #000;
  border: 1px solid #578cc7;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
  cursor: pointer;

  font-family: "Roboto", sans-serif;
  font-weight: 400;
  font-size: 14px;

  transition: 
    background-color 0.3s ease,
    color 0.3s ease,
    transform 0.3s ease;
}
.btnApplyStatus {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 10px;
  border-radius: 20px;
  background-color: #676767;
  color: #578cc7;
  border: 2px solid #676767;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
  cursor: pointer;
  transition: 
    background-color 0.3s ease,
    color 0.3s ease,
    transform 0.3s ease;

    font-family: "Roboto", sans-serif;
    font-weight: 400;
    font-size: 14px;
    color: #fff;
}

.btnApplyStatus:hover {
  background-color: transparent;
  color: #676767;
  transform: scale(0.95);
}

.btnRemoveStatus:hover {
  background-color: #578cc7;
  color: #fff;
  transform: scale(0.95);
}

.statusesDrop {
    border-radius: 10px;
    width: 100%;
    background-color: white; /* Цвет фона для элементов внутри */
    padding: 10px; /* Отступы внутри контейнера */
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.2); /* Тень для статусов */
    cursor: pointer; 
    transition: transform 0.3s ease;
}
.statusesDrop:hover {
    transform: scale(0.95);    /* Уменьшаем кнопку на 5% при наведении */
}

.conStatus:not(:last-child) {
    margin-bottom: 10px; /* Отступ между статусами */
}

.backdrop-visible {
    display: block; /* Дисплей блок для видимости */
    visibility: visible; /* Делаем видимым */
    opacity: 1; /* Полная непрозрачность */
    z-index: 999; /* Поверх других элементов */
}
.checkbox {
  appearance: none;
  -webkit-appearance: none;
  background-color: #fff;
  margin: 0;
  width: 20px;
  height: 20px;
  border: 2px solid black;
  border-radius: 50%; /* Круглый */
  display: grid;
  place-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
}

.checkbox:checked::before {
  content: "";
  width: 10px;
  height: 10px;
  border-radius: 50%; /* Внутренний круг при выборе */
  background-color: black;
}
.btnArchiveDialog {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 10px 20px;
  border-radius: 20px;
  background-color: #578cc7;
  color: #fff;
  border: 1px solid #578cc7;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
  cursor: pointer;

  font-family: "Roboto", sans-serif;
  font-weight: 400;
  font-size: 14px;

  transition: 
    background-color 0.3s ease,
    color 0.3s ease,
    transform 0.3s ease;
}

.btnArchiveDialog:hover {
  background-color: transparent;
  color: #578cc7;
  transform: scale(0.95);
}
.con-btn-status{
    display: flex;
    flex-direction: column;
    gap: 5px;
}
.con-status-overflow {
  max-height: 150px; /* или другая высота по дизайну */
  overflow-y: auto;
  margin-bottom: 20px; /* чтобы кнопки не прилипали */
}
    
`