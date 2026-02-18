import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Select } from 'antd';
import { requestCode, addAccount, getAccounts, deleteAccount } from '../../redux/Account/account-operations';
import { updatePhoneNumber, updateProxySettings } from '../../redux/Account/account-slice';
import Input from '../../ui/Input/Input';
import Button from '../../ui/Button/Button';
import ButtonRemove from '../../ui/Button/ButtonRemove';
import Loader from '../../ui/Loader';
import { useAccount } from '../../hooks/useAccount';

const AccountsComponent = () => {
    const dispatch = useDispatch();
    const {proxy} = useSelector(state => state.accounts);
    const {loadingAccounts, isAllAccounts, isHashNumber, isErrorAccount } = useAccount();
    const [proxyAddress, setProxyAddress] = useState('');
    const [proxyType, setProxyType] = useState('http');
    const [proxyPort, setProxyPort] = useState('');
    const [proxyUsername, setProxyUsername] = useState('');
    const [proxyPassword, setProxyPassword] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [code, setCode] = useState('');
    const [phoneCodeHash, setPhoneCodeHash] = useState('');
    const [password, setPassword] = useState('');

    useEffect(() => {
        if(isHashNumber) {
            setPhoneCodeHash(isHashNumber)
        }
    },[isHashNumber])


    const handleProxyInput = (e) => {
        const proxyString = e.target.value;
        setProxyAddress(proxyString);
    
        // Регулярное выражение для разбора строки вида "address:port:username:password"
        const regexWithAuth = /^(.*?):([0-9]+):([^:]+):([^:]+)$/;
        const match = proxyString.match(regexWithAuth);
    
        if (match) {
            // Разделение на адрес, порт, логин и пароль
            const [, address, port, username, password] = match;
            setProxyAddress(address);
            setProxyPort(port);
            setProxyUsername(username);
            setProxyPassword(password);
        } else {
            // Если строка не содержит логина и пароля, просто делим на адрес и порт
            const regexWithoutAuth = /^([a-zA-Z0-9.-]+):([0-9]+)$/;
            const matchWithoutAuth = proxyString.match(regexWithoutAuth);
    
            if (matchWithoutAuth) {
                setProxyAddress(matchWithoutAuth[1]);
                setProxyPort(matchWithoutAuth[2]);
            }
        }
    };
    
    const handleRequestCode = (e) => {
        e.preventDefault();
        
        // Если proxy не определен, используйте значение по умолчанию
        const proxySettings = {
            proxy_type: proxy?.proxy_type || proxyType, // Используйте состояние proxyType
            host: proxyAddress,
            port: proxyPort,
            username: proxyUsername,
            password: proxyPassword,
        };
    
        dispatch(requestCode({ phoneNumber, proxySettings, phoneCodeHash }));
        
    };

    const handleAddAccount = (e) => {
        e.preventDefault();
    
        const proxySettings = {
            proxy_type: proxy?.proxy_type || proxyType,
            host: proxyAddress,
            port: proxyPort,
            username: proxyUsername,
            password: proxyPassword,
        };
    
       
    
        dispatch(addAccount({ phoneNumber, code, phoneCodeHash, password, proxySettings }))
            .unwrap()
            .then((data) => {
                
                // Дополнительные действия после успешного добавления аккаунта
            })
            .catch((error) => {
                
                // Дополнительные действия при ошибке
            });
    };

    const handleDeleteAccount = (phoneNumber) => {
        dispatch(deleteAccount(phoneNumber));
        dispatch(getAccounts());
    };
    const handleChange = (value) => {
        setProxyType(value); // Обновляем тип прокси при выборе
    }
    useEffect(() => {
        dispatch(getAccounts());
    }, [dispatch]);

    return (
        <div className="modal__content">
            <div className="account__details-wrapper">
                {loadingAccounts
                    ? <div style={{ display: "flex", justifyContent: "center" }}><Loader /></div>
                    : <div>
                        {isAllAccounts && isAllAccounts.length > 0 ? (
                            isAllAccounts.map(acc => (
                                <div className="account__status list__item" key={acc._id}>
                                    <div className="account__details">
                                        <div className="acc__avatar">
                                            <img src={`http://185.156.42.147:8000${acc.photo_url}`} alt="avatar" className="acc__img" />
                                        </div>
                                        <div className="acc__desc">
                                            <h1>{acc.first_name} {acc.last_name}</h1>
                                            <p>{acc.phone_number}</p>
                                            <p>{acc.username}</p>
                                        </div>
                                    </div>
                                    <div className="proxy__details">
                                        {acc.proxy ? (
                                            <p>{acc.proxy.addr}:{acc.proxy.port}</p>
                                        ) : (
                                            <p>No proxy configured</p>
                                        )}
                                    </div>
                                    <div className="acc__edit">
                                        <ButtonRemove onClick={() => handleDeleteAccount(acc.phone_number)} />
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p>No accounts available.</p>
                        )}
                    </div>
                }
            </div>
            <div className="account__connect">
                <form>
                    <div className="request">
                        <div className="proxy">
                        <Select
                                defaultValue="Type"
                                style={{ width: "100%" }}
                                onChange={handleChange}
                                options={[
                                    { value: 'http', label: 'http' },
                                    { value: 'socks4', label: 'socks4' },
                                    { value: 'socks5', label: 'socks5' },
                                ]}
                            />
                            <Input
                                type="text"
                                placeholder='Proxy address'
                                value={proxyAddress}
                                onChange={handleProxyInput}
                            />
                            <Input
                                type="text"
                                placeholder='Port'
                                value={proxyPort}
                                onChange={handleProxyInput}
                            />
                            <Input
                                type="text"
                                placeholder='Username'
                                value={proxyUsername}
                                onChange={handleProxyInput}
                            />
                            <Input
                                type="text"
                                placeholder='Password'
                                value={proxyPassword}
                                onChange={handleProxyInput}
                            />
                        </div>
                        <div className="phone_req">
                            <Input
                                type="text"
                                placeholder='Phone number'
                                value={phoneNumber}
                                onChange={(e) => setPhoneNumber(e.target.value)}
                            />
                            <button type='button' className='btnGetcode' onClick={handleRequestCode}>получить код и хеш</button>
                        </div>
                    </div>
                    <div className="add__acc">
                        <Input type="text" placeholder='Telegram code' value={code} onChange={(e) => setCode(e.target.value)} />
                        <Input type="text" placeholder='Phone code hash'
                         value={phoneCodeHash} 
                          />
                        <Input type="text" placeholder='Password (if any)' value={password} onChange={(e) => setPassword(e.target.value)} />
                       
                    </div>
                    <button type='button' className='btnAddAcc' onClick={handleAddAccount}>Add Account</button>
                </form>
            </div>
        </div>
    );
};

export default AccountsComponent;
