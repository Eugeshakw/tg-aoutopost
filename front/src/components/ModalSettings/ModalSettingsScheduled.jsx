import React, { useEffect, useState } from "react";
import ModalSettingsSentNumbers from "./ModalSettingsSentNumbers";
import { useDispatch, useSelector } from "react-redux";
import Input from "../../ui/Input/Input";
import Button from "../../ui/Button/Button";
import "./ModalSettings.css";
import ButtonRemove from "../../ui/Button/ButtonRemove";
import ButtonEdit from "../../ui/Button/ButtonEdit";
import {
  getScheduledJobs,
  createScheduledJob,
  updateScheduledJob,
  deleteScheduledJob,
  toggleScheduledJob,
  getMessageLogs,
  getCustomers,
  addCustomer
} from "../../redux/scheduled/scheduled-operations";
import { getAccounts } from "../../redux/Account/account-operations";

const ModalSettingsScheduled = () => {
  const [showSentNumbers, setShowSentNumbers] = useState(false);
  const dispatch = useDispatch();
  const { jobs, logs, customers, status, error } = useSelector((state) => state.scheduled);
  const { accounts } = useSelector((state) => state.accounts);
  
  const [newJob, setNewJob] = useState({
    telegram_user_id: "",
    schedule_time: "09:00",
    timezone: "Europe/Kiev",
    message_template: "",
    enabled: true
  });
  const [editingJob, setEditingJob] = useState(null);
  const [activeTab, setActiveTab] = useState("jobs"); // "jobs" or "logs"
  const [customerForm, setCustomerForm] = useState({ phone_number: '', name: '' });
  const [customerError, setCustomerError] = useState(null);

  useEffect(() => {
    dispatch(getScheduledJobs());
    dispatch(getAccounts());
    dispatch(getMessageLogs());
    dispatch(getCustomers());
  }, [dispatch]);

  const handleAddJob = (e) => {
    e.preventDefault();
    if (!newJob.telegram_user_id || !newJob.message_template) {
      alert("Пожалуйста, выберите аккаунт и введите текст сообщения");
      return;
    }
    dispatch(createScheduledJob(newJob));
    setNewJob({
      telegram_user_id: "",
      schedule_time: "09:00",
      timezone: "Europe/Kiev",
      message_template: "",
      enabled: true
    });
  };

  const handleEditJob = (job) => {
    setEditingJob(job);
    setNewJob({
      telegram_user_id: job.telegram_user_id,
      schedule_time: job.schedule_time,
      timezone: job.timezone,
      message_template: job.message_template,
      enabled: job.enabled
    });
  };

  const handleUpdateJob = (e) => {
    e.preventDefault();
    if (editingJob && editingJob.id) {
      dispatch(updateScheduledJob({
        jobId: editingJob.id,
        jobData: newJob
      }));
      setEditingJob(null);
      setNewJob({
        telegram_user_id: "",
        schedule_time: "09:00",
        timezone: "Europe/Kiev",
        message_template: "",
        enabled: true
      });
    }
  };

  const handleDeleteJob = (id) => {
    if (window.confirm("Вы уверены, что хотите удалить эту рассылку?")) {
      dispatch(deleteScheduledJob(id));
    }
  };

  const handleToggleJob = (id) => {
    dispatch(toggleScheduledJob(id));
  };

  const getAccountName = (userId) => {
    const account = accounts.find(acc => acc.user_id === userId);
    return account ? `${account.first_name || account.phone_number}` : `ID: ${userId}`;
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleString('ru-RU');
  };

  const handleAddCustomer = async (e) => {
    e.preventDefault();
    setCustomerError(null);
    if (!customerForm.phone_number) {
      setCustomerError('Введите номер телефона');
      return;
    }
    try {
      await dispatch(addCustomer(customerForm)).unwrap();
      setCustomerForm({ phone_number: '', name: '' });
    } catch (err) {
      setCustomerError(typeof err === 'string' ? err : 'Ошибка добавления клиента');
    }
  };

  return (
    <>
      <div className="modal__content">
        {/* Кнопка для открытия модалки с отправленными номерами */}
        <button className="button-show-sent-numbers" onClick={() => setShowSentNumbers(true)} style={{marginBottom: 16}}>Показать отправленные номера</button>
        {/* Модалка отправленных номеров */}
        {showSentNumbers && (
          <ModalSettingsSentNumbers onClose={() => setShowSentNumbers(false)} />
        )}
        {/* Tabs */}
        <div className="scheduled-tabs">
          <button 
            className={activeTab === "jobs" ? "tab-button active" : "tab-button"}
            onClick={() => setActiveTab("jobs")}
          >
            Рассылки
          </button>
          <button 
            className={activeTab === "logs" ? "tab-button active" : "tab-button"}
            onClick={() => setActiveTab("logs")}
          >
            История отправок
          </button>
        </div>

        {status === "loading" && (
          <div style={{ display: "flex", justifyContent: "center", padding: "20px" }}>
            Загрузка...
          </div>
        )}

        {/* Jobs Tab */}
        {activeTab === "jobs" && (
          <>
            {error && <div className="error-message">{typeof error === 'string' ? error : JSON.stringify(error)}</div>}
            <div className="scheduled__list">
              {jobs && jobs.length > 0 ? (
                jobs.map((job) => (
                  <div key={job.id} className="scheduled__item list__item">
                    <div className="scheduled__info">
                      <h3 className="scheduled__title">
                        {getAccountName(job.telegram_user_id)}
                        <span className={job.enabled ? "status-enabled" : "status-disabled"}>
                          {job.enabled ? " ✓ Активна" : " ✗ Отключена"}
                        </span>
                      </h3>
                      {/* Убираем отображение 'Москва' */}
                      <p className="scheduled__time">Время: {job.schedule_time}{job.timezone === 'Europe/Moscow' ? '' : ` (${job.timezone})`}</p>
                      <p className="scheduled__message">{job.message_template}</p>
                      {job.last_run && (
                        <p className="scheduled__last-run">Последний запуск: {formatDateTime(job.last_run)}</p>
                      )}
                    </div>
                    <div className="scheduled__actions">
                      <button 
                        className={job.enabled ? "button-toggle button-disable" : "button-toggle button-enable"}
                        onClick={() => handleToggleJob(job.id)}
                      >
                        {job.enabled ? "Отключить" : "Включить"}
                      </button>
                      <ButtonEdit onClick={() => handleEditJob(job)}>
                        Редактировать
                      </ButtonEdit>
                      <ButtonRemove onClick={() => handleDeleteJob(job.id)}>
                        Удалить
                      </ButtonRemove>
                    </div>
                  </div>
                ))
              ) : (
                <div style={{ textAlign: "center", padding: "20px" }}>
                  Нет активных рассылок
                </div>
              )}
            </div>

            <form className="scheduled__add" onSubmit={editingJob ? handleUpdateJob : handleAddJob}>
              <h3>{editingJob ? "Редактировать рассылку" : "Создать новую рассылку"}</h3>
              
              <label>Аккаунт для отправки:</label>
              <select
                value={newJob.telegram_user_id}
                onChange={(e) => setNewJob({ ...newJob, telegram_user_id: e.target.value })}
                className="select-account"
                required
              >
                <option value="">-- Выберите аккаунт --</option>
                {accounts && accounts.map((account) => (
                  <option key={account.user_id} value={account.user_id}>
                    {account.first_name || account.phone_number} ({account.phone_number})
                  </option>
                ))}
              </select>

              <label>Время отправки:</label>
              <Input
                value={newJob.schedule_time}
                type="time"
                className="input-time"
                onChange={(e) => setNewJob({ ...newJob, schedule_time: e.target.value })}
                required
              />

              <label>Часовой пояс:</label>
              <select
                value={newJob.timezone}
                onChange={(e) => setNewJob({ ...newJob, timezone: e.target.value })}
                className="select-timezone"
              >
                 <option value="Europe/Kiev">Europe/Kiev (Киев)</option>
                 <option value="UTC">UTC</option>
              </select>

              <label>Текст сообщения:</label>
              <textarea
                placeholder="Введите текст сообщения для рассылки"
                className="textarea-message"
                value={newJob.message_template}
                onChange={(e) => setNewJob({ ...newJob, message_template: e.target.value })}
                rows="5"
                required
              ></textarea>

              <div className="checkbox-container">
                <input
                  type="checkbox"
                  id="enabled-checkbox"
                  checked={newJob.enabled}
                  onChange={(e) => setNewJob({ ...newJob, enabled: e.target.checked })}
                />
                <label htmlFor="enabled-checkbox">Включить рассылку сразу</label>
              </div>

              <button 
                type="submit" 
                className="button-submit"
              >
                {editingJob ? "Сохранить изменения" : "Создать рассылку"}
              </button>
              
              {editingJob && (
                <button 
                  type="button" 
                  className="button-cancel"
                  onClick={() => {
                    setEditingJob(null);
                    setNewJob({
                      telegram_user_id: "",
                      schedule_time: "09:00",
                      timezone: "Europe/Kiev",
                      message_template: "",
                      enabled: true
                    });
                  }}
                >
                  Отменить
                </button>
              )}
            </form>

            <form className="customer__add" onSubmit={handleAddCustomer} style={{marginBottom: 24, border: '1px solid #eee', padding: 16, borderRadius: 8}}>
              <h4>Добавить клиента</h4>
              <label>Номер телефона:</label>
              <Input
                value={customerForm.phone_number}
                onChange={e => setCustomerForm({ ...customerForm, phone_number: e.target.value })}
                placeholder="+380991234567"
                required
              />
              <label>Имя (необязательно):</label>
              <Input
                value={customerForm.name}
                onChange={e => setCustomerForm({ ...customerForm, name: e.target.value })}
                placeholder="Имя клиента"
              />
              <Button type="submit">Добавить</Button>
              {customerError && <div className="error-message" style={{color: 'red', marginTop: 8}}>{customerError}</div>}
            </form>
          </>
        )}

        {/* Logs Tab */}
        {activeTab === "logs" && (
          <div className="logs__container">
            <h3>История отправленных сообщений</h3>
            <div className="customers-count">
              Всего клиентов в базе: {customers ? customers.length : 0}
            </div>
            {logs && logs.length > 0 ? (
              <div className="logs__table">
                <table>
                  <thead>
                    <tr>
                      <th>Дата/Время</th>
                      <th>Номер клиента</th>
                      <th>Имя клиента</th>
                      <th>Статус</th>
                      <th>Сообщение</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logs.map((log) => (
                      <tr key={log.id}>
                        <td>{formatDateTime(log.sent_at)}</td>
                        <td>{log.customer_phone}</td>
                        <td>{log.customer_name || "-"}</td>
                        <td>
                          <span className={`status-badge status-${log.status}`}>
                            {log.status === 'sent' ? 'Отправлено' : 
                             log.status === 'error' ? 'Ошибка' : log.status}
                          </span>
                        </td>
                        <td className="message-cell">{log.message_text}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div style={{ textAlign: "center", padding: "20px" }}>
                История отправок пуста
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
};

export default ModalSettingsScheduled;
