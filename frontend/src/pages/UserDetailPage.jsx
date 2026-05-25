import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { usersApi } from '../api/users';
import { useAuth } from '../auth/useAuth';
import { useToast } from '../components/Toast';
import { getErrorMessage } from '../api/client';
import { RoleBadge } from '../components/RoleBadge';
import { StatusBadge } from '../components/StatusBadge';
import { ROLE_LABEL, formatDate } from '../utils/format';
import { tid } from '../utils/testIds';

const ROLES = ['admin', 'manager', 'executor'];

export function UserDetailPage() {
  const { id } = useParams();
  const { user: me, refreshMe } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [data, setData] = useState(null);
  const [role, setRole] = useState('executor');
  const isAdmin = me.role === 'admin';
  const isSelf = data && data.id === me.id;

  const load = async () => {
    try {
      const u = await usersApi.getById(id);
      setData(u);
      setRole(u.role);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  useEffect(() => { load(); }, [id]);

  if (!data) return <div className="card">Загрузка...</div>;

  const saveRole = async () => {
    try {
      const updated = await usersApi.changeRole(data.id, role);
      toast.success('Роль обновлена');
      setData({ ...data, role: updated.role });
      if (isSelf) await refreshMe();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const onDelete = async () => {
    if (!confirm('Удалить пользователя?')) return;
    try {
      await usersApi.remove(data.id);
      toast.success('Пользователь удалён');
      navigate('/users');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="stack">
      <div className="row between">
        <h1>{data.full_name || data.username}</h1>
        <Link to="/users" className="muted">← к списку</Link>
      </div>

      <div className="card stack">
        <h2>Профиль</h2>
        <div className="row wrap" style={{ gap: 20 }}>
          <div><div className="muted">ID</div><div>#{data.id}</div></div>
          <div><div className="muted">Username</div><div>{data.username}</div></div>
          <div><div className="muted">Email</div><div>{data.email}</div></div>
          <div><div className="muted">Имя</div><div>{data.full_name || '—'}</div></div>
          <div><div className="muted">Роль</div><div><RoleBadge role={data.role} /></div></div>
          <div><div className="muted">Зарегистрирован</div><div>{formatDate(data.created_at)}</div></div>
        </div>
        {isAdmin && (
          <div className="row" style={{ gap: 8 }}>
            <div>
              <label>Сменить роль</label>
              <select data-testid={tid.users.roleEdit} value={role} onChange={(e) => setRole(e.target.value)}>
                {ROLES.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
              </select>
            </div>
            <div style={{ alignSelf: 'flex-end' }}>
              <button onClick={saveRole} disabled={role === data.role}>Сохранить роль</button>
            </div>
            {!isSelf && (
              <div style={{ alignSelf: 'flex-end', marginLeft: 'auto' }}>
                <button className="danger" onClick={onDelete} data-testid={tid.users.deleteButton}>
                  Удалить пользователя
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="card" data-testid={tid.users.assignedTasks}>
        <h2>Назначенные задачи</h2>
        <table>
          <thead>
            <tr>
              <th style={{ width: 60 }}>ID</th>
              <th>Название</th>
              <th>Статус</th>
              <th>Обновлена</th>
            </tr>
          </thead>
          <tbody>
            {(!data.tasks || data.tasks.length === 0) && (
              <tr><td colSpan={4} className="muted" style={{ padding: 16, textAlign: 'center' }}>Задач нет</td></tr>
            )}
            {data.tasks && data.tasks.map((t) => (
              <tr key={t.id} onClick={() => navigate(`/tasks/${t.id}`)}>
                <td>#{t.id}</td>
                <td><Link to={`/tasks/${t.id}`} onClick={(e) => e.stopPropagation()}>{t.title}</Link></td>
                <td><StatusBadge status={t.status} /></td>
                <td>{formatDate(t.updated_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
