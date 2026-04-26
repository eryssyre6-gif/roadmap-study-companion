import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/Login.css';

export default function Signup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { register } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name || !email || !password) {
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
      await register(email, password, name);
      navigate('/');
    } catch (err) {
      const message = err?.message || 'Unable to create account.';
      if (message.includes('email-already-in-use')) {
        setError('That email is already registered. Please login instead.');
      } else {
        setError('Unable to create account. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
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

      <main className="login-main">
        <div className="chart-icon-wrapper">
          <svg width="80" height="80" viewBox="0 0 80 80" fill="none">
            <rect width="80" height="80" rx="20" fill="#E3F2FD" />
            <rect x="18" y="40" width="8" height="24" rx="2" fill="#16A085" />
            <rect x="30" y="30" width="8" height="34" rx="2" fill="#16A085" />
            <rect x="42" y="20" width="8" height="44" rx="2" fill="#0052CC" />
            <rect x="54" y="32" width="8" height="32" rx="2" fill="#16A085" />
          </svg>
        </div>

        <h1 className="login-title">Create your account</h1>
        <p className="login-subtitle">Start learning data analytics with a personalized roadmap and progress tracking.</p>

        <form className="login-form" onSubmit={handleSubmit}>
          {error && <div className="error-message">{error}</div>}

          <div className="form-group">
            <label htmlFor="name">Your Name</label>
            <div className="input-wrapper">
              <input
                id="name"
                type="text"
                placeholder="Jane Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="form-input"
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <div className="input-wrapper">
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

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <div className="input-wrapper">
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

          <button type="submit" className="login-button" disabled={loading}>
            {loading ? 'Creating account...' : 'Sign up'}
          </button>
        </form>

        <p className="signup-link">
          Already have an account? <Link to="/login" className="signup-text">Login</Link>
        </p>
      </main>

      <footer className="login-footer">
        <p className="footer-tagline">Consistency builds your future.</p>
        <div className="footer-links">
          <a href="#privacy">Privacy Policy</a>
          <a href="#terms">Terms of Service</a>
          <a href="#help">Help Center</a>
        </div>
        <p className="copyright">© 2024 Data Analyst Journey</p>
      </footer>
    </div>
  );
}
