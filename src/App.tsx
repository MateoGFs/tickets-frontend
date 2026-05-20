import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Ruta pública */}
          <Route path="/login" element={<LoginPage />} />

          {/* Rutas protegidas (cualquier usuario autenticado) */}
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<DashboardPage />} />
          </Route>

          {/* Ejemplo de ruta solo para ADMIN */}
          {/* <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
            <Route path="/admin" element={<AdminPage />} />
          </Route> */}

          {/* Ruta de acceso denegado */}
          <Route
            path="/unauthorized"
            element={
              <div style={{ padding: '2rem', color: '#f0f0f0', fontFamily: 'monospace' }}>
                <h1>403 — Sin acceso</h1>
                <p>No tienes permisos para ver esta página.</p>
                <a href="/dashboard" style={{ color: '#f59e0b' }}>← Volver al dashboard</a>
              </div>
            }
          />

          {/* Redirigir raíz al dashboard */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          {/* 404 */}
          <Route
            path="*"
            element={
              <div style={{ padding: '2rem', color: '#f0f0f0', fontFamily: 'monospace' }}>
                <h1>404 — Página no encontrada</h1>
                <a href="/dashboard" style={{ color: '#f59e0b' }}>← Volver al dashboard</a>
              </div>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
