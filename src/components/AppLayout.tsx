import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/AppLayout.css';

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="layout-root">
      {/* Sidebar */}
      <aside className="layout-sidebar">
        <div className="layout-brand">
          <span className="layout-brand-icon">⬡</span>
          <span>SoporteDesk</span>
        </div>

        <nav className="layout-nav">
          <NavLink
            to="/dashboard"
            className={({ isActive }) => `layout-nav-item ${isActive ? 'active' : ''}`}
          >
            <span className="nav-icon">▦</span> Dashboard
          </NavLink>
          <NavLink
            to="/tickets"
            className={({ isActive }) => `layout-nav-item ${isActive ? 'active' : ''}`}
          >
            <span className="nav-icon">◈</span> Tickets
          </NavLink>
          <NavLink
            to="/categorias"
            className={({ isActive }) => `layout-nav-item ${isActive ? 'active' : ''}`}
          >
            <span className="nav-icon">◉</span> Categorías
          </NavLink>
          {user?.role === 'ADMIN' && (
            <NavLink
              to="/usuarios"
              className={({ isActive }) => `layout-nav-item ${isActive ? 'active' : ''}`}
            >
              <span className="nav-icon">◎</span> Usuarios
            </NavLink>
          )}
        </nav>

        {/* Usuario activo */}
        <div className="layout-user-info">
          <div className="layout-avatar">
            {user?.nombre?.[0]?.toUpperCase()}{user?.apellido?.[0]?.toUpperCase()}
          </div>
          <div className="layout-user-text">
            <span className="layout-user-name">{user?.nombre} {user?.apellido}</span>
            <span className="layout-user-role">{user?.role}</span>
          </div>
        </div>

        <button className="layout-logout-btn" onClick={handleLogout}>
          ⎋ Cerrar sesión
        </button>
      </aside>

      {/* Contenido de la página activa */}
      <main className="layout-main">
        <Outlet />
      </main>
    </div>
  );
}
