import React from 'react';

import Button from "./Button";
import {ReactComponent as CloseIcon} from '../../images/icon/Close.svg'
import "./style.css";

const ButtonRemove = ({...props}) => {
    return (
        <Button {...props} id="removeBtn">
            <CloseIcon/>
        </Button>
    );
};

export default ButtonRemove;