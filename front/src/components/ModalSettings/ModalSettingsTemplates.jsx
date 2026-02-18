import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Input from "../../ui/Input/Input";
import Button from "../../ui/Button/Button";
import "./ModalSettings.css";
import ButtonRemove from "../../ui/Button/ButtonRemove";
import ButtonEdit from "../../ui/Button/ButtonEdit";
import {ReactComponent as Close} from '../../images/icon/Close.svg'
import {
  getTemplates,
  addTemplate,
  editTemplate,
  deleteTemplate,
} from "../../redux/templates/tempaltes-operations";
import EmojiPicker from "emoji-picker-react";


const ModalSettingsTemplates = () => {
  const dispatch = useDispatch();
  const { templates, status, error } = useSelector((state) => state.templates);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [newTemplate, setNewTemplate] = useState({ name: "", template: "" });
  const [editingTemplate, setEditingTemplate] = useState(null);
  

  useEffect(() => {
    
    dispatch(getTemplates());
  }, [dispatch]);

  const handleAddTemplate = (e) => {
    e.preventDefault();
    dispatch(addTemplate(newTemplate));
  };

  const handleEditTemplate = (template) => {
    setEditingTemplate(template)
    setNewTemplate({name: template.name, template: template.template});

  }
  
  const handleUpdateTemplate = (e) => {
    e.preventDefault();
    if (editingTemplate && editingTemplate.id) {
      dispatch(editTemplate({
        templateId: editingTemplate.id,
        updatedTemplate: newTemplate
      }));
      setEditingTemplate(null);
      setNewTemplate({ name: '', template: '' });
    } else {
      // console.error('Editing template is not defined or has no id');
    }
  };
  const onEmojiClick = (emojiData) => {
    setNewTemplate((prev) => ({
      ...prev,
      name: prev.name + emojiData.emoji, // Добавляем смайлик в название
    }));
    setShowEmojiPicker(false); // Скрываем EmojiPicker после выбора смайлика
  };
  // const handleUpdateTemplate = (e) => {
  //     e.preventDefault();
  //     if (editingTemplate) {
  //         dispatch(editTemplate({ ...editingTemplate, ...newTemplate }));
  //         setEditingTemplate(null);
  //         setNewTemplate({ name: '', template: '' });
  //     }
  // };

  const handleDeleteTemplate = (id) => {
      dispatch(deleteTemplate(id));
  };

  return (
    <>
      <div className="modal__content">
        {status === "loading" && (
          <div style={{ display: "flex", justifyContent: "center" }}>
            Загрузка...
          </div>
        )}
        {!status ? (
          <div>{typeof error === 'string' ? error : JSON.stringify(error)}</div>
        ) : (
          <div className="templates__list">
            {templates.map((template) => (
              <div key={template.id} className="template__item list__item">
                <div className="template__info">
                  <h1 className="template__title">{template.name}</h1>
                  <p className="template__body">{template.template}</p>
                </div>
                <div className="template__edit">
                  <ButtonRemove className="button-remove" onClick={() => handleDeleteTemplate(template.id)}>Удалить</ButtonRemove>
                  <ButtonEdit className="button-edit"onClick={()=> handleEditTemplate(template)}>Редактировать</ButtonEdit>
                </div>
              </div>
            ))}
          </div>
        )}

        <form className="templates__add" onSubmit={editingTemplate ? handleUpdateTemplate : handleAddTemplate}>
          <Input
            value={newTemplate.name}
            type="text"
            placeholder="Введите название шаблона"
            className="input-template-name"
            onChange={(e) =>
              setNewTemplate({ ...newTemplate, name: e.target.value })
            }
          />
           <button 
          type="button" 
          className="emoji-button" 
          onClick={() => setShowEmojiPicker((prev) => !prev)}
        >
          😊
        </button>
        {showEmojiPicker && (
          <div className="emoji-picker-container">
            <EmojiPicker onEmojiClick={onEmojiClick} />
          </div>
        )}
          <textarea
            id="template__body-input"
            placeholder="Введите текст шаблона"
            className="textarea-template-body"
            value={newTemplate.template}
            onChange={(e) =>
              setNewTemplate({ ...newTemplate, template: e.target.value })
            }
          ></textarea>
          <button type='submit' className="button-submit" onClick={editingTemplate ? handleUpdateTemplate : handleAddTemplate}>
            {editingTemplate ? "Изменить шаблон" : "Добавить шаблон"}
          </button>
        </form>
      </div>
    </>
  );
};

export default ModalSettingsTemplates;
