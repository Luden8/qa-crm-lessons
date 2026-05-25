import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/useAuth';
import { getErrorMessage } from '../api/client';
import { tid } from '../utils/testIds';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [loginValue, setLoginValue] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(loginValue, password);
      const from = location.state?.from?.pathname || '/tasks';
      navigate(from, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrap">
      <form className="auth-card stack" onSubmit={onSubmit} data-testid={tid.login.form}>
        <h1>Вход</h1>
        <div>
          <label htmlFor="login-email">Email или username</label>
          <input
            id="login-email"
            data-testid={tid.login.email}
            value={loginValue}
            onChange={(e) => setLoginValue(e.target.value)}
            autoComplete="username"
            required
          />
        </div>
        <div>
          <label htmlFor="login-password">Пароль</label>
          <input
            id="login-password"
            type="password"
            data-testid={tid.login.password}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
        </div>
        {error && <div className="error" data-testid={tid.login.error}>{error}</div>}
        <button type="submit" disabled={loading} data-testid={tid.login.submit}>
          {loading ? 'Входим...' : 'Войти'}
        </button>
        <div className="row between muted">
          <Link to="/register">Регистрация</Link>
          <Link to="/forgot-password">Забыли пароль?</Link>
        </div>
      </form>
    </div>
  );
}
