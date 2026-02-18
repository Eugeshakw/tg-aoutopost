import { AcordionBoxMessage } from './SendModalAccordionMessages.style';
import { isSelectedCheckbox, updateDialogs } from "../../../redux/dialogs/dialogs-slice";
import { sendChatMessage } from '../../../redux/dialogs/dialogs-operations';
import { ModalTemplate } from './ModalTemplate/ModalTemplate';
import { useDispatch, useSelector } from 'react-redux';
import { forwardRef, useState } from 'react';

export const SendModalAccordionMessages = forwardRef(({sendMessage}, ref) => {
    const dispatch = useDispatch();
    const selectedDialogIds = useSelector((state) => state.dialogs.selectedBlockChats);
    const phoneNumber = useSelector((state) => state.accounts.phoneNumber);
    const [message, setMessage] = useState('');

    const handleMessageChange = (e) => {
        setMessage(e.target.value);
    };

    const handleClickCheckChats = () => {
        dispatch(isSelectedCheckbox());
    };

    const handleSendAllChats = async () => {
        if (!message.trim()) {
            alert('Пожалуйста, введите сообщение');
            return;
        }

        // Логируем, какие чаты были выбраны
        // console.log("Выбранные чаты:", selectedDialogIds);

        // Отправляем сообщение в каждый выбранный чат
        for (const chatId of selectedDialogIds) {
            try {
                await dispatch(sendChatMessage({ phoneNumber, chatId, message }));

                // Обновляем диалоги с последним сообщением
                const date = new Date().toISOString(); // Текущая дата
                dispatch(updateDialogs({
                    chat_id: chatId,
                    message_id: Date.now(), // Используем уникальный ID для сообщения
                    message_text: message,
                    date,
                    sender_name: phoneNumber,
                    isSentMessage: true,
                    isUnread: false, // Сообщение отправлено, поэтому оно прочитано
                }));

                // console.log(`Сообщение отправлено в чат с ID: ${chatId}`);
            } catch (error) {
                // console.error(`Ошибка при отправке сообщения в чат с ID: ${chatId}`, error);
            }
        }
    };

    return (
        <AcordionBoxMessage>
            <div className="accordion-item" ref={sendMessage}>
                <div className="accordion-header">
                    <ModalTemplate setMessage={setMessage} /> {/* Передаем setMessage */}
                </div>
                <div className="accordion-body">
                    <div className="input-container">
                        <textarea
                            className="message-input"
                            placeholder="Введите ваше сообщение..."
                            value={message}
                            onChange={handleMessageChange} // Обработчик изменения текста
                        />
                    </div>
                    <div className="button-container">
                        <button className="select-chats-button" onClick={handleClickCheckChats}>Выбрать чаты</button>
                        <button className="send-message-button" onClick={handleSendAllChats}>Отправить</button>
                    </div>
                </div>
            </div>
        </AcordionBoxMessage>
    );
});