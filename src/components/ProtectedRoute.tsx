import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface ProtectedRouteProps {
  /** Roles permitidos. Si no se especifica, cualquier usuario autenticado puede acceder. */
  allowedRoles?: string[];
}

/**
 * Protege rutas privadas.
 * - Si no está autenticado → redirige a /login
 * - Si no tiene el rol requerido → redirige a /unauthorized
 * - Si pasa ambas comprobaciones → renderiza el hijo (Outlet)
 */
export default function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
}
