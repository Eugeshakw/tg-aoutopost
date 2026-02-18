import classes from './AccItem.module.css';

export const AccItemAllChats = ({isSelected, acc, handleSelectAllChats}) => {
   
   
   
   

    return(
    <>
    <div className={`${classes.acc__item} ${isSelected ? classes.selected : ''}`} onClick={handleSelectAllChats}>
      <div className={classes.acc__allChats}>
        {/* <img src={``} alt="avatar" className={classes.acc__img} /> */}
        {/* <div className={classes.allChatsBtn}></div> */}
      </div>
      {/* <div className={classes.acc__counter}>{''}</div> */}
    </div>
    </>
    )
}