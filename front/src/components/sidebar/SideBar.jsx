import { AccItem } from "./AccItem/AccItem";
import { SideBarCon } from "./sidebar.style"

import { AccList } from './AccList/AccList';

import { SettingBtn } from './SettingBtn/SettingBtn';
import { BtnInfo } from "../list/UserInfo/BtnInfo";
import { forwardRef } from "react";


export const SideBar = forwardRef(({btnBlockRef, statusEditBlock, trashDialogs, sendMessage}, ref) => {

  
  
  return(

    <>
    <SideBarCon>
    <AccItem/>
    <AccList/>
    <div className="con-sidebar-settings">

      <BtnInfo btnBlockRef={btnBlockRef} statusEditBlock={statusEditBlock} trashDialogs={trashDialogs} sendMessage={sendMessage}/>
      <SettingBtn/>
    </div>
    

    </SideBarCon>
    </>
  )
});
