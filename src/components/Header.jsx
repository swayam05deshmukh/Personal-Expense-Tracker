import { useNavigate } from 'react-router-dom';
import { Calendar, LogOut, Menu, Moon, Plus, Sun } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useExpense } from '../context/ExpenseContext';
import { getCurrentMonthYearLabel } from '../utils/formatCurrency';

export default function Header({ title, subtitle, onMenuClick, onAddClick, actions }) {
  const { logout } = useAuth();
  const { settings, toggleTheme } = useExpense();
  const navigate = useNavigate();
  const currentMonthLabel = getCurrentMonthYearLabel();

  function handleLogout() {
    logout();
    navigate('/signin', { replace: true });
  }

  return (
    <header className="top-header">
      <div className="header-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>
        <div>
          <h1 className="page-title">{title}</h1>
          {subtitle && <p className="page-subtitle">{subtitle}</p>}
        </div>
      </div>

      <div className="header-actions">
        <div className="period-pill" title="Current month and year">
          <Calendar size={14} />
          <span>{currentMonthLabel}</span>
        </div>

        <button
          type="button"
          className="icon-btn"
          onClick={toggleTheme}
          title={settings.theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          aria-label={settings.theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
        >
          {settings.theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <button
          type="button"
          className="icon-btn danger"
          onClick={handleLogout}
          title="Sign Out"
          aria-label="Sign Out"
        >
          <LogOut size={17} />
        </button>

        {actions}

        {onAddClick && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={onAddClick}
            aria-label="Add Transaction"
            title="Add Transaction"
          >
            <Plus size={17} strokeWidth={2.5} />
            <span className="btn-label">Add Transaction</span>
          </button>
        )}
      </div>
    </header>
  );
}
