import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { tasksApi } from '../api/tasks';
import { usersApi } from '../api/users';
import { useAuth } from '../auth/useAuth';
import { useToast } from '../components/Toast';
import { getErrorMessage } from '../api/client';
import { StatusBadge, PriorityBadge } from '../components/StatusBadge';
import { STATUS_LABEL, PRIORITY_LABEL, formatDate } from '../utils/format';
import { tid } from '../utils/testIds';

const STATUSES = ['new', 'in_progress', 'review', 'done'];
const PRIORITIES = ['low', 'medium', 'high'];

export function TasksPage() {
  const { user } = useAuth();
  const toast = useToast();
  const canCreate = user.role === 'admin' || user.role === 'manager';

  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [filters, setFilters] = useState({ status: '', priority: '', assignee_id: '', search: '' });
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', status: 'new', priority: 'medium', assignee_id: '' });
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    try {
      const params = {};
      if (filters.status) params.status = filters.status;
      if (filters.priority) params.priority = filters.priority;
      if (filters.assignee_id) params.assignee_id = filters.assignee_id;
      if (filters.search) params.search = filters.search;
      const data = await tasksApi.list(params);
      setTasks(data);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  useEffect(() => {
    usersApi.list({}).then(setUsers).catch((e) => toast.error(getErrorMessage(e)));
  }, []);

  useEffect(() => {
    load();
  }, [filters.status, filters.priority, filters.assignee_id, filters.search]);

  const onChangeForm = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submitCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        title: form.title,
        description: form.description || undefined,
        status: form.status,
        priority: form.priority,
        assignee_id: form.assignee_id ? Number(form.assignee_id) : null,
      };
      const created = await tasksApi.create(payload);
      toast.success(`Создана задача #${created.id}`);
      setForm({ title: '', description: '', status: 'new', priority: 'medium', assignee_id: '' });
      setShowForm(false);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const userById = (id) => users.find((u) => u.id === id);

  return (
    <div className="stack">
      <div className="row between">
        <h1>Задачи</h1>
        {canCreate && (
          <button data-testid={tid.tasks.createButton} onClick={() => setShowForm((s) => !s)}>
            {showForm ? 'Скрыть форму' : 'Создать задачу'}
          </button>
        )}
      </div>

      {showForm && canCreate && (
        <form className="card stack" onSubmit={submitCreate} data-testid={tid.tasks.form}>
          <h2>Новая задача</h2>
          <div>
            <label>Название</label>
            <input
              data-testid={tid.tasks.title}
              value={form.title}
              onChange={onChangeForm('title')}
              required
            />
          </div>
          <div>
            <label>Описание</label>
            <textarea
              data-testid={tid.tasks.description}
              value={form.description}
              onChange={onChangeForm('description')}
            />
          </div>
          <div className="row wrap" style={{ gap: 16 }}>
            <div className="grow">
              <label>Статус</label>
              <select data-testid={tid.tasks.status} value={form.status} onChange={onChangeForm('status')}>
                {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
              </select>
            </div>
            <div className="grow">
              <label>Приоритет</label>
              <select data-testid={tid.tasks.priority} value={form.priority} onChange={onChangeForm('priority')}>
                {PRIORITIES.map((p) => <option key={p} value={p}>{PRIORITY_LABEL[p]}</option>)}
              </select>
            </div>
            <div className="grow">
              <label>Исполнитель</label>
              <select data-testid={tid.tasks.assignee} value={form.assignee_id} onChange={onChangeForm('assignee_id')}>
                <option value="">— не назначен —</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>{u.full_name || u.username} ({u.username})</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <button type="submit" disabled={submitting} data-testid={tid.tasks.submit}>
              {submitting ? 'Создаём...' : 'Создать'}
            </button>
          </div>
        </form>
      )}

      <div className="card stack">
        <div className="row wrap" style={{ gap: 12 }}>
          <div>
            <label>Статус</label>
            <select
              data-testid={tid.tasks.filterStatus}
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            >
              <option value="">все</option>
              {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
            </select>
          </div>
          <div>
            <label>Приоритет</label>
            <select
              data-testid={tid.tasks.filterPriority}
              value={filters.priority}
              onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
            >
              <option value="">все</option>
              {PRIORITIES.map((p) => <option key={p} value={p}>{PRIORITY_LABEL[p]}</option>)}
            </select>
          </div>
          <div>
            <label>Исполнитель</label>
            <select
              data-testid={tid.tasks.filterAssignee}
              value={filters.assignee_id}
              onChange={(e) => setFilters({ ...filters, assignee_id: e.target.value })}
            >
              <option value="">все</option>
              {users.map((u) => <option key={u.id} value={u.id}>{u.username}</option>)}
            </select>
          </div>
          <div className="grow">
            <label>Поиск</label>
            <input
              data-testid={tid.tasks.search}
              placeholder="по названию или описанию"
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            />
          </div>
        </div>
      </div>

      <div className="card">
        <table>
          <thead>
            <tr>
              <th style={{ width: 50 }}>ID</th>
              <th>Название</th>
              <th>Статус</th>
              <th>Приоритет</th>
              <th>Исполнитель</th>
              <th>Создана</th>
            </tr>
          </thead>
          <tbody>
            {tasks.length === 0 && (
              <tr><td colSpan={6} className="muted" style={{ padding: 20, textAlign: 'center' }}>Задач нет</td></tr>
            )}
            {tasks.map((t) => {
              const assignee = userById(t.assignee_id);
              return (
                <tr
                  key={t.id}
                  data-testid={tid.tasks.row(t.id)}
                  onClick={() => window.location.assign(`/tasks/${t.id}`)}
                >
                  <td>#{t.id}</td>
                  <td data-testid={tid.tasks.rowTitle(t.id)}>
                    <Link to={`/tasks/${t.id}`} onClick={(e) => e.stopPropagation()}>{t.title}</Link>
                  </td>
                  <td data-testid={tid.tasks.rowStatus(t.id)}><StatusBadge status={t.status} /></td>
                  <td><PriorityBadge priority={t.priority} /></td>
                  <td>{assignee ? (assignee.full_name || assignee.username) : <span className="muted">—</span>}</td>
                  <td>{formatDate(t.created_at)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
