import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { authApi } from '../api/auth';
import { getErrorMessage } from '../api/client';
import { tid } from '../utils/testIds';

export function ResetPasswordPage() {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password !== confirm) {
      setError('Пароли не совпадают');
      return;
    }
    if (!token) {
      setError('В ссылке нет токена');
      return;
    }
    setLoading(true);
    try {
      await authApi.resetPassword(token, password);
      setDone(true);
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrap">
      <form className="auth-card stack" onSubmit={onSubmit} data-testid={tid.reset.form}>
        <h1>Новый пароль</h1>
        {done ? (
          <div className="success" data-testid={tid.reset.success}>
            Пароль обновлён. Сейчас вы будете перенаправлены на страницу входа.
          </div>
        ) : (
          <>
            <div>
              <label htmlFor="reset-password">Новый пароль</label>
              <input
                id="reset-password"
                type="password"
                data-testid={tid.reset.password}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={6}
                required
              />
            </div>
            <div>
              <label htmlFor="reset-password-confirm">Повторите пароль</label>
              <input
                id="reset-password-confirm"
                type="password"
                data-testid={tid.reset.passwordConfirm}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                minLength={6}
                required
              />
            </div>
            {error && <div className="error">{error}</div>}
            <button type="submit" disabled={loading} data-testid={tid.reset.submit}>
              {loading ? 'Сохраняем...' : 'Сохранить'}
            </button>
          </>
        )}
        <div className="muted">
          <Link to="/login">← К входу</Link>
        </div>
      </form>
    </div>
  );
}
