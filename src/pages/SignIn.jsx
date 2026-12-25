import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Eye,
  EyeOff,
  Lock,
  LogIn,
  Mail,
  Moon,
  Sun,
  Wallet,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function SignIn() {
  const { login, globalTheme, toggleGlobalTheme } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectPath = location.state?.from?.pathname || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  function validate() {
    const nextErrors = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      nextErrors.email = 'Please enter your email address.';
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (!password) {
      nextErrors.password = 'Please enter your password.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function handleSubmit(event) {
    event.preventDefault();
    setAuthError('');
    if (!validate()) return;

    setIsSubmitting(true);
    window.setTimeout(() => {
      const result = login({ email, password, rememberMe });
      setIsSubmitting(false);

      if (!result.ok) {
        setAuthError(result.error);
        return;
      }

      navigate(
        redirectPath === '/' || redirectPath === '/signin' || redirectPath === '/signup'
          ? '/dashboard'
          : redirectPath,
        { replace: true }
      );
    }, 280);
  }

  return (
    <div className="auth-page">
      <div className="auth-topbar">
        <Link to="/" className="brand-link">
          <div className="brand-logo" aria-hidden="true">
            <Wallet size={20} strokeWidth={2.2} />
          </div>
          <div>
            <div className="brand-name">FinFlow</div>
            <div className="brand-tagline">Expense Tracker</div>
          </div>
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            type="button"
            className="icon-btn"
            onClick={toggleGlobalTheme}
            title={globalTheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            aria-label={globalTheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {globalTheme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <Link to="/" className="btn btn-secondary btn-sm">
            Back to Home
          </Link>
        </div>
      </div>

      <main className="auth-main">
        <div className="auth-card">
          <div className="auth-card-head">
            <div className="auth-icon-badge" aria-hidden="true">
              <LogIn size={22} />
            </div>
            <h1 className="auth-title">Welcome back</h1>
            <p className="auth-subtitle">Sign in to access your personal expense dashboard.</p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            {authError && (
              <div className="auth-alert" role="alert">
                <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 1 }} />
                <span>{authError}</span>
              </div>
            )}

            <div className="form-group">
              <label htmlFor="signin-email" className="form-label">
                Email Address
              </label>
              <div className="input-wrapper">
                <Mail size={16} className="input-icon" />
                <input
                  id="signin-email"
                  type="email"
                  autoComplete="email"
                  className={`form-input with-icon ${errors.email ? 'has-error' : ''}`}
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                    if (authError) setAuthError('');
                  }}
                  autoFocus
                />
              </div>
              {errors.email && <span className="form-error">{errors.email}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="signin-password" className="form-label">
                Password
              </label>
              <div className="input-wrapper">
                <Lock size={16} className="input-icon" />
                <input
                  id="signin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  className={`form-input with-icon with-right-action ${errors.password ? 'has-error' : ''}`}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
                    if (authError) setAuthError('');
                  }}
                />
                <button
                  type="button"
                  className="input-action-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <span className="form-error">{errors.password}</span>}
            </div>

            <div className="auth-options-row">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span>Remember me</span>
              </label>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                {rememberMe ? 'Stays signed in' : 'Session only'}
              </span>
            </div>

            <button
              type="submit"
              className="btn btn-primary auth-submit-btn"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <span className="btn-spinner" aria-hidden="true" />
                  <span>Signing In...</span>
                </>
              ) : (
                <>
                  <LogIn size={17} />
                  <span>Sign In</span>
                </>
              )}
            </button>
          </form>

          <p className="auth-switch-text">
            Don&apos;t have an account?{' '}
            <Link to="/signup" className="auth-link">
              Create one
            </Link>
          </p>

          <div className="auth-demo-note">
            Simulated authentication powered by browser LocalStorage for portfolio demonstration — not production-secure authentication.
          </div>
        </div>
      </main>
    </div>
  );
}
