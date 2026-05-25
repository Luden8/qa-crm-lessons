import { useState } from 'react';
import { Link } from 'react-router-dom';
import { authApi } from '../api/auth';
import { getErrorMessage } from '../api/client';
import { tid } from '../utils/testIds';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await authApi.forgotPassword(email);
      setDone(true);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrap">
      <form className="auth-card stack" onSubmit={onSubmit} data-testid={tid.forgot.form}>
        <h1>Восстановление пароля</h1>
        {done ? (
          <div className="success" data-testid={tid.forgot.success}>
            Если такой email зарегистрирован, мы отправили на него ссылку для сброса пароля.
            Откройте MailHog (http://localhost:8025), чтобы увидеть письмо.
          </div>
        ) : (
          <>
            <div>
              <label htmlFor="forgot-email">Email</label>
              <input
                id="forgot-email"
                type="email"
                data-testid={tid.forgot.email}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            {error && <div className="error">{error}</div>}
            <button type="submit" disabled={loading} data-testid={tid.forgot.submit}>
              {loading ? 'Отправляем...' : 'Отправить ссылку'}
            </button>
          </>
        )}
        <div className="muted">
          <Link to="/login">← Назад к входу</Link>
        </div>
      </form>
    </div>
  );
}
