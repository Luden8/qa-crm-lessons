import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/useAuth';
import { getErrorMessage } from '../api/client';
import { tid } from '../utils/testIds';

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', username: '', full_name: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onChange = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register({ ...form, full_name: form.full_name || undefined });
      navigate('/tasks', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrap">
      <form className="auth-card stack" onSubmit={onSubmit} data-testid={tid.register.form}>
        <h1>Регистрация</h1>
        <div>
          <label htmlFor="register-email">Email</label>
          <input
            id="register-email"
            type="email"
            data-testid={tid.register.email}
            value={form.email}
            onChange={onChange('email')}
            required
          />
        </div>
        <div>
          <label htmlFor="register-username">Username</label>
          <input
            id="register-username"
            data-testid={tid.register.username}
            value={form.username}
            onChange={onChange('username')}
            required
          />
        </div>
        <div>
          <label htmlFor="register-fullname">Имя</label>
          <input
            id="register-fullname"
            data-testid={tid.register.fullName}
            value={form.full_name}
            onChange={onChange('full_name')}
          />
        </div>
        <div>
          <label htmlFor="register-password">Пароль (мин. 6 символов)</label>
          <input
            id="register-password"
            type="password"
            data-testid={tid.register.password}
            value={form.password}
            onChange={onChange('password')}
            minLength={6}
            required
          />
        </div>
        {error && <div className="error" data-testid={tid.register.error}>{error}</div>}
        <button type="submit" disabled={loading} data-testid={tid.register.submit}>
          {loading ? 'Создаём...' : 'Зарегистрироваться'}
        </button>
        <div className="muted">
          Уже есть аккаунт? <Link to="/login">Войти</Link>
        </div>
      </form>
    </div>
  );
}
