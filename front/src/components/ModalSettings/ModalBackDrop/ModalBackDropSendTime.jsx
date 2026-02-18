import React, { useState } from 'react';
import styles from './ModalBackDropSentTime.module.css'; // Импортируем стили для всплывающего окна

export const ModalBackDropSentTime = ({ onClose, onSelectDelay }) => {
  return (
    <div className={styles.tooltip}>
      <h2 className={styles.title}>Выберите время отправки сообщения:</h2>
      <button className={styles.button} onClick={() => onSelectDelay(5000)}>5 секунд</button>
      <button className={styles.button} onClick={() => onSelectDelay(10000)}>10 секунд</button>
      <button className={styles.button} onClick={() => onSelectDelay(30000)}>30 секунд</button>
      <button className={styles.button} onClick={() => onSelectDelay(60000)}>1 минута</button>
      <button className={styles.button} onClick={onClose}>Закрыть</button>
    </div>
  );
}