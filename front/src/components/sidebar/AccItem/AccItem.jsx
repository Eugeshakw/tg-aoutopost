import classes from './AccItem.module.css';
import { useEffect } from 'react';

import { useDispatch } from 'react-redux';

export const AccItem = ({ acc, handleSelectAccount, isSelected, unreadChats }) => {
  
  const onSelectAccount = () => {
    handleSelectAccount(acc.phone_number); // Передаем номер телефона
  };
  console.log(acc);
  
  if (!acc) {
    return null; 
  }

  return (
    <div className={`${classes.acc__item} ${isSelected ? classes.selected : ''}`} title={acc.username} onClick={onSelectAccount}>
      <div className={classes.acc__avatar}>
        <img src={`http://185.156.42.147:8000${acc.photo_url}`} alt="avatar" className={classes.acc__img} />
      </div>
      {/* Отображаем счетчик, только если unreadChats больше 0 */}
      {unreadChats > 0 && (
        <div className={`${classes.acc__counter} ${classes.active}`}>
          {unreadChats}
        </div>
      )}
    </div>  
  );
};
