import { Navigate, useLocation } from 'react-router-dom';
import { getStoredUser } from '../services/authService';

export default function ProtectedRoute({ allowedRole, children }) {
  const location = useLocation();
  const user = getStoredUser();

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (allowedRole && user.rol !== allowedRole) {
    const fallback = user.rol === 'admin' ? '/admin/dashboard' : '/cliente/panel';
    return <Navigate to={fallback} replace />;
  }

  return children;
}
