import styled from "styled-components";

export const Template = styled.div`
  display: flex;
  flex-wrap: nowrap; /* Отключаем перенос элементов на новую строку */
  overflow-x: auto; /* Добавляем горизонтальную прокрутку, если элементы не помещаются */
  padding: 10px 20px;
  gap: 10px; /* Отступ между кнопками-шаблонами */
  
  .template-item {
    flex-shrink: 0; /* Запрещаем сжать элементы, чтобы они оставались одной ширины */
  }

  .btn-template {
    padding: 10px 20px;
    background-color: #b5d6fb;
    color: white;
    border: none;
    border-radius: 20px;
    cursor: pointer;
    transition: background-color 0.3s;

    &:hover {
      background-color: #0056b3;
    }
  }
`;