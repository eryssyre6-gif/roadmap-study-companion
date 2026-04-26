import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/Login.css';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      const message = err?.message || 'Login failed. Please try again.';
      if (message.includes('user-not-found')) {
        setError('No account found with that email.');
      } else if (message.includes('wrong-password')) {
        setError('Incorrect password. Please try again.');
      } else {
        setError('Login failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      {/* Header */}
      <header className="login-header">
        <div className="logo">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
            <rect x="3" y="12" width="3" height="8" rx="1.5" fill="#16A085" />
            <rect x="8" y="7" width="3" height="13" rx="1.5" fill="#16A085" />
            <rect x="13" y="3" width="3" height="17" rx="1.5" fill="#0052CC" />
            <rect x="18" y="9" width="3" height="11" rx="1.5" fill="#16A085" />
          </svg>
          <span>Data Analyst Journey</span>
        </div>
      </header>

      {/* Main Content */}
      <main className="login-main">
        {/* Icon */}
        <div className="chart-icon-wrapper">
          <svg width="80" height="80" viewBox="0 0 80 80" fill="none">
            <rect width="80" height="80" rx="20" fill="#E3F2FD" />
            <rect x="18" y="40" width="8" height="24" rx="2" fill="#16A085" />
            <rect x="30" y="30" width="8" height="34" rx="2" fill="#16A085" />
            <rect x="42" y="20" width="8" height="44" rx="2" fill="#0052CC" />
            <rect x="54" y="32" width="8" height="32" rx="2" fill="#16A085" />
          </svg>
        </div>

        {/* Heading */}
        <h1 className="login-title">Data Analyst Journey</h1>
        <p className="login-subtitle">Master your data skills, one day at a time.</p>

        {/* Login Form */}
        <form className="login-form" onSubmit={handleSubmit}>
          {error && <div className="error-message">{error}</div>}

          {/* Email Field */}
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <div className="input-wrapper">
              <svg className="input-icon" width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M2 4C1.45 4 1 4.45 1 5V15C1 15.55 1.45 16 2 16H18C18.55 16 19 15.55 19 15V5C19 4.45 18.55 4 18 4H2ZM18 5L10 10L2 5H18Z" fill="#666" />
              </svg>
              <input
                id="email"
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="form-input"
              />
            </div>
          </div>

          {/* Password Field */}
          <div className="form-group">
            <div className="password-header">
              <label htmlFor="password">Password</label>
              <a href="#" className="forgot-password">Forgot Password?</a>
            </div>
            <div className="input-wrapper">
              <svg className="input-icon" width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M8 9C6.9 9 6 9.9 6 11C6 12.1 6.9 13 8 13C9.1 13 10 12.1 10 11C10 9.9 9.1 9 8 9ZM14 9C12.9 9 12 9.9 12 11C12 12.1 12.9 13 14 13C15.1 13 16 12.1 16 11C16 9.9 15.1 9 14 9ZM16 3H4C2.9 3 2 3.9 2 5V17C2 18.1 2.9 19 4 19H16C17.1 19 18 18.1 18 17V5C18 3.9 17.1 3 16 3Z" fill="#666" />
              </svg>
              <input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="form-input"
              />
            </div>
          </div>

          {/* Login Button */}
          <button type="submit" className="login-button" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
            {!loading && (
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <path d="M9 2L16 9M16 9L9 16M16 9H2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </button>
        </form>

        {/* Sign Up Link */}
        <p className="signup-link">
          Don't have an account? <Link to="/signup" className="signup-text">Sign up</Link>
        </p>
      </main>

      {/* Footer */}
      <footer className="login-footer">
        <p className="footer-tagline">Consistency builds your future.</p>
        <div className="footer-links">
          <a href="#privacy">Privacy Policy</a>
          <a href="#terms">Terms of Service</a>
          <a href="#help">Help Center</a>
        </div>
        <p className="copyright">© 2026 Data Analyst Journey</p>
      </footer>
    </div>
  );
}
