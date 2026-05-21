import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import AppLayout from './components/AppLayout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import TicketsPage from './pages/TicketsPage';
import CreateTicketPage from './pages/CreateTicketPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Pública */}
          <Route path="/login" element={<LoginPage />} />

          {/* Protegidas — comparten layout con sidebar */}
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route path="/dashboard"      element={<DashboardPage />} />
              <Route path="/tickets"        element={<TicketsPage />} />
              <Route path="/tickets/nuevo"  element={<CreateTicketPage />} />
            </Route>
          </Route>

          <Route path="/unauthorized" element={
            <div style={{ padding: '2rem', color: '#f0f0f0', fontFamily: 'monospace' }}>
              <h1>403 — Sin acceso</h1>
              <a href="/tickets" style={{ color: '#f59e0b' }}>← Volver</a>
            </div>
          }/>
          <Route path="/"  element={<Navigate to="/tickets" replace />} />
          <Route path="*"  element={
            <div style={{ padding: '2rem', color: '#f0f0f0', fontFamily: 'monospace' }}>
              <h1>404 — No encontrado</h1>
              <a href="/tickets" style={{ color: '#f59e0b' }}>← Volver a tickets</a>
            </div>
          }/>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
