import styled from 'styled-components';

export const ChatlistContainer = styled.div`
/* flex: 1; */
display: flex;
flex-direction: column;
/* height: 100%; */
/* overflow: auto; */
background: #b5d6fb;
/* background-color: #fff; */
/* overflow: hidden; */
/* max-height: 700px; */

  &::-webkit-scrollbar {
    width: 5px; 
  }

  &::-webkit-scrollbar-track {
    background: #f1f1f1; 
  }

  &::-webkit-scrollbar-thumb {
    background: #888; 
    border-radius: 10px; 
  }

  &::-webkit-scrollbar-thumb:hover {
    background: #555; 
  }


.chat-list {
  /* width: 100%;
  height: 50px; */
  padding: 10px;
  /* background-color: #FFFFFF; */
  border-bottom: 1px solid rgba(0, 0, 0, 0.1);
  transition: background-color 0.3s ease; 
  display: flex;
  align-items: center;
  gap: 10px;
  position: relative; 
  border-radius: 15px;
  /* overflow: hidden; */
  cursor: pointer;
  
}
 

.chat-list-content {
  display: flex;
  align-items: center;
  gap: 10px;
  z-index: 1;
}

.chat-list-background {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(255, 255, 180, 0.5);
  filter: brightness(1.2) contrast(1);
  z-index: 0;
  transition: opacity 0.3s ease;
  opacity: 0;
  pointer-events: none; 
}

.chat-list:hover .chat-list-background  {
  opacity: 1; 
}

.chat-list:hover .chat-message:hover{
  cursor: pointer;
  color: rgba(0, 0, 0, 0.9);
}

.chat-message{
    color: rgba(0, 0, 0, 0.6);

}
.con-editStatus{
  position: absolute;
  top: 5%;
  right: 10%;
 
  
}
.par-dialogs {
  font-family: 'Roboto', sans-serif;
  font-size: 16px;
  color: #333;
  line-height: 1.5;
  padding: 30px 10px 10px 10px;
}

.ownerAcc {
  font-size: 14px; /* Размер шрифта */
  font-weight: 500; /* Жирный текст */
  color: #333; /* Цвет текста */
  margin: 0; /* Убираем отступы */
  padding: 0; /* Убираем внутренние отступы */
  display: inline-block; /* Отображение в одной строке */
  line-height: 1.5; /* Высота строки */
}
.inner-tittle-name{
  display: flex;
    gap: 10px;
    align-items: center;

    
}
.inner-tittle-name span {
    font-family: "Roboto", sans-serif;
    font-weight: 500;
    font-size: 18px;
    color: #000;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 150px;
}

.unread-count {
  position: absolute;
  right: 10px;
  background-color: red; /* Красный фон */
  color: white; /* Белый цвет текста */
  border-radius: 50%; /* Делаем элемент кругом */
  width: 20px; /* Ширина */
  height: 20px; /* Высота */
  display: flex; /* Используем flex для выравнивания */
  justify-content: center; /* Центровка текста по горизонтали */
  align-items: center; /* Центровка текста по вертикали */
  font-size: 12px; /* Размер шрифта */
  font-weight: bold; /* Жирный шрифт */
}
.conSelectCheckbox {
    display: flex;
    /* align-items: center; */
    position: absolute;
    top: 50%;
    bottom: 50%;
    right: -10%;
}

.custom-checkbox {
  display: inline-flex;
  align-items: center;
  cursor: pointer;
  position: relative;
}

.custom-checkbox input[type="checkbox"] {
  display: none;
}

.checkbox-custom {
  width: 20px;
  height: 20px;
  border: 2px solid #4caf50;
  
  border-radius: 4px;
  transition: background-color 0.2s ease;
  position: relative;
}

.custom-checkbox input[type="checkbox"]:checked + .checkbox-custom {
  background-color: #4caf50;
}

.checkbox-custom::after {
  content: "";
  position: absolute;
  top: 50%;
  left: 50%;
  width: 10px;
  height: 6px;
  border: solid white;
  border-width: 0 2px 2px 0;
  transform: translate(-50%, -50%) rotate(45deg);
  opacity: 0;
  transition: opacity 0.2s ease;
}

.custom-checkbox input[type="checkbox"]:checked + .checkbox-custom::after {
  opacity: 1;
}
.empty-dialogs {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 60vh;
    text-align: center;
    animation: fadeIn 0.4s ease-in-out;
  }
  
  .empty-content {
    background: #f5f5f5;
    padding: 30px 20px;
    border-radius: 16px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.1);
    font-size: 18px;
    color: #666;
  }
  
  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
  }
`
