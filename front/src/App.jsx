import "./App.css";

import { Routes, Route, Navigate  } from "react-router-dom";
import { Layout } from "./components/Layout/Layout";
import  LogIn  from "./page/Login";
import { RestrictedRoute } from "./routes/RestrictedRoute";
import { PrivateRoute } from "./routes/PrivateRoute";
import { HomePage } from "./page/Home";
import ModalSettings from "./components/ModalSettings/ModalSettings";
import { fetchUsers } from "./redux/Auth/auth-operation";
import { useDispatch, useSelector } from 'react-redux';
import { useEffect } from 'react';
import { useAuth } from './hooks/useAuth';
import {setAccessToken} from './redux/Auth/auth-slice';

const App = () => {
  const {isSelectLoggedIn, isLoadingAuth} = useAuth();
  const token = useSelector(state => state.auth.access_token)
  const dispatch = useDispatch();
  // console.log(token);

  useEffect(() => {
    const storedToken = localStorage.getItem("access_token");
    // console.log(storedToken);
    
    if (storedToken) {
        dispatch(setAccessToken(storedToken));
    }

    if (isSelectLoggedIn && !isLoadingAuth) {
        dispatch(fetchUsers());
    }
}, [dispatch, isSelectLoggedIn, isLoadingAuth, token]);
  

  

  return (
    <>
    <ModalSettings />
    
      <Routes>
      <Route path="/" element={<Layout />}>
        <Route
          index
          element={<RestrictedRoute component={<LogIn />} redirectTo="/home" />}
        />
        <Route
          path="/home"
          element={<PrivateRoute component={<HomePage />} redirectTo="/login" />}
        />
       
        <Route path="*" element={<Navigate to="/" />} />
      </Route>
      </Routes>
      
    </>
  );
};

export default App;
