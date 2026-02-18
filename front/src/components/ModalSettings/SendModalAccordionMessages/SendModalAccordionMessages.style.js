import styled from 'styled-components';

export const AcordionBoxMessage = styled.div`
  width: 100%;
  max-width: 500px;
  margin: 20px auto;

  .accordion-item {
    border: 1px solid #ddd;
    border-radius: 8px;
    overflow: hidden;
    background-color: #fff;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  }

  .accordion-header {
    
    /* padding: 10px 20px; */
    text-align: center;
    color: white;
  }

  .accordion-button {
    background-color: transparent;
    color: white;
    font-size: 1.2rem;
    border: none;
    width: 100%;
    cursor: pointer;
    text-align: center;
  }

  .accordion-button:hover {
    background-color: #0056b3;
  }

  /* Стили для тела аккордеона */
  .accordion-body {
    padding: 10px 20px 20px 20px;
    display: flex;
    flex-direction: column;
    gap: 15px;
  }

  /* Стили для поля ввода сообщения */
  .input-container {
    display: flex;
    justify-content: center;
  }

  .message-input {
    width: 100%;
    height: 100px;
    padding: 10px;
    border: 1px solid #000;
    border-radius: 20px;
    font-size: 1rem;
    resize: none;
    outline: none;
    transition: border-color 0.3s;
  }

  .message-input:focus {
    border-color: #007bff;
  }

  /* Стили для кнопок */
  .button-container {
    display: flex;
    justify-content: space-between;
  }

  .select-chats-button,
  .send-message-button {
    padding: 10px 20px;
    font-size: 1rem;
    border-radius: 8px;
    cursor: pointer;
    width: 45%;
    text-align: center;
    border: none;
  }

  .select-chats-button {
  background-color: #578cc7;
  color: #fff;
  border: 2px solid #578cc7;
  border-radius: 20px;
  padding: 10px 16px;

  font-family: "Roboto", sans-serif;
  font-weight: 600;
  font-size: 16px;
  cursor: pointer;

  transition: 
    background-color 0.3s ease,
    color 0.3s ease,
    transform 0.2s ease;
}

.select-chats-button:hover {
  background-color: #ffffff;
  color: #578cc7;
  transform: scale(1.03);
}

.send-message-button {
  background-color: #578cc7;
  color: #fff;
  border: 2px solid #578cc7;
  border-radius: 20px;
  padding: 10px 16px;

  font-family: "Roboto", sans-serif;
  font-weight: 600;
  font-size: 16px;
  cursor: pointer;

  transition: 
    background-color 0.3s ease,
    color 0.3s ease,
    transform 0.2s ease;
}

.send-message-button:hover {
  background-color: #ffffff;
  color: #578cc7;
  transform: scale(1.03);
}
`;