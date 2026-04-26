import { NavLink } from 'react-router-dom';
import '../styles/BottomNav.css';

export default function BottomNav() {
  return (
    <nav className="bottom-nav">
      <NavLink to="/" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
        <span className="nav-icon">🏠</span>
        <span className="nav-label">Learn</span>
      </NavLink>
      <NavLink to="/curriculum" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
        <span className="nav-icon">📚</span>
        <span className="nav-label">Path</span>
      </NavLink>
      <NavLink to="/upload" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
        <span className="nav-icon">🗂️</span>
        <span className="nav-label">Roadmap</span>
      </NavLink>
      <NavLink to="/quiz" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
        <span className="nav-icon">🧠</span>
        <span className="nav-label">Quiz</span>
      </NavLink>
    </nav>
  );
}
