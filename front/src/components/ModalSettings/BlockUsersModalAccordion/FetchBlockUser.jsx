import styles from './blockUsersStyled.module.css'; // Импортируем стили как объект

export const FetchBlockUser = ({ blockUsers }) => {
    // console.dir(blockUsers);
 
    return (
        <div className={styles.conFetchBlockuser}> 
            <div>
                <div>
                    {blockUsers.map((user) => (
                        <div key={user.user_id} id={user.user_id} className={styles.userContainer}>
                            <h2 className={styles.userName}>{user.first_name}</h2>
                            <p className={styles.userUsername}>{user.username}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}