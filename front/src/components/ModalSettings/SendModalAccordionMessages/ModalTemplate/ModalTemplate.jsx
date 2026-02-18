import { useSelector, useDispatch } from "react-redux";
import { getTemplates } from '../../../../redux/templates/tempaltes-operations';
import { useEffect } from "react";
import { Template } from './ModalTemplate.style'; // Ваш компонент стилей

export const ModalTemplate = ({ setMessage }) => { // Принимаем setMessage как пропс для обновления родительского компонента
  const templates = useSelector((state) => state.templates.templates);
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(getTemplates());
  }, [dispatch]);

  // Обработчик клика, который передает текст шаблона в родительский компонент
  const handleClickTemplate = (template) => () => {
    setMessage(template.template); // Передаем текст шаблона в родительский компонент
  };

  return (
    <Template>
      {templates.map((template) => (
        <div className="template-item" key={template.id}>
          <button 
            type="button" 
            className="btn-template" 
            onClick={handleClickTemplate(template)} // Используем обработчик клика
          >
            {template.name}
          </button>
        </div>
      ))}
    </Template>
  );
}