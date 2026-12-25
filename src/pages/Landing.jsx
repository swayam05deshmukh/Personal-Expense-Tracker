import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Moon,
  PieChart,
  ShieldCheck,
  Sparkles,
  Sun,
  Users,
  Wallet,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const FEATURES = [
  {
    icon: Wallet,
    variant: 'primary',
    title: 'Expense & Income Tracking',
    description:
      'Log transactions in seconds with categories, payment methods, search, filters, and instant balance updates.',
  },
  {
    icon: PieChart,
    variant: 'warning',
    title: 'Smart Monthly Budgets',
    description:
      'Set overall and category spending limits with automatic 80% warning alerts and 100% exceeded indicators.',
  },
  {
    icon: BarChart3,
    variant: 'income',
    title: 'Interactive Analytics',
    description:
      'Explore monthly cash flow comparisons, spending trends, savings rates, and category breakdowns via Recharts.',
  },
  {
    icon: Users,
    variant: 'primary',
    title: 'Multi-Account Workspaces',
    description:
      'Every registered account maintains its own isolated transactions, budgets, currency, and theme preferences.',
  },
];

const PREVIEW_BARS = [
  { label: 'Sep', inc: 68, exp: 34 },
  { label: 'Oct', inc: 78, exp: 42 },
  { label: 'Nov', inc: 84, exp: 48 },
  { label: 'Dec', inc: 92, exp: 44 },
];

export default function Landing() {
  const { globalTheme, toggleGlobalTheme } = useAuth();

  return (
    <div className="landing-page">
      {/* Top Navbar */}
      <nav className="landing-nav" aria-label="Landing navigation">
        <div className="landing-nav-inner">
          <Link to="/" className="brand-link">
            <div className="brand-logo" aria-hidden="true">
              <Wallet size={21} strokeWidth={2.2} />
            </div>
            <div>
              <div className="brand-name">FinFlow</div>
              <div className="brand-tagline">Personal Expense Tracker</div>
            </div>
          </Link>

          <div className="landing-nav-actions">
            <button
              type="button"
              className="icon-btn"
              onClick={toggleGlobalTheme}
              title={globalTheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              aria-label={globalTheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            >
              {globalTheme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <Link to="/signin" className="btn btn-secondary btn-sm">
              Sign In
            </Link>
            <Link to="/signup" className="btn btn-primary btn-sm">
              Sign Up
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="landing-hero">
        <div>
          <div className="hero-badge">
            <Sparkles size={14} />
            <span>Modern Personal Finance Dashboard</span>
          </div>

          <h1 className="hero-title">
            Take control of your{' '}
            <span className="hero-title-accent">spending & savings</span>
          </h1>

          <p className="hero-description">
            FinFlow helps you track daily income and expenses, set smart monthly budgets,
            and understand your money with clean interactive analytics—all inside a
            responsive, easy-to-use workspace.
          </p>

          <div className="hero-cta-group">
            <Link to="/signup" className="btn btn-primary btn-lg">
              <span>Get Started</span>
              <ArrowRight size={18} />
            </Link>
            <Link to="/signin" className="btn btn-secondary btn-lg">
              Sign In to Your Account
            </Link>
          </div>

          <div className="hero-trust-row">
            <span className="hero-trust-item">
              <CheckCircle2 size={15} />
              INR, USD & EUR Support
            </span>
            <span className="hero-trust-item">
              <CheckCircle2 size={15} />
              Light & Dark Themes
            </span>
            <span className="hero-trust-item">
              <CheckCircle2 size={15} />
              Separate Account Data
            </span>
          </div>
        </div>

        {/* Visual Dashboard Preview */}
        <div className="hero-preview-wrap" aria-hidden="true">
          <div className="hero-preview-card">
            <div className="preview-card-header">
              <div className="preview-dot-group">
                <span className="preview-dot" style={{ backgroundColor: '#ef4444' }} />
                <span className="preview-dot" style={{ backgroundColor: '#f59e0b' }} />
                <span className="preview-dot" style={{ backgroundColor: '#10b981' }} />
              </div>
              <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                FinFlow Overview
              </span>
            </div>

            <div className="preview-kpis">
              <div className="preview-kpi">
                <div className="preview-kpi-label">Total Balance</div>
                <div className="preview-kpi-value tabular-nums">₹1,82,850</div>
              </div>
              <div className="preview-kpi">
                <div className="preview-kpi-label">Monthly Savings</div>
                <div className="preview-kpi-value income tabular-nums">+₹46,850</div>
              </div>
              <div className="preview-kpi">
                <div className="preview-kpi-label">Monthly Income</div>
                <div className="preview-kpi-value income tabular-nums">₹84,500</div>
              </div>
              <div className="preview-kpi">
                <div className="preview-kpi-label">Monthly Expenses</div>
                <div className="preview-kpi-value expense tabular-nums">₹37,650</div>
              </div>
            </div>

            <div className="preview-bars">
              {PREVIEW_BARS.map((bar) => (
                <div key={bar.label} className="preview-bar-col">
                  <div className="preview-bar-pair">
                    <div
                      className="preview-bar income"
                      style={{ height: `${bar.inc}%` }}
                    />
                    <div
                      className="preview-bar expense"
                      style={{ height: `${bar.exp}%` }}
                    />
                  </div>
                  <span className="preview-bar-label">{bar.label}</span>
                </div>
              ))}
            </div>

            <div className="preview-budget-row">
              <div className="preview-budget-top">
                <span>Monthly Budget Utilization</span>
                <span className="tabular-nums" style={{ color: 'var(--primary)' }}>
                  68% used
                </span>
              </div>
              <div className="progress-track sm">
                <div className="progress-fill safe" style={{ width: '68%' }} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="landing-features" aria-label="Features">
        <div className="landing-section-head">
          <h2 className="landing-section-title">Everything you need to manage money</h2>
          <p className="landing-section-desc">
            Designed with clarity and speed so you spend less time logging expenses and
            more time achieving your savings goals.
          </p>
        </div>

        <div className="features-grid">
          {FEATURES.map(({ icon: Icon, variant, title, description }) => (
            <div key={title} className="feature-card">
              <div className={`summary-icon-wrap ${variant}`}>
                <Icon size={20} strokeWidth={2.1} />
              </div>
              <h3 className="feature-title">{title}</h3>
              <p className="feature-desc">{description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="landing-footer-inner">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <ShieldCheck size={15} />
            Demo app: accounts and financial data are stored locally in your browser (not production-secure auth).
          </span>
          <div style={{ display: 'flex', gap: 16 }}>
            <Link to="/signin" className="auth-link">
              Sign In
            </Link>
            <Link to="/signup" className="auth-link">
              Create Account
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
