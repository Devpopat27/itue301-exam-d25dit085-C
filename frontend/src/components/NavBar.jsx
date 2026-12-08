import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// <Link> changes the page without a full browser reload
export default function NavBar() {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <span className="brand">MediSlot</span>
      {user ? (
        <div className="nav-links">
          {role === 'patient' && <Link to="/book">Book Appointment</Link>}
          {role === 'patient' && <Link to="/my-appointments">My Appointments</Link>}
          {role === 'doctor' && <Link to="/doctor">Doctor Panel</Link>}
          <span className="nav-user">Hi, {user.name}</span>
          <button onClick={handleLogout}>Logout</button>
        </div>
      ) : (
        <Link to="/">Login</Link>
      )}
    </nav>
  );
}
