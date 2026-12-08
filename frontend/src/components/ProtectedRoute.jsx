import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// No token -> go to login (/).
// Wrong role -> send the user to their own home page
// (a patient trying /doctor goes to /my-appointments, a doctor trying patient pages goes to /doctor)
export default function ProtectedRoute({ children, role }) {
  const { token, role: userRole } = useAuth();
  if (!token) return <Navigate to="/" replace />;
  if (role && userRole !== role) {
    return <Navigate to={userRole === 'doctor' ? '/doctor' : '/my-appointments'} replace />;
  }
  return children;
}
