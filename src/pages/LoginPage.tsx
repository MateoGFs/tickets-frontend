import { useState, type FormEvent } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/LoginPage.css';

export default function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Si ya está autenticado, redirigir al dashboard
  if (isAuthenticated) {
    navigate('/dashboard', { replace: true });
    return null;
  }

  // Destino luego del login (si venía de una ruta protegida)
  const from = (location.state as { from?: string })?.from ?? '/dashboard';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login({ username, password });
      navigate(from, { replace: true });
    } catch (err: unknown) {
      const axiosError = err as { response?: { data?: { message?: string } } };
      setError(
        axiosError.response?.data?.message ??
          'Credenciales incorrectas. Intenta de nuevo.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-root">
      {/* Panel izquierdo decorativo */}
      <div className="login-panel-left">
        <div className="login-brand">
          <span className="login-brand-icon">⬡</span>
          <span className="login-brand-name">SoporteDesk</span>
        </div>
        <div className="login-tagline">
          <h1>Gestión de tickets<br />simplificada.</h1>
          <p>Reporta, asigna y resuelve incidencias de soporte técnico desde un solo lugar.</p>
        </div>
        <div className="login-stats">
          <div className="stat"><span className="stat-num">3</span><span className="stat-label">Roles</span></div>
          <div className="stat"><span className="stat-num">6</span><span className="stat-label">Categorías</span></div>
          <div className="stat"><span className="stat-num">JWT</span><span className="stat-label">Seguridad</span></div>
        </div>
      </div>

      {/* Panel derecho con el formulario */}
      <div className="login-panel-right">
        <form className="login-form" onSubmit={handleSubmit} noValidate>
          <div className="login-form-header">
            <h2>Iniciar sesión</h2>
            <p>Accede con tus credenciales de soporte</p>
          </div>

          {error && (
            <div className="login-error" role="alert">
              <span className="login-error-icon">!</span>
              {error}
            </div>
          )}

          <div className="login-field">
            <label htmlFor="username">Usuario</label>
            <input
              id="username"
              type="text"
              placeholder="ej. admin"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              disabled={loading}
              required
            />
          </div>

          <div className="login-field">
            <label htmlFor="password">Contraseña</label>
            <input
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              disabled={loading}
              required
            />
          </div>

          <button className="login-btn" type="submit" disabled={loading}>
            {loading ? (
              <span className="login-spinner" />
            ) : (
              'Entrar'
            )}
          </button>

          <div className="login-hint">
            <span>Cuentas de prueba:</span>
            <code>admin / admin123</code>
            <code>tecnico1 / tecnico123</code>
            <code>usuario1 / usuario123</code>
          </div>
        </form>
      </div>
    </div>
  );
}
