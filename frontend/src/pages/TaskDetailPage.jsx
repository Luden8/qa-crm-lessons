import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { tasksApi } from '../api/tasks';
import { usersApi } from '../api/users';
import { useAuth } from '../auth/useAuth';
import { useToast } from '../components/Toast';
import { getErrorMessage } from '../api/client';
import { STATUS_LABEL, PRIORITY_LABEL, formatDate } from '../utils/format';
import { tid } from '../utils/testIds';

const STATUSES = ['new', 'in_progress', 'review', 'done'];
const PRIORITIES = ['low', 'medium', 'high'];

export function TaskDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [task, setTask] = useState(null);
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  const canEditAll = user.role === 'admin' || user.role === 'manager';
  const canEditStatusOnly = user.role === 'executor' && task && task.assignee_id === user.id;
  const canDelete = user.role === 'admin' || user.role === 'manager';

  useEffect(() => {
    tasksApi.getById(id)
      .then((t) => { setTask(t); setForm({
        title: t.title,
        description: t.description || '',
        status: t.status,
        priority: t.priority,
        assignee_id: t.assignee_id || '',
      }); })
      .catch((e) => toast.error(getErrorMessage(e)));
    usersApi.list({}).then(setUsers).catch(() => {});
  }, [id]);

  if (!task || !form) return <div className="card">Загрузка...</div>;

  const onChange = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const onSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = canEditAll
        ? {
          title: form.title,
          description: form.description || null,
          status: form.status,
          priority: form.priority,
          assignee_id: form.assignee_id ? Number(form.assignee_id) : null,
        }
        : { status: form.status };
      const updated = await tasksApi.update(task.id, payload);
      setTask(updated);
      toast.success('Сохранено');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async () => {
    if (!confirm('Удалить задачу?')) return;
    try {
      await tasksApi.remove(task.id);
      toast.success('Задача удалена');
      navigate('/tasks');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const assignee = users.find((u) => u.id === task.assignee_id);
  const author = users.find((u) => u.id === task.created_by);
  const canEdit = canEditAll || canEditStatusOnly;

  return (
    <div className="stack">
      <div className="row between">
        <h1>Задача #{task.id}</h1>
        <Link to="/tasks" className="muted">← к списку</Link>
      </div>

      <div className="card stack">
        <div className="muted">
          Создана {formatDate(task.created_at)} · автор: {author ? (author.full_name || author.username) : `#${task.created_by}`}
          {task.updated_at !== task.created_at && <> · обновлена {formatDate(task.updated_at)}</>}
        </div>
        <form className="stack" onSubmit={onSave} data-testid={tid.tasks.form}>
          <div>
            <label>Название</label>
            <input
              data-testid={tid.tasks.title}
              value={form.title}
              onChange={onChange('title')}
              disabled={!canEditAll}
              required
            />
          </div>
          <div>
            <label>Описание</label>
            <textarea
              data-testid={tid.tasks.description}
              value={form.description}
              onChange={onChange('description')}
              disabled={!canEditAll}
            />
          </div>
          <div className="row wrap" style={{ gap: 16 }}>
            <div className="grow">
              <label>Статус</label>
              <select
                data-testid={tid.tasks.status}
                value={form.status}
                onChange={onChange('status')}
                disabled={!canEdit}
              >
                {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
              </select>
            </div>
            <div className="grow">
              <label>Приоритет</label>
              <select
                data-testid={tid.tasks.priority}
                value={form.priority}
                onChange={onChange('priority')}
                disabled={!canEditAll}
              >
                {PRIORITIES.map((p) => <option key={p} value={p}>{PRIORITY_LABEL[p]}</option>)}
              </select>
            </div>
            <div className="grow">
              <label>Исполнитель</label>
              <select
                data-testid={tid.tasks.assignee}
                value={form.assignee_id}
                onChange={onChange('assignee_id')}
                disabled={!canEditAll}
              >
                <option value="">— не назначен —</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>{u.full_name || u.username} ({u.username})</option>
                ))}
              </select>
            </div>
          </div>
          <div className="row">
            {canEdit && (
              <button type="submit" disabled={saving} data-testid={tid.tasks.submit}>
                {saving ? 'Сохраняем...' : 'Сохранить'}
              </button>
            )}
            {canDelete && (
              <button type="button" className="danger" onClick={onDelete} data-testid={tid.tasks.delete}>
                Удалить
              </button>
            )}
          </div>
          {!canEditAll && canEditStatusOnly && (
            <div className="muted">Вам как исполнителю доступно только изменение статуса.</div>
          )}
          {!canEdit && (
            <div className="muted">Вы можете только просматривать эту задачу.</div>
          )}
        </form>
      </div>
    </div>
  );
}
