import React from "react";
import { useSelector } from "react-redux";
import "./ModalSettings.css";

const ModalSettingsSentNumbers = ({ onClose }) => {
  // Получаем логи отправленных сообщений из redux
  const logs = useSelector((state) => state.scheduled.logs);

  // Фильтруем уникальные номера и клиентов
  const sentNumbers = logs
    ? logs.reduce((acc, log) => {
        if (log.status === "sent" && log.customer_phone) {
          acc[log.customer_phone] = log.customer_name || "";
        }
        return acc;
      }, {})
    : {};

  return (
    <div className="modal__content">
      <h3>Номера, которым уже отправлено сообщение</h3>
      <button className="button-close" onClick={onClose}>Закрыть</button>
      <div className="sent-numbers-list">
        {Object.keys(sentNumbers).length > 0 ? (
          <ul>
            {Object.entries(sentNumbers).map(([phone, name]) => (
              <li key={phone}>
                <strong>{phone}</strong>{name ? ` — ${name}` : ""}
              </li>
            ))}
          </ul>
        ) : (
          <div style={{ textAlign: "center", padding: "20px" }}>
            Нет отправленных сообщений
          </div>
        )}
      </div>
    </div>
  );
};

export default ModalSettingsSentNumbers;
