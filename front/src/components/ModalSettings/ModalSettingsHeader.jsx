import React from "react";
import "./ModalSettings.css";

import { useModal } from "../../hooks/useModal";


const ModalSettingsHeader = () => {
    const 
    {
        isOpenShowModalSettings,
        isOpenShowModalAccounts,
        isOpenShowModalAdmin,
        isOpenShowModalStatuses,
        isOpenShowModalTemplate,
        isOpenShowModalScheduled,

        openModalAccounts, 
        openModalAdmin, 
        openModalStatuses, 
        openModalTemplate,
        openModalScheduled,
        closeAllTabs
    } = useModal();

    // console.log({
    //     isOpenShowModalSettings,
    //     isOpenShowModalAccounts,
    //     isOpenShowModalAdmin,
    //     isOpenShowModalStatuses,
    //     isOpenShowModalTemplate,
    // });


    const handleClick = (tab) => {
        closeAllTabs();
        
        switch (tab) {
            case 'accounts':
                openModalAccounts();
                
                break;
            case 'templates':
                openModalTemplate();
                break;
            case 'statuses':
                openModalStatuses();
                break;
            case 'admin':
                openModalAdmin();
                break;
            case 'scheduled':
                openModalScheduled();
                break;
            default:
                break;
        }
    };

  return (
    <div className="modal__header">
    <ul className="modal__header-items">
        <li
            className={`md__header-item ${isOpenShowModalAccounts ? 'active' : ''}`}
            onClick={() => handleClick('accounts')}
        >
            Аккаунты
        </li>
        <li
            className={`md__header-item ${isOpenShowModalTemplate ? 'active' : ''}`}
            onClick={() => handleClick('templates')}
        >
            Шаблоны
        </li>
        <li
            className={`md__header-item ${isOpenShowModalStatuses ? 'active' : ''}`}
            onClick={() => handleClick('statuses')}
        >
            Статусы
        </li>
        <li
            className={`md__header-item ${isOpenShowModalScheduled ? 'active' : ''}`}
            onClick={() => handleClick('scheduled')}
        >
            Рассылка
        </li>
        <li
            className={`md__header-item ${isOpenShowModalAdmin ? 'active' : ''}`}
            onClick={() => handleClick('admin')}
        >
            Admin
        </li>
    </ul>
</div>
  );
};

export default ModalSettingsHeader;
