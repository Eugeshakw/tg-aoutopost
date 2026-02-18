import { Navigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export const RestrictedRoute = ({ component: Component, redirectTo = '/' }) => {
    const { isSelectLoggedIn } = useAuth();
    return !isSelectLoggedIn ? Component : <Navigate to={redirectTo} />;
};