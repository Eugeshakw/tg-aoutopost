import { useSelector, useDispatch } from "react-redux";
import {getTemplates} from '../../redux/templates/tempaltes-operations'
import { useEffect } from "react";
export const ChatTemplate = ({onClick}) => {
    const templates = useSelector((state) => state.templates.templates);
    const dispatch = useDispatch();
    useEffect(()=> {
        dispatch(getTemplates())
    },[dispatch])
    

    

    return (
        <div className="template-con">
            {templates.map((template) => (
                <div className="template-item" key={template.id}>
                    <button type="button" className="btn-template"  onClick={(e) => onClick(template)(e)}>
                        {template.name}
                    </button>
                </div>
            ))}
        </div>
    );
};