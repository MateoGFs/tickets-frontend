import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import AppLayout from './components/AppLayout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import TicketsPage from './pages/TicketsPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Ruta pública */}
          <Route path="/login" element={<LoginPage />} />

          {/* Rutas protegidas — comparten el layout con sidebar */}
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/tickets"   element={<TicketsPage />} />
              {/* Próximas rutas se agregan aquí */}
            </Route>
          </Route>

          {/* Acceso denegado */}
          <Route
            path="/unauthorized"
            element={
              <div style={{ padding: '2rem', color: '#f0f0f0', fontFamily: 'monospace' }}>
                <h1>403 — Sin acceso</h1>
                <a href="/tickets" style={{ color: '#f59e0b' }}>← Volver</a>
              </div>
            }
          />

          {/* Raíz → tickets */}
          <Route path="/" element={<Navigate to="/tickets" replace />} />

          {/* 404 */}
          <Route
            path="*"
            element={
              <div style={{ padding: '2rem', color: '#f0f0f0', fontFamily: 'monospace' }}>
                <h1>404 — Página no encontrada</h1>
                <a href="/tickets" style={{ color: '#f59e0b' }}>← Volver a tickets</a>
              </div>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
