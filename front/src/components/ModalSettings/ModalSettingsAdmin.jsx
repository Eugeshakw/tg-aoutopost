import React, { useEffect } from "react";
import { useDispatch } from "react-redux";
import { fetchUsers, createUser, deleteUser } from "../../redux/Auth/auth-operation";
import { resetNewUserForm, updateNewUserField } from "../../redux/Auth/auth-slice";
import { useAuth } from "../../hooks/useAuth";
import Input from "../../ui/Input/Input";
import Button from "../../ui/Button/Button";
import ButtonRemove from '../../ui/Button/ButtonRemove';
import './ModalSettings.css';

const ModalSettingsAdmin = () => {
    const { isnameNewUser, ispasswordNewUser, isAllUsersAdmin } = useAuth();
    const dispatch = useDispatch();

    useEffect(() => {
        dispatch(fetchUsers());
        dispatch(resetNewUserForm());
    }, [dispatch]);

    const handleAddUser = async (e) => {
        e.preventDefault();
        const user = { username: isnameNewUser, password: ispasswordNewUser };

        // Проверка на существование пользователя
        const userExists = isAllUsersAdmin.some(existingUser => existingUser.username === user.username);
        if (userExists) {
            alert("Пользователь с таким именем уже существует.");
            return;
        }

        try {
            await dispatch(createUser(user)).unwrap(); // Развернуть действие для обработки успешного/неуспешного результата
            dispatch(resetNewUserForm());
        } catch (error) {
            console.error('Error adding user:', error.message);
            alert(`Ошибка при добавлении пользователя: ${error.message}`); // Отображение сообщения об ошибке
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        dispatch(updateNewUserField({ field: name, value }));
    };

    const handleDeleteUser = (username) => {
        dispatch(deleteUser(username));
    };

    return (
        <>
            <div>
                <div className="users__list">
                    {isAllUsersAdmin.map(user => (
                        <div key={user.username} className="users__item list__item">
                            <div className="user__info">
                                <h1 className="user__title">{user.username}</h1>
                            </div>
                            <div className="user__edit">
                                <ButtonRemove onClick={() => handleDeleteUser(user.username)} />
                            </div>
                        </div>
                    ))}
                </div> {/* Закрытие блока users__list */}

                <form className="users__add" onSubmit={handleAddUser}>
                    <Input
                        type="text"
                        name="username"
                        placeholder="Введите username нового пользователя"
                        value={isnameNewUser || ''}
                        onChange={handleInputChange}
                    />
                    <Input
                        type="password"
                        name="password"
                        placeholder="Введите пароль нового пользователя"
                        value={ispasswordNewUser || ''}
                        onChange={handleInputChange}
                    />
                    <button type="submit" className="buttonsub">Добавить пользователя</button>
                </form>
            </div>
        </>
    );
};

export default ModalSettingsAdmin;
