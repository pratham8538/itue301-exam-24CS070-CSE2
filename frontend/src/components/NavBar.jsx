import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { user, token, role, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) => (location.pathname === path ? 'nav-link active' : 'nav-link');

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <div className="brand-logo" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="4" width="18" height="18" rx="3" />
            <path d="M16 2v4M8 2v4M12 11v6M9 14h6" />
          </svg>
        </div>
        <Link to="/" className="brand-link">
          MediSlot
        </Link>
      </div>

      {!token && (
        <div className="navbar-center">
          <a href="#specialities" className="nav-link">
            Specialities
          </a>
          <a href="#how-it-works" className="nav-link">
            How it works
          </a>
          <Link to="/book" className="nav-link">
            Book Slot
          </Link>
        </div>
      )}

      <div className="navbar-links">
        {!token && (
          <>
            <a href="#auth-panel" className="nav-pill-outline">
              Log in
            </a>
            <Link to="/book" className="nav-pill-cta">
              Book an appointment →
            </Link>
          </>
        )}

        {token && (
          <>
            <Link to="/book" className={isActive('/book')}>
              Book Appointment
            </Link>
            <Link to="/my-appointments" className={isActive('/my-appointments')}>
              My Appointments
            </Link>
            {role === 'doctor' && (
              <Link to="/doctor" className={isActive('/doctor')}>
                Doctor Panel
              </Link>
            )}
            <span className="nav-user">
              {user?.name}
              <span className="role-chip">{role}</span>
            </span>
            <button type="button" className="btn-logout" onClick={handleLogout}>
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}
