import styled from "styled-components";

export const Accordion = styled.div`
  border: 1px solid #ddd;
  border-radius: 8px;
  width: 100%;
  max-width: 400px;
  margin: 20px auto;
  background-color: #fff;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;

  .accordionHeader {
    padding: 15px;
    font-size: 18px;
    font-weight: bold;
    background-color: #f7f7f7;
    cursor: pointer;
    border-bottom: 1px solid #ddd;
    text-align: center;
    transition: background-color 0.3s ease;
  }

  .accordionHeader:hover {
    background-color: #eaeaea;
  }

  .accordionBody {
    padding: 15px;
    max-height: 300px;
    overflow-y: auto;
  }
`;

export const ChatItem = styled.li`
  display: flex;
  align-items: center;
  padding: 10px;
  font-size: 16px;
  cursor: pointer;
  border-bottom: 1px solid #f0f0f0;
  transition: background-color 0.3s ease, padding-left 0.3s ease;

  label {
    display: flex;
    align-items: center;
    gap: 10px; /* Отступ между чекбоксом и текстом */
    width: 100%;
    cursor: pointer;
  }

  input[type="checkbox"] {
    width: 18px;
    height: 18px;
    cursor: pointer;
  }

  span {
    flex-grow: 1;
  }

  &:hover {
    background-color: #f0f0f0;
    padding-left: 15px;
  }
`;

export const Button = styled.button`
  display: block;
  width: 100%;
  padding: 10px;
  font-size: 16px;
  background-color: #007bff;
  color: #fff;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: background-color 0.3s ease;
  margin-top: 20px;

  &:hover {
    background-color: #0056b3;
  }
`;



  
  