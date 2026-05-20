import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/DashboardPage.css';

const ROLE_LABEL: Record<string, string> = {
  ADMIN: 'Administrador',
  TECNICO: 'Técnico',
  USUARIO: 'Usuario',
};

const ROLE_COLOR: Record<string, string> = {
  ADMIN: '#f59e0b',
  TECNICO: '#34d399',
  USUARIO: '#60a5fa',
};

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="dash-root">
      {/* Sidebar */}
      <aside className="dash-sidebar">
        <div className="dash-brand">
          <span className="dash-brand-icon">⬡</span>
          <span>SoporteDesk</span>
        </div>
        <nav className="dash-nav">
          <a className="dash-nav-item active" href="#">
            <span className="nav-icon">▦</span> Dashboard
          </a>
          <a className="dash-nav-item" href="#">
            <span className="nav-icon">◈</span> Tickets
          </a>
          <a className="dash-nav-item" href="#">
            <span className="nav-icon">◉</span> Categorías
          </a>
          {user?.role === 'ADMIN' && (
            <a className="dash-nav-item" href="#">
              <span className="nav-icon">◎</span> Usuarios
            </a>
          )}
        </nav>
        <button className="dash-logout-btn" onClick={handleLogout}>
          ⎋ Cerrar sesión
        </button>
      </aside>

      {/* Main content */}
      <main className="dash-main">
        <header className="dash-header">
          <div>
            <h1>Bienvenido, {user?.nombre}</h1>
            <p>Sistema de gestión de soporte técnico</p>
          </div>
          <div
            className="dash-role-badge"
            style={{ '--badge-color': ROLE_COLOR[user?.role ?? 'USUARIO'] } as React.CSSProperties}
          >
            {ROLE_LABEL[user?.role ?? 'USUARIO']}
          </div>
        </header>

        {/* Info cards */}
        <section className="dash-cards">
          <div className="dash-card">
            <span className="card-icon">◈</span>
            <div>
              <div className="card-value">—</div>
              <div className="card-label">Tickets abiertos</div>
            </div>
          </div>
          <div className="dash-card">
            <span className="card-icon">◉</span>
            <div>
              <div className="card-value">—</div>
              <div className="card-label">En progreso</div>
            </div>
          </div>
          <div className="dash-card">
            <span className="card-icon">◎</span>
            <div>
              <div className="card-value">—</div>
              <div className="card-label">Resueltos</div>
            </div>
          </div>
        </section>

        {/* Session info */}
        <section className="dash-session-card">
          <h2>Sesión activa</h2>
          <div className="session-grid">
            <div className="session-item">
              <span className="session-label">Usuario</span>
              <code>{user?.username}</code>
            </div>
            <div className="session-item">
              <span className="session-label">Email</span>
              <code>{user?.email}</code>
            </div>
            <div className="session-item">
              <span className="session-label">Nombre completo</span>
              <code>{user?.nombre} {user?.apellido}</code>
            </div>
            <div className="session-item">
              <span className="session-label">Rol</span>
              <code style={{ color: ROLE_COLOR[user?.role ?? 'USUARIO'] }}>
                {user?.role}
              </code>
            </div>
            <div className="session-item">
              <span className="session-label">Token (localStorage)</span>
              <code className="token-preview">
                {localStorage.getItem('token')?.slice(0, 40)}…
              </code>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
