import React from 'react';

import Button from "./Button";
import {ReactComponent as Edit} from '../../images/icon/Edit.svg'
import "./style.css";

const ButtonEdit = ({...props}) => {
    return (
        <Button {...props} id="editBtn">
            <Edit/>
        </Button>
    );
};

export default ButtonEdit;