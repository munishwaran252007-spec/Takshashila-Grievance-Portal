import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, LogIn, User } from 'lucide-react';
import { getDashboardPathByRole, useAuth } from '../context/AuthContext';

const LoginPage = () => {
  const { user, isAuthenticated, login } = useAuth();
  const navigate = useNavigate();

  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(getDashboardPathByRole(user.role), { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!userId.trim() || !password) {
      setError('Please enter both your User ID and Password.');
      return;
    }

    setSubmitting(true);
    try {
      const loggedInUser = await login(userId.trim(), password);
      navigate(getDashboardPathByRole(loggedInUser.role), { replace: true });
    } catch (err) {
      const message =
        err.response?.data?.message ||
        'Unable to sign in. Please verify your User ID, Password, and server connection.';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-page">
      <main className="login-container">
        <div className="login-brand">
          <img
            src="/takshashila-logo.jpeg"
            alt="Takshashila University Official Logo"
            className="login-logo"
          />
          <h1 className="login-title">Takshashila University</h1>
          <p className="login-subtitle">Complaint &amp; Grievance Portal</p>
          <div className="login-accent-line" aria-hidden="true" />
        </div>

        <form className="login-form" onSubmit={handleSubmit} noValidate>
          {error && (
            <div className="login-error" role="alert">
              {error}
            </div>
          )}

          <div className="login-field">
            <label htmlFor="login-user-id" className="login-label">
              User ID
            </label>
            <div className="login-input-wrap">
              <User size={18} className="login-input-icon" aria-hidden="true" />
              <input
                id="login-user-id"
                type="text"
                name="userId"
                autoComplete="username"
                placeholder="Enter your User ID (e.g., STU2026001)"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                className="login-input"
                required
              />
            </div>
          </div>

          <div className="login-field">
            <label htmlFor="login-password" className="login-label">
              Password
            </label>
            <div className="login-input-wrap">
              <Lock size={18} className="login-input-icon" aria-hidden="true" />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                name="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="login-input login-input--password"
                required
              />
              <button
                type="button"
                className="login-password-toggle"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button type="submit" className="login-submit-btn" disabled={submitting}>
            <LogIn size={18} aria-hidden="true" />
            <span>{submitting ? 'Signing In...' : 'Login to Portal'}</span>
          </button>
        </form>

        <footer className="login-footer">
          <p>Unified Access for Students, Heads of Department &amp; Dean / Administration</p>
        </footer>
      </main>
    </div>
  );
};

export default LoginPage;
