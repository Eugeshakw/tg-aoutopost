import React from 'react';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faGears, faRightFromBracket } from "@fortawesome/free-solid-svg-icons";
import {ReactComponent as SettingsBtn} from '../../../images/icon/SettingBtn.svg';
import {ReactComponent as ExitBtn} from '../../../images/icon/ExitBtn.svg';
import classes from "./SettingsBtn.module.css";
import { useDispatch } from 'react-redux'; 
import { userLogout } from '../../../redux/Auth/auth-slice'; 
import {setAccountLogout} from '../../../redux/Account/account-slice';
import { logoutUser } from '../../../redux/Auth/auth-operation';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth'; 
import { useModal } from '../../../hooks/useModal';
import { setLogoutUser } from '../../../redux/dialogs/dialogs-slice';
import { openModalSettings } from '../../../redux/modal/modal-slice';

export const SettingBtn = () => {
    const { isSelectLoggedIn, istokenLoggedIn } = useAuth();
    const { isOpenShowModalSettings } = useModal();

    
    const dispatch = useDispatch(); 
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            const token = localStorage.getItem("access_token");
            if (token) {
                // Выполнение выхода
                await dispatch(logoutUser(token)); // Передача токена в logoutUser
            }

            // Если выход успешен, выполните дальнейшие действия
            dispatch(userLogout());
            localStorage.removeItem("access_token");
            dispatch(setAccountLogout());
            dispatch(setLogoutUser());
            navigate('/'); 
        } catch (error) {
            // console.error("Ошибка при выходе:", error);
            // Вы можете уведомить пользователя об ошибке
        }
    }
    const handleOpenSettings = () => {
        dispatch(openModalSettings()); 
    };

    return (
        <div className={classes.sidebar__footer}>
            <button className={classes.settings} title="Настройки" onClick={handleOpenSettings}>
                <SettingsBtn/>
            </button>
            <button className={classes.settings} title="Выйти" onClick={handleLogout}>
                <ExitBtn/>
            </button>
        </div>
    )
};