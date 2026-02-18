import styled from 'styled-components';

export const BtnInfoContainer = styled.div`
    display: flex;
    flex-direction: column;
    position: relative;

.con-btn {
    display: flex;
    flex-direction: column; /* Выравнивание кнопок по горизонтали */
    gap: 32px;
    
}

.con-btn{
    margin-left: auto;
    display: flex;
    /* gap: 10px; */
    margin: 0;
}

.con-block-btn{
    padding: 10px;
    display: flex;
    /* margin-top: 48px; */
    justify-content: center;
    align-items: center;
}

.icons {
    display: flex;
    align-items: center;
    justify-content: center;
}

.icons button {
    background: transparent; /* Прозрачный фон */
    border: none; /* Убираем стандартную рамку */
    padding: 10px; /* Отступ для кнопки */
    display: flex; /* Центрирование содержимого */
    justify-content: center; /* Центрируем иконки */
    align-items: center; /* Вертикальное центрирование иконок */
    border-radius: 10px; /* Скругленные углы */
    transition: background-color 0.3s, transform 0.2s; /* Плавные переходы для фона и трансформации */
}

.icons button:hover {
    cursor: pointer; /* Указатель при наведении */
    background-color: rgba(195, 195, 195, 0.2); /* Легкий фон при наведении */
}

.icons svg {
    /* fill: ${p => p.theme.color.iconColor}; Цвет иконки */
    stroke: ${p => p.theme.color.iconColor}; /* Цвет обводки иконки */
    width: 25px;
    height: 25px;
    transition: transform 0.2s ease-in-out, fill 0.5s ease-in-out, stroke 0.5s ease-in-out; /* Плавные переходы для масштабирования, цвета и обводки */
}

.icons svg:hover {
    transform: scale(1.1); /* Увеличение иконки при наведении */
    fill: #B5D6FB;
    stroke: #B5D6FB; /* Цвет обводки при наведении */
}

.dropdown-menu {
  position: absolute;
  bottom: 50%; /* подгони под свою иконку */
  left: 130%;
  background-color: #fff;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  border-radius: 10px;
  padding: 10px;
  z-index: 100;
  min-width: 160px;
}

.dropdown-menu button {
  background: none;
  border: none;
  padding: 8px 12px;
  width: 100%;
  text-align: left;
  cursor: pointer;
  font-size: 14px;
}

.dropdown-menu button:hover {
  background-color: #f2f2f2;
}
`