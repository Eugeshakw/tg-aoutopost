import { createSlice } from "@reduxjs/toolkit";

const modalSlice = createSlice({
    name: "modal",
    initialState: {
        isModalOpenSetting: false,
        isModalOpenSettingAccounts: false,
        isModalOpenSettingAdmin: false,
        isModalOpenSettingStatuses: false,
        isModalOpenSettingTemplate: false,
        isModalOpenSettingScheduled: false,
        openModalAccordion: true,
        isOpenAccordionBlockedUsers: false,
        isOpenAccordionStatusesUsers: false,
        isOpenAccordionDeleteChats: false,
        isonOpenCheckBoxChats: false,
        isOpenModalCheckMessagesChats: false,
        isOpenSendMessagesAccorion: false,
        isModalSessionOpen: false,
        modalSessionMessage: '',
    },
    reducers: {
        openModalSettings: (state) => {
            state.isModalOpenSetting = true;    
        },
        closeModalSettings: (state) => {
            state.isModalOpenSetting = false;
        },
        openModalSettingsAccounts: (state) => {
            state.isModalOpenSettingAccounts = true;
        },
        closeModalSettingsAccounts: (state) => {
            state.isModalOpenSettingAccounts = false;
        },
        openModalSettingsAdmin: (state) => {
            state.isModalOpenSettingAdmin = true;
        },
        closeModalSettingsAdmin: (state) => {
            state.isModalOpenSettingAdmin = false;
        },
        openModalSettingsStatuses: (state) => {
            state.isModalOpenSettingStatuses = true;
        },
        closeModalSettingsStatuses: (state) => {
            state.isModalOpenSettingStatuses = false;
        },
        openModalSettingsTemplate: (state) => {
            state.isModalOpenSettingTemplate = true;
        },
        closeModalSettingsTemplate: (state) => {
            state.isModalOpenSettingTemplate = false;
        },
        openModalSettingsScheduled: (state) => {
            state.isModalOpenSettingScheduled = true;
        },
        closeModalSettingsScheduled: (state) => {
            state.isModalOpenSettingScheduled = false;
        },
        openModalAccrodion: (state) => {
            state.openModalAccordion = true;
        },
        isOpenAccordionBlockedUsers: (state) => {
            state.isOpenAccordionBlockedUsers = !state.isOpenAccordionBlockedUsers;
        },
        isCloseAccordionBlockedUsers: (state) => {
            state.isOpenAccordionBlockedUsers = false;
        },
        isOpenAccordionStatusesUsers: (state) => {
            state.isOpenAccordionStatusesUsers = !state.isOpenAccordionStatusesUsers;
        },
        isOpenAccordionDeleteChats: (state) => {
            state.isOpenAccordionDeleteChats = !state.isOpenAccordionDeleteChats;
        },
        isonOpenCheckBoxChats: (state) => {
            state.isonOpenCheckBoxChats = !state.isonOpenCheckBoxChats;
        },
        isOpenModalCheckMessagesChats: (state) => {
            state.isOpenModalCheckMessagesChats = !state.isOpenModalCheckMessagesChats;
        },
        isOpenAccordionlSendMessages: (state) => {
            state.isOpenSendMessagesAccorion = !state.isOpenSendMessagesAccorion;
        },
        isCloseAllModals: (state) => {
            state.openModalAccordion = true;
            state.isOpenAccordionBlockedUsers = false;
            state.isOpenAccordionStatusesUsers = false;
            state.isOpenAccordionDeleteChats = false;
            state.isonOpenCheckBoxChats = false;
            state.isOpenModalCheckMessagesChats = false;
            state.isOpenSendMessagesAccorion = false;
        },
        openModalSession(state, action) {
            state.isModalSessionOpen = true;
            state.modalSessionMessage = action.payload; 
        },
        closeModal(state) {
            state.isModalOpen = false;
            state.modalMessage = "";
        },


       
    }
})

export const modalReducer = modalSlice.reducer

export const {
    openModalSettings,
    closeModalSettings,
    openModalSettingsAccounts,
    closeModalSettingsAccounts,
    openModalSettingsAdmin,
    closeModalSettingsAdmin,
    openModalSettingsStatuses,
    closeModalSettingsStatuses,
    openModalSettingsTemplate,
    closeModalSettingsTemplate,
    openModalSettingsScheduled,
    closeModalSettingsScheduled,
    openModalAccordion,
    isOpenAccordionBlockedUsers,
    isOpenAccordionStatusesUsers,
    isOpenAccordionDeleteChats,
    isonOpenCheckBoxChats,
    isOpenModalCheckMessagesChats,
    isOpenAccordionlSendMessages,
    isCloseAllModals,
    isCloseAccordionBlockedUsers
} = modalSlice.actions;
