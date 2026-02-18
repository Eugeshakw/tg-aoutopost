import styled from 'styled-components';




export const ChatContainer = styled.div`
    
/* flex: 2; */
    height: 100dvh;
    width: 100%;
    display: flex;
    flex-direction: column;
    

.iconsContainer{
    display: flex;
    align-items: center;
    gap: 10px;
}
.chatBtn svg{
    width: 25px;
    height: 25px;
}
.top{
    position: relative;
    padding: 24px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: #b5d6fb;
    /* border-bottom: 1px solid #17252A; */
}
.name{
    font-weight: 400;
    font-size: 18px;
    color: #0d274c
}
.user{
    display: flex;
    align-items: center;
    gap: 10px;
}
.text{
    display: flex;
    
    /* flex-direction: column; */
    gap: 5px;
}
span{
    font-size: 12px;
    font-weight: 300;
    color: ${p => p.theme.color.fontColor};
    font-family: ${p => p.theme.fontFamily};
}
.isRead{
    /* margin-left: auto; */
}

p{
    font-size: 12px;
    font-weight: 300;
    color: ${p => p.theme.color.fontColor_Grеy};
    font-family: ${p => p.theme.fontFamily};
}
.conAccordion{
    border: 1px solid #ccc;
    border-radius: 5px;
    /* width: 100%; */
    max-width: 400px;
    margin-left: auto;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}
.send-photo-button {
  background-color: #4CAF50; /* Зеленый фон */
  color: white; /* Белый текст */
  border: none; /* Без рамки */
  padding: 10px 20px; /* Отступы */
  font-size: 16px; /* Размер шрифта */
  border-radius: 5px; /* Скругленные углы */
  cursor: pointer; /* Курсор в виде руки */
  transition: background-color 0.3s, transform 0.2s; /* Плавный переход */
}

.send-photo-button:hover {
  background-color: #45a049; /* Темнее фон при наведении */
  transform: scale(1.05); /* Легкое увеличение */
}

/* Стиль для кастомной кнопки для инпута */
.custom-file-button {
    display: flex;
    width: 50px;
    color: white;
    background-color: #007bff;
    border-radius: 5px;
    cursor: pointer;
    align-items: center;
    justify-content: center;
    transition: background-color 0.3s, transform 0.2s;
}


.custom-file-button:hover {
  background-color:rgb(8, 82, 161); /* Темный фон при наведении */
  transform: scale(1.05); /* Легкое увеличение */
}
/* Скрываем стандартное поле ввода файла */
.input-file {
  display: none; /* Скрываем стандартный инпут */
}


.center {
    /* flex: 1; */
    width: 100%;
    padding: 50px;
    display: flex;
    flex-direction: column;
    height: calc(100vh - 13%); /* высота экрана минус высота заголовка */
    overflow-y: auto; /* Добавляет вертикальную прокрутку при необходимости */
    gap: 20px; /* Пространство между сообщениями */
    min-height: 0; /* Разрешает контейнеру уменьшаться */
    /* background-color: #ffff; */

    .message{
        
        max-width: 70%;
        display: flex;
        gap: 20px;
        align-items: center;
        padding: 10px;
        border-radius: 20px;
        
        background-color: #E0F7FA; 
        position: relative;
        word-break: break-word;
        
        p{
                    color: #004D40;
                    font-family: "Roboto", sans-serif;
                    font-weight: 200;
                    font-size: 14px;
                    line-height: 150%;
                    color: #000;
        }

        &.own{
            align-self: flex-end;
                    padding: 10px;
                    border-radius: 20px;
                    background-color: #FFF3E0 ;
                    /* transform: translate(40px, 172px); */
            .texts{
                p{  
                    color: #004D40;
                    font-family: "Roboto", sans-serif;
                    font-weight: 400;
                    max-width: 400px;
                    font-size: 14px;
                    line-height: 150%;
                    color: #000;
                }
            }
        }
    }
  
    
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

}
.bottom-template{
    padding: 10px;
    /* background-color: ${p => p.theme.color.white}; */
    display: flex;
    flex-direction: row; 
    align-items: center; /* Центрируем содержимое по горизонтали */
    gap: 10px;
}
/* Общие стили для контейнера шаблонов */
.template-con {
    display: flex;
    flex-direction: row; 
    align-items: center; /* Центрируем содержимое по горизонтали */
    gap: 10px;
}

/* Стили для каждого элемента шаблона */
.template-item {
    
    width: 100%; /* Ширина элемента шаблона */
    display: flex;
}

/* Стили для кнопки с классом btn-template */
.btn-template {
    background-color:rgb(96, 161, 235); 
    font-family: "Roboto", sans-serif;
    font-weight: 400;
    font-size: 16px;
    color: #000;
    border: none; /* Убираем границу */
    border-radius: 15px; /* Скругленные углы кнопки */
    padding: 10px 16px; /* Внутренние отступы кнопки */
    cursor: pointer; /* Курсор в виде руки при наведении */
    transition: background-color 0.3s ease; /* Плавный переход цвета фона */
}

/* Стили для кнопки с классом btn-template при наведении */
.btn-template:hover {
    background-color: #93c0f5; /* Темнее цвет фона при наведении */
}

/* Стили для кнопки с классом btn-template при активном состоянии */
.btn-template:active {
    background-color: #004080; /* Еще темнее цвет фона при нажатии */
    box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.2); /* Внутренняя тень при нажатии */
}
.con-time-read{
    position: absolute;
    bottom: 0;
    right: 0;
    display: flex;
    align-items: center;
    
    gap: 5px;
    margin-left: auto;
    width: 70px;
}
.bottom{
    padding: 20px;
    display: flex;
    
    align-items: center;
    justify-content: space-between; 
    gap: 20px;
    /* border-top: 1px solid ${p => p.theme.color.grey}; */
    /* background-color: #fff; */

    .emojiContainer svg {
    width: 25px;
    height: 25px;
    }

    .icons{
        display: flex;
        align-items: center;
        gap: 20px;
    }
    .icons svg{
        width: 40px;
        height: 40px;
    }
    @media screen and (max-width: 1440px){
        .icons svg{
        width: 25px;
        height: 25px;
    }
    }

    textarea {
        flex: 1;
        background-color: #b5d6fb;
        /* opacity: 0.5; */
        border: none;
        outline: none;
        color: black;

        border-radius: 20px;
        padding: 20px 24px;
        border-radius: ${p => p.theme.border.radius20px};
        transition: opacity 0.3s ease;
        max-height: 120px;
    }
    textarea:hover{
        opacity: 1;
    }
    .btnMicro svg{
        width: 40px;
        height: 40px;
        fill: #000;

    }
    .btnMicro{
        padding: 5px 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 100%;
        padding: 10px;
        transition: background-color 0.5s ease;
    }

    @media screen and (max-width: 1440px){
        .btnMicro svg{
        width: 25px;
        height: 25px;
    }
    }
    .btnMicro svg:hover {
        fill: #797979;
       
        
        

    }
    
}
    @keyframes pulse {
    0% {
        transform: scale(1);
    }
    50% {
        transform: scale(1.2);
    }
    100% {
        transform: scale(1);
    }
}
    .sendButton{
        display: flex;
        align-items: center;
        justify-content: center;

        /* background-color: rgb(110, 164, 244); */
        padding: 10px;
        border-radius: ${p => p.theme.border.radius_cricle};
        transition: opacity 1s ease;

    }
    .sendButton svg{
        
        height: 40px;
        width: 40px;
    }
    @media screen and (max-width: 1440px){
        .sendButton svg{
        width: 25px;
        height: 25px;
    }

    .sendButton:hover{
        opacity: 0.8;
        
    }
    .imgIconBtn{
        padding: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 100%;
        
        transition: background-color 0.5s ease;

    }
    .imgIconBtn svg{
        /* fill: ${p => p.theme.color.darkGrey} */
    }


    .imgIconBtn svg:hover{
       
        stroke: #797979;
       
    }
    .sendImgIconBtn{
        padding: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 100%;
        height: 40px;
        width: 40px;
        transition: background-color 0.5s ease;
    }
    .sendImgIconBtn svg{
        fill: #000;
    }

    .sendImgIconBtn svg:hover{
        
        fill: #797979;
       /* animation: pulse 1s infinite; */
    }

    .emojiBtn{
        padding: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 100%;
        transition: background-color 0.5s ease;
    }
    .emojiBtn svg{
        fill: #000;
    }
    .emojiBtn svg:hover{
        /* background-color: rgba(128, 128, 128, 0.5);  */
       fill: #797979;
       /* animation: pulse 1s infinite; */
    }
    .emojiContainer{
        position: relative;

        .emojipicker{
            position: absolute;
            bottom: 50px;
            left: 0;

        }

    }
    .chat-textarea {
        resize: none; /* Запрещает изменение размера */
        overflow-y: auto; /* Включает вертикальную прокрутку при необходимости */
        max-height: 150px; /* Ограничивает максимальную высоту */
        width: 100%; /* Можно установить на 100%, чтобы textarea занимала всю ширину */
        padding: 10px; /* Для отступов внутри поля */
        box-sizing: border-box; /* Для учета padding в ширине и высоте */
        font-size: 14px; /* Размер текста */
        line-height: 1.4; /* Межстрочный интервал */
    }
    @media screen and (max-width: 1440px){
        .chat-textarea {
        resize: none; /* Запрещает изменение размера */
        overflow-y: auto; /* Включает вертикальную прокрутку при необходимости */
        max-height: 150px; /* Ограничивает максимальную высоту */
        width: 100%; /* Можно установить на 100%, чтобы textarea занимала всю ширину */
        padding: 5px; /* Для отступов внутри поля */
        box-sizing: border-box; /* Для учета padding в ширине и высоте */
        font-size: 14px; /* Размер текста */
        line-height: 1.4; /* Межстрочный интервал */
    }
    }

}

`