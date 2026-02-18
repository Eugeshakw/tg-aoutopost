import React, { useState } from 'react';
import { createPortal } from "react-dom";
import { useModal } from '../../hooks/useModal';
import { useDispatch } from 'react-redux'; 
import './ModalSettings.css';
import ModalSettingsHeader from "./ModalSettingsHeader";
import ModalSettingsAccounts from "./ModalSettingsAccounts";
import ModalSettingsTemplates from "./ModalSettingsTemplates";
import ModalSettingsStatuses from "./ModalSettingsStatuses";
import ModalSettingsAdmin from "./ModalSettingsAdmin";
import ModalSettingsScheduled from "./ModalSettingsScheduled";
import { closeModalSettings } from '../../redux/modal/modal-slice';



const ModalSettings = () => {
    const dispatch = useDispatch();

    const modalRoot = document.querySelector("#modal-root");
    if (!modalRoot) {
        // console.error("Modal root element not found");
    }
    const {
        isOpenShowModalSettings,
        isOpenShowModalAccounts,
        isOpenShowModalAdmin,
        isOpenShowModalStatuses,
        isOpenShowModalTemplate,
        isOpenShowModalScheduled
         } = useModal();
    
         
         
    const handleCloseModal = () => {
      

        dispatch(closeModalSettings())
    }


return createPortal(
    
    (isOpenShowModalSettings) && (
        <div className="modal-overlay" onClick={handleCloseModal}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <ModalSettingsHeader/>
                {isOpenShowModalAccounts && <ModalSettingsAccounts />}
                {isOpenShowModalTemplate && <ModalSettingsTemplates />}
                {isOpenShowModalStatuses && <ModalSettingsStatuses />}
                {isOpenShowModalScheduled && <ModalSettingsScheduled />}
                {isOpenShowModalAdmin && <ModalSettingsAdmin />}
            </div>
        </div>
        ),
    modalRoot
)
};

export default ModalSettings;
