import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { usersApi } from '../api/users';
import { useAuth } from '../auth/useAuth';
import { useToast } from '../components/Toast';
import { getErrorMessage } from '../api/client';
import { RoleBadge } from '../components/RoleBadge';
import { ROLE_LABEL, formatDate } from '../utils/format';
import { tid } from '../utils/testIds';

const ROLES = ['admin', 'manager', 'executor'];

export function UsersPage() {
  const { user } = useAuth();
  const toast = useToast();
  const isAdmin = user.role === 'admin';

  const [users, setUsers] = useState([]);
  const [filters, setFilters] = useState({ role: '', search: '' });
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ email: '', username: '', full_name: '', password: '', role: 'executor' });
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    try {
      const params = {};
      if (filters.role) params.role = filters.role;
      if (filters.search) params.search = filters.search;
      const data = await usersApi.list(params);
      setUsers(data);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  useEffect(() => { load(); }, [filters.role, filters.search]);

  const submitCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const created = await usersApi.create(form);
      toast.success(`Создан пользователь ${created.username}`);
      setForm({ email: '', username: '', full_name: '', password: '', role: 'executor' });
      setShowForm(false);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const onChange = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <div className="stack">
      <div className="row between">
        <h1>Пользователи</h1>
        {isAdmin && (
          <button data-testid={tid.users.createButton} onClick={() => setShowForm((s) => !s)}>
            {showForm ? 'Скрыть форму' : 'Создать пользователя'}
          </button>
        )}
      </div>

      {showForm && isAdmin && (
        <form className="card stack" onSubmit={submitCreate} data-testid={tid.users.form}>
          <h2>Новый пользователь</h2>
          <div className="row wrap" style={{ gap: 16 }}>
            <div className="grow">
              <label>Email</label>
              <input data-testid={tid.users.email} type="email" value={form.email} onChange={onChange('email')} required />
            </div>
            <div className="grow">
              <label>Username</label>
              <input data-testid={tid.users.username} value={form.username} onChange={onChange('username')} required />
            </div>
          </div>
          <div className="row wrap" style={{ gap: 16 }}>
            <div className="grow">
              <label>Имя</label>
              <input data-testid={tid.users.fullName} value={form.full_name} onChange={onChange('full_name')} />
            </div>
            <div className="grow">
              <label>Пароль</label>
              <input data-testid={tid.users.password} type="text" value={form.password} onChange={onChange('password')} minLength={6} required />
            </div>
            <div className="grow">
              <label>Роль</label>
              <select data-testid={tid.users.role} value={form.role} onChange={onChange('role')}>
                {ROLES.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
              </select>
            </div>
          </div>
          <div>
            <button type="submit" disabled={submitting} data-testid={tid.users.submit}>
              {submitting ? 'Создаём...' : 'Создать'}
            </button>
          </div>
        </form>
      )}

      <div className="card stack">
        <div className="row wrap" style={{ gap: 12 }}>
          <div>
            <label>Роль</label>
            <select
              data-testid={tid.users.filterRole}
              value={filters.role}
              onChange={(e) => setFilters({ ...filters, role: e.target.value })}
            >
              <option value="">все</option>
              {ROLES.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
            </select>
          </div>
          <div className="grow">
            <label>Поиск</label>
            <input
              data-testid={tid.users.search}
              placeholder="по email / username / имени"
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
              <th>Username</th>
              <th>Email</th>
              <th>Имя</th>
              <th>Роль</th>
              <th>Зарегистрирован</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 && (
              <tr><td colSpan={6} className="muted" style={{ padding: 20, textAlign: 'center' }}>Пусто</td></tr>
            )}
            {users.map((u) => (
              <tr
                key={u.id}
                data-testid={tid.users.row(u.id)}
                onClick={() => window.location.assign(`/users/${u.id}`)}
              >
                <td>#{u.id}</td>
                <td><Link to={`/users/${u.id}`} onClick={(e) => e.stopPropagation()}>{u.username}</Link></td>
                <td>{u.email}</td>
                <td>{u.full_name || <span className="muted">—</span>}</td>
                <td data-testid={tid.users.rowRole(u.id)}><RoleBadge role={u.role} /></td>
                <td>{formatDate(u.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
