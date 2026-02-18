import styles from './ChatHeaderStyle.module.css';

export const ChatHeaderModalAccordion = ({ onBlockUser, onUnblockUser, handleCheckBoxMessage }) => {
  return (
    <div className={styles.accordion}>
      <div className={styles['accordion-item']}>
        <button type="button" className={styles['accordion-header']} onClick={onBlockUser}>
          Заблокировать пользователя
        </button>
        <div className={styles['accordion-content']}>
          <p>Пользователь заблокирован.</p>
        </div>
      </div>

      <div className={styles['accordion-item']}>
        <button type="button" className={styles['accordion-header']} onClick={onUnblockUser}>
          Разблокировать пользователя 
        </button>
        <div className={styles['accordion-content']}>
          <p>Уведомления отключены.</p>
        </div>
        <div>
          <button type='button' className={styles['accordion-header']} onClick={handleCheckBoxMessage}>
            Выделить сообщения
          </button>
        </div>
      </div>
    </div>
  );
};