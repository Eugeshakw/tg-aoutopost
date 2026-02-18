import { ListContainer } from "./List.style";
import { Userinfo } from "./UserInfo/UserInfo";
// import {Search} from './Search/Search';
import { Dialogs } from "./Dialogs/Dialogs";
import { forwardRef, useState } from 'react';
import { ArchiveChats } from "./ArchiveChats/ArchiveChats";


export const List = forwardRef(({btnBlockRef, statusEditBlock, trashDialogs, sendMessage}, ref) => {
  
  return (
    <>
      <ListContainer>
        {/* <Search/> */}
        
        <Userinfo btnBlockRef={btnBlockRef} statusEditBlock={statusEditBlock} trashDialogs={trashDialogs} sendMessage={sendMessage}/>
        {/* <ArchiveChats/> */}
        <Dialogs/>
        
        
      </ListContainer>
    </>
  );
});
