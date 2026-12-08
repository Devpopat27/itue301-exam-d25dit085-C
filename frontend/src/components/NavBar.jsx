import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { initials } from '../utils';

// NavLink = Link + an "active" class for the current page. Navigation happens without a full page reload.
export default function NavBar() {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const linkClass = ({ isActive }) => (isActive ? 'nav-link active' : 'nav-link');

  return (
    <nav className="navbar">
      <div className="brand">
        <div className="brand-logo">+</div>
        <div className="brand-name">
          Medi<span>Slot</span>
        </div>
      </div>

      {user && (
        <div className="nav-links">
          {role === 'patient' && (
            <>
              <NavLink to="/book" className={linkClass}>Book Appointment</NavLink>
              <NavLink to="/my-appointments" className={linkClass}>My Appointments</NavLink>
            </>
          )}
          {role === 'doctor' && <NavLink to="/doctor" className={linkClass}>Doctor Panel</NavLink>}

          <div className="nav-user">
            <div className="avatar">{initials(user.name)}</div>
            <div className="nav-user-text">
              <div className="nav-user-name">{user.name}</div>
              <div className="nav-user-role">{role}</div>
            </div>
            <button className="btn btn-ghost" onClick={handleLogout}>Logout</button>
          </div>
        </div>
      )}
    </nav>
  );
}
