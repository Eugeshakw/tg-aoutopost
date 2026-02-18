import styled from 'styled-components';
import { useSelector } from 'react-redux';



export const UserinfoContainer = styled.div`

/* display: column; */
/* justify-content: center;  */
/* background-color: #FFF; */
/* border-radius: ${p => p.theme.border.radius10px}; */
/* border-bottom: 1px solid #c3c3c3; */

    /* display: flex; */
    align-items: center;
    gap: 10px;
    padding: 30px 10px 10px 10px;
    justify-content: center;
    background: #b5d6fb;

.userName{
    font-size: 30px;
    
}
.user{
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 30px;
}
.userAvatar{
   
    /* border: 1px solid #000000; */
    border-radius: 50%;

}



.con-status {
    display: flex;
    justify-content: center;
    align-items: center;
    
}

.inner-conStatus {
    display: flex;
    justify-content: center;
    align-items: center;
    position: relative;
}

.btn-status {
    padding: 5px 20px;
    overflow: hidden; 
    border: none;
    border-radius: 20px; /* Закругленные края */
    cursor: pointer;
    transition: background-color 0.3s ease;
    transition: transform 0.3s, box-shadow 0.3s;
}

.btn-status:hover {
    transform: scale(1.05);    
    box-shadow: 0 0 20px rgba(0, 86, 179, 0.5);
}

.con-status-owerflow {
  display: flex;
  gap: 12px;
  overflow-x: auto; /* Используем прокрутку по горизонтали */
  overflow-y: hidden; /* Отключаем вертикальную прокрутку */
  scrollbar-width: thin; /* Для Firefox: делает скролл тонким */
  scrollbar-color: #888 #f1f1f1; /* Для Firefox: цвет ползунка и фона */
  padding: 5px;
  background: #b5d6fb;
  white-space: nowrap; /* Чтобы элементы располагались в одну строку и можно было скроллить */

  /* Для Webkit-браузеров */
  &::-webkit-scrollbar {
    height: 8px; /* Для горизонтального скроллбара */
    width: 8px; /* Для вертикального скроллбара */
  }

  &::-webkit-scrollbar-track {
    background: #f1f1f1; /* Цвет фона скроллбара */
  }

  &::-webkit-scrollbar-thumb {
    background: #888; /* Цвет ползунка */
    border-radius: 10px; /* Скруглённые углы */
  }

  &::-webkit-scrollbar-thumb:hover {
    background: #555; /* Цвет ползунка при наведении */
  }

  /* Убираем стрелки на скролле */
  &::-webkit-scrollbar-button {
    display: none;
  }
  /* Убираем стрелки на скролле */
  &::-webkit-scrollbar-button {
    display: none;
  }
}



.con-status {
    display: inline-block; /* Элементы располагаются в линию */
    
}


`

