import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  ArrowLeftRight,
  BarChart3,
  Settings,
  Wallet,
  X,
} from 'lucide-react';
import { useExpense } from '../context/ExpenseContext';
import { CURRENCIES } from '../utils/constants';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/settings', label: 'Settings', icon: Settings },
];

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'FF';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function Sidebar({ isOpen, onClose }) {
  const { settings } = useExpense();
  const currencyInfo = CURRENCIES[settings.currency] || CURRENCIES.INR;

  return (
    <>
      {isOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="Primary navigation">
        <div className="sidebar-brand">
          <NavLink to="/" className="brand-link" onClick={onClose}>
            <div className="brand-logo" aria-hidden="true">
              <Wallet size={21} strokeWidth={2.2} />
            </div>
            <div>
              <div className="brand-name">FinFlow</div>
              <div className="brand-tagline">Expense Tracker</div>
            </div>
          </NavLink>

          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-section-label">Menu</div>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <Icon size={19} strokeWidth={2} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <NavLink to="/settings" onClick={onClose} className="sidebar-user-card">
            <div className="user-avatar">{getInitials(settings.userName)}</div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{settings.userName || 'User'}</div>
              <div className="sidebar-user-meta">
                {currencyInfo.code} ({currencyInfo.symbol}) · {settings.theme === 'dark' ? 'Dark' : 'Light'} Mode
              </div>
            </div>
          </NavLink>
        </div>
      </aside>
    </>
  );
}
