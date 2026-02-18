import { useSelector } from 'react-redux';
import {selectIsLoading, selectError, isRefreshing, selectIsLoggedIn, istokenLogged, nameNewUser, passwordNewUser, allUsersAdmin } from '../redux/Auth/auth-selectors'
export const useAuth = () => {
    const isLoadingAuth = useSelector(selectIsLoading)
    const isErrorAuth = useSelector(selectError)
    const isSelectLoggedIn = useSelector(selectIsLoggedIn)
    const istokenLoggedIn = useSelector(istokenLogged)
    const isnameNewUser = useSelector(nameNewUser)
    const ispasswordNewUser = useSelector(passwordNewUser)
    const isAllUsersAdmin = useSelector(allUsersAdmin)
    const isRefreshAdmin = useSelector(isRefreshing)

    return{
        isLoadingAuth,
        isErrorAuth,
        isSelectLoggedIn,
        istokenLoggedIn,
        isnameNewUser,
        ispasswordNewUser,
        isAllUsersAdmin,
        isRefreshAdmin
    }
};