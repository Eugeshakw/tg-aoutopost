import { useSelector } from "react-redux";
import {isLoadingAccount, isAccounts, isPhoneNumberHash, isErrorAccounts } from '../redux/Account/account-selectors';

export const useAccount = () => {
    const loadingAccounts = useSelector(isLoadingAccount);
    const isAllAccounts = useSelector(isAccounts);
    const isHashNumber = useSelector(isPhoneNumberHash);
    const isErrorAccount = useSelector(isErrorAccounts);
    return {
        loadingAccounts,
        isAllAccounts,
        isHashNumber,
        isErrorAccount
    }
}