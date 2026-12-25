import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Check,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Moon,
  Sun,
  User,
  UserPlus,
  Wallet,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function SignUp() {
  const { register, globalTheme, toggleGlobalTheme } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const hasMinLength = password.length >= 6;
  const hasLetter = /[A-Za-z]/.test(password);
  const hasNumber = /\d/.test(password);

  function validate() {
    const nextErrors = {};
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      nextErrors.fullName = 'Please enter your full name.';
    } else if (trimmedName.length < 2) {
      nextErrors.fullName = 'Full name must be at least 2 characters.';
    }

    if (!trimmedEmail) {
      nextErrors.email = 'Please enter your email address.';
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (!password) {
      nextErrors.password = 'Please create a password.';
    } else if (!hasMinLength || !hasLetter || !hasNumber) {
      nextErrors.password =
        'Password must be at least 6 characters and include a letter and a number.';
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword = 'Please confirm your password.';
    } else if (confirmPassword !== password) {
      nextErrors.confirmPassword = 'Passwords do not match.';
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
      const result = register({ fullName, email, password });
      setIsSubmitting(false);

      if (!result.ok) {
        setAuthError(result.error);
        return;
      }

      navigate('/dashboard', { replace: true });
    }, 320);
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
              <UserPlus size={22} />
            </div>
            <h1 className="auth-title">Create your account</h1>
            <p className="auth-subtitle">
              Start tracking your expenses with your own private workspace.
            </p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            {authError && (
              <div className="auth-alert" role="alert">
                <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 1 }} />
                <span>{authError}</span>
              </div>
            )}

            <div className="form-group">
              <label htmlFor="signup-name" className="form-label">
                Full Name
              </label>
              <div className="input-wrapper">
                <User size={16} className="input-icon" />
                <input
                  id="signup-name"
                  type="text"
                  autoComplete="name"
                  className={`form-input with-icon ${errors.fullName ? 'has-error' : ''}`}
                  placeholder="Aarav Sharma"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
                  }}
                  autoFocus
                />
              </div>
              {errors.fullName && <span className="form-error">{errors.fullName}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="signup-email" className="form-label">
                Email Address
              </label>
              <div className="input-wrapper">
                <Mail size={16} className="input-icon" />
                <input
                  id="signup-email"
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
                />
              </div>
              {errors.email && <span className="form-error">{errors.email}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="signup-password" className="form-label">
                Password
              </label>
              <div className="input-wrapper">
                <Lock size={16} className="input-icon" />
                <input
                  id="signup-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  className={`form-input with-icon with-right-action ${errors.password ? 'has-error' : ''}`}
                  placeholder="Create a password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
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
              <div className="password-reqs" aria-label="Password requirements">
                <span className={`password-req-item ${hasMinLength ? 'met' : ''}`}>
                  <Check size={12} /> 6+ characters
                </span>
                <span className={`password-req-item ${hasLetter ? 'met' : ''}`}>
                  <Check size={12} /> 1 letter
                </span>
                <span className={`password-req-item ${hasNumber ? 'met' : ''}`}>
                  <Check size={12} /> 1 number
                </span>
              </div>
              {errors.password && <span className="form-error">{errors.password}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="signup-confirm" className="form-label">
                Confirm Password
              </label>
              <div className="input-wrapper">
                <Lock size={16} className="input-icon" />
                <input
                  id="signup-confirm"
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  className={`form-input with-icon with-right-action ${errors.confirmPassword ? 'has-error' : ''}`}
                  placeholder="Re-enter your password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (errors.confirmPassword) {
                      setErrors((prev) => ({ ...prev, confirmPassword: undefined }));
                    }
                  }}
                />
                <button
                  type="button"
                  className="input-action-btn"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                  title={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                >
                  {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.confirmPassword && (
                <span className="form-error">{errors.confirmPassword}</span>
              )}
            </div>

            <button
              type="submit"
              className="btn btn-primary auth-submit-btn"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <span className="btn-spinner" aria-hidden="true" />
                  <span>Creating Account...</span>
                </>
              ) : (
                <>
                  <UserPlus size={17} />
                  <span>Create Account</span>
                </>
              )}
            </button>
          </form>

          <p className="auth-switch-text">
            Already have an account?{' '}
            <Link to="/signin" className="auth-link">
              Sign In
            </Link>
          </p>

          <div className="auth-demo-note">
            Simulated frontend-only registration using browser LocalStorage. Each account gets its own separate financial data.
          </div>
        </div>
      </main>
    </div>
  );
}
