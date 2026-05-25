import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/useAuth';
import { RoleBadge } from './RoleBadge';
import { tid } from '../utils/testIds';

export function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const onLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      <nav className="nav">
        <div className="nav-inner">
          <strong style={{ marginRight: 12 }}>QA CRM</strong>
          <NavLink to="/tasks" data-testid={tid.nav.tasks}>Задачи</NavLink>
          <NavLink to="/users" data-testid={tid.nav.users}>Пользователи</NavLink>
          <div style={{ flex: 1 }} />
          {user && (
            <span className="row" data-testid={tid.nav.userMenu}>
              <span className="muted">{user.full_name || user.username}</span>
              <RoleBadge role={user.role} />
            </span>
          )}
          <button className="secondary" onClick={onLogout} data-testid={tid.nav.logout}>
            Выйти
          </button>
        </div>
      </nav>
      <div className="container">
        <Outlet />
      </div>
    </>
  );
}
