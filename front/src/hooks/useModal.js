import { useSelector, useDispatch } from "react-redux";
import {
    selectShowModalSettings, 
    selectShowModalAccounts, 
    selectShowModalAdmin, 
    selectShowModalHeader, 
    selectShowModalStatuses, 
    selectShowModalTemplate,
    selectShowModalScheduled,
    selectShowModalBackdropStatus
} from '../redux/modal/modal-selectors';
import {
    openModalSettings,
    openModalSettingsAccounts,
    openModalSettingsAdmin,
    openModalSettingsStatuses,
    openModalSettingsTemplate,
    openModalSettingsScheduled,
    closeModalSettings,
    closeModalSettingsAccounts,
    closeModalSettingsAdmin,
    closeModalSettingsStatuses,
    closeModalSettingsTemplate,
    closeModalSettingsScheduled
} from '../redux/modal/modal-slice';

export const useModal = () => {
    const dispatch = useDispatch();

    const isOpenShowModalSettings = useSelector(selectShowModalSettings);
    const isOpenShowModalAccounts = useSelector(selectShowModalAccounts);
    const isOpenShowModalAdmin = useSelector(selectShowModalAdmin);
    const isOpenShowModalHeader = useSelector(selectShowModalHeader);
    const isOpenShowModalStatuses = useSelector(selectShowModalStatuses);
    const isOpenShowModalTemplate = useSelector(selectShowModalTemplate);
    const isOpenShowModalScheduled = useSelector(selectShowModalScheduled);
    const isOpenModalBackdropStatus = useSelector(selectShowModalBackdropStatus);
    return {
        isOpenShowModalSettings,
        isOpenShowModalAccounts,
        isOpenShowModalAdmin,
        isOpenShowModalHeader,
        isOpenShowModalStatuses,
        isOpenShowModalTemplate,
        isOpenShowModalScheduled,
        isOpenModalBackdropStatus,

        openModalSettings: () => dispatch(openModalSettings()),
        openModalAccounts: () => dispatch(openModalSettingsAccounts()),
        openModalAdmin: () => dispatch(openModalSettingsAdmin()),
        openModalStatuses: () => dispatch(openModalSettingsStatuses()),
        openModalTemplate: () => dispatch(openModalSettingsTemplate()),
        openModalScheduled: () => dispatch(openModalSettingsScheduled()),
        closeModalSettings: () => dispatch(closeModalSettings()),
        closeModalAccounts: () => dispatch(closeModalSettingsAccounts()),
        closeModalAdmin: () => dispatch(closeModalSettingsAdmin()),
        closeModalStatuses: () => dispatch(closeModalSettingsStatuses()),
        closeModalTemplate: () => dispatch(closeModalSettingsTemplate()),
        closeModalScheduled: () => dispatch(closeModalSettingsScheduled()),

        closeAllTabs: () => {
            dispatch(closeModalSettingsAccounts());
            dispatch(closeModalSettingsAdmin());
            dispatch(closeModalSettingsStatuses());
            dispatch(closeModalSettingsTemplate());
            dispatch(closeModalSettingsScheduled());
        }
    };
};


