import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function DashboardHeader({ userName }) {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="dashboard-header">
      <div className="header-content">
        <div className="header-logo">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
            <rect x="3" y="12" width="3" height="8" rx="1.5" fill="#16A085" />
            <rect x="8" y="7" width="3" height="13" rx="1.5" fill="#16A085" />
            <rect x="13" y="3" width="3" height="17" rx="1.5" fill="#0052CC" />
            <rect x="18" y="9" width="3" height="11" rx="1.5" fill="#16A085" />
          </svg>
          <div className="logo-text">
            <span className="logo-highlight">Data</span>
            <span className="logo-main">Analyst Journey</span>
          </div>
        </div>

        <nav className="header-nav">
          <NavLink to="/" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            Home
          </NavLink>
          <NavLink to="/curriculum" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            Curriculum
          </NavLink>
          <NavLink to="/upload" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            Roadmap
          </NavLink>
          <NavLink to="/quiz" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            Quiz
          </NavLink>
        </nav>

        <div className="header-user">
          <button className="user-avatar" title={`Logged in as ${userName}`}>
            {userName.charAt(0).toUpperCase()}
          </button>
          <button className="logout-btn" onClick={handleLogout} title="Logout">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M13 6L19 12M19 12L13 18M19 12H7M1 1V19H11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
}
