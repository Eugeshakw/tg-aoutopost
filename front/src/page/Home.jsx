// import { Discription } from "../components/discription/Discription";
import { Container } from "../components/container/Container.styled";
import { Chat } from "../components/chat/Chat";
import { List } from "./../components/list/List";
// import { Detail } from "./../components/detail/Detail";
import { SideBar } from "../components/sidebar/SideBar";
import { useSelector } from 'react-redux';
import { useEffect, useRef } from "react";
export const HomePage = () => {
  const isActiveChat = useSelector(state => state.dialogs.isChatOpenState);
  // const isOpenedModals = useSelector(state => state.modal.)
  const btnBlockRef = useRef(null);
  const statusEditBlock = useRef(null);
  const trashDialogs = useRef(null);
  const sendMessage = useRef(null);


  return ( 
    
      <Container>
        <div className="inner-container">
          <SideBar btnBlockRef={btnBlockRef} statusEditBlock={statusEditBlock} trashDialogs={trashDialogs} sendMessage={sendMessage}/>
          <List btnBlockRef={btnBlockRef} statusEditBlock={statusEditBlock} trashDialogs={trashDialogs} sendMessage={sendMessage}/>
          {isActiveChat && <Chat />}
          
          {/* <Detail /> */}
        </div>
      </Container>
  );
};
