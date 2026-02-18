import React from 'react';
import { useDispatch } from 'react-redux';
import { login } from '../redux/Auth/auth-operation';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import clasess from './loginStyle.module.css';
import { Container } from '../components/container/Container.styled';
import { ToastContainer, toast } from 'react-toastify';

import 'react-toastify/dist/ReactToastify.css';

const Login = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { isLoadingAuth, isErrorAuth, isSelectLoggedIn } = useAuth();
    
    

    const handleSubmit = async (e) => {
        e.preventDefault();
        const username = e.target.username.value;
        const password = e.target.password.value;

        // Отправляем действие для авторизации
        try {
            await dispatch(login({ username, password })).unwrap();
            toast.success('Login success');
            // Перенаправляем, если авторизация успешна
            if (isSelectLoggedIn) {
                navigate('/signin');
            }
        } catch (error) {
            // Обработка ошибок здесь, если это необходимо
            toast.error("Неправильный логин или пароль")
        }
    };

    return (
    <Container>
    <div className={clasess.loginPage}>
        <div className={clasess.loginWrapper}>
            <h2 className={clasess.loginHeader}>Sign In</h2>
            <div className={clasess.loginForm}>
                <form onSubmit={handleSubmit}>
                    <input
                        name="username"
                        type="text"
                        placeholder="Username"
                        className={clasess.login}
                        autoComplete="username"
                    />
                    
                    <input
                        name="password"
                        type="password"
                        placeholder="Password"
                        className={clasess.login}
                        autoComplete="current-password"
                    />

                    <input
                        type="submit"
                        value="Sign In"
                        className={clasess.loginSubmit}
                        disabled={isLoadingAuth}
                    />
                </form>
                {isErrorAuth && <p className={clasess.loginError}>{<ToastContainer/> || 'Произошла ошибка при входе.'}</p>}
            </div>
        </div>
    </div>
    <ToastContainer/>
    </Container>
        
    );
}

export default Login;