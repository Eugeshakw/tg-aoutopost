import styled from "styled-components";

export const SideBarCon = styled.div`
    /* width: 6%; */
    /* height: 100vh; */
    padding: 10px;
    background: #79aae0;
    border-right: 1px solid #000;
    display: flex;
    flex-direction: column;
    justify-content: space-between; /* Основной контейнер также должен быть flex */

    .con-sidebar-settings {
        display: flex;
        flex-direction: column; /* Упорядочить кнопки вертикально */
         /* Сдвигает блок вниз */
        
        
         /* Отступ от нижнего края */
    }
`;