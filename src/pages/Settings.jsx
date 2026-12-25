import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Database,
  LogOut,
  Moon,
  RotateCcw,
  Save,
  Settings2,
  Sun,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useExpense } from '../context/ExpenseContext';
import { CURRENCIES } from '../utils/constants';
import { formatCurrency } from '../utils/formatCurrency';
import Header from '../components/Header';
import ConfirmationModal from '../components/ConfirmationModal';
import BudgetModal from '../components/BudgetModal';

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'FF';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function Settings({ onMenuClick }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const {
    transactions,
    budgets,
    settings,
    updateSettings,
    updateBudgets,
    clearAllTransactions,
    resetApplicationData,
  } = useExpense();

  const [userName, setUserName] = useState(settings.userName || user?.fullName || '');
  const [nameError, setNameError] = useState('');

  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [budgetModalOpen, setBudgetModalOpen] = useState(false);

  useEffect(() => {
    setUserName(settings.userName || user?.fullName || '');
  }, [settings.userName, user?.fullName]);

  function handleProfileSave(event) {
    event.preventDefault();
    const trimmed = userName.trim();
    if (!trimmed) {
      setNameError('Display name cannot be empty.');
      return;
    }
    if (trimmed.length < 2) {
      setNameError('Display name must be at least 2 characters.');
      return;
    }
    setNameError('');
    updateSettings({
      userName: trimmed,
    });
  }

  function handleLogout() {
    logout();
    navigate('/signin', { replace: true });
  }

  function handleCurrencySelect(code) {
    if (code === settings.currency) return;
    updateSettings({ currency: code });
  }

  function handleThemeSelect(theme) {
    if (theme === settings.theme) return;
    updateSettings({ theme });
  }

  return (
    <>
      <Header
        title="Settings"
        subtitle="Customize your profile, currency, appearance, budgets, and data."
        onMenuClick={onMenuClick}
      />

      <main className="page-content">
        <div className="settings-grid">
          {/* Profile Card */}
          <section className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">User Profile</h2>
                <p className="card-subtitle">Personalize your FinFlow workspace</p>
              </div>
            </div>

            <div className="profile-header">
              <div className="user-avatar user-avatar-lg">
                {getInitials(userName || settings.userName)}
              </div>
              <div>
                <div className="profile-display-name">
                  {settings.userName || 'User'}
                </div>
                <div className="profile-display-sub">
                  {settings.userEmail || 'Local profile · Stored in browser'}
                </div>
              </div>
            </div>

            <form onSubmit={handleProfileSave} noValidate>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div className="form-group">
                  <label htmlFor="settings-name" className="form-label">
                    Display Name
                  </label>
                  <input
                    id="settings-name"
                    type="text"
                    className={`form-input ${nameError ? 'has-error' : ''}`}
                    value={userName}
                    onChange={(e) => {
                      setUserName(e.target.value);
                      if (nameError) setNameError('');
                    }}
                    placeholder="Enter your name"
                    maxLength={50}
                  />
                  {nameError && <span className="form-error">{nameError}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="settings-email" className="form-label">
                    Account Email
                  </label>
                  <input
                    id="settings-email"
                    type="email"
                    className="form-input"
                    value={user?.email || settings.userEmail || ''}
                    readOnly
                    disabled
                    style={{ opacity: 0.72, cursor: 'not-allowed' }}
                  />
                  <span className="form-hint">
                    Used to sign in and isolate your account data locally.
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <button type="submit" className="btn btn-primary">
                    <Save size={16} />
                    <span>Save Profile</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger-outline"
                    onClick={handleLogout}
                  >
                    <LogOut size={16} />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            </form>
          </section>

          {/* Preferences Card */}
          <section className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Preferences</h2>
                <p className="card-subtitle">Currency formatting and theme mode</p>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
              <div>
                <div className="setting-row-title">Currency</div>
                <p className="setting-row-desc">
                  Choose the currency symbol used across cards, tables, and charts.
                </p>
                <div className="currency-options" role="radiogroup" aria-label="Select currency">
                  {Object.values(CURRENCIES).map((curr) => (
                    <button
                      key={curr.code}
                      type="button"
                      className={`currency-card-btn ${settings.currency === curr.code ? 'active' : ''}`}
                      onClick={() => handleCurrencySelect(curr.code)}
                      aria-pressed={settings.currency === curr.code}
                    >
                      <span className="currency-symbol-lg">{curr.symbol}</span>
                      <span className="currency-code-sm">{curr.code}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="setting-row-title">Appearance</div>
                <p className="setting-row-desc">
                  Switch between light and dark themes. Saved automatically.
                </p>
                <div className="theme-toggle-group" role="group" aria-label="Theme mode">
                  <button
                    type="button"
                    className={`theme-option-btn ${settings.theme === 'light' ? 'active' : ''}`}
                    onClick={() => handleThemeSelect('light')}
                    aria-pressed={settings.theme === 'light'}
                  >
                    <Sun size={17} />
                    <span>Light</span>
                  </button>
                  <button
                    type="button"
                    className={`theme-option-btn ${settings.theme === 'dark' ? 'active' : ''}`}
                    onClick={() => handleThemeSelect('dark')}
                    aria-pressed={settings.theme === 'dark'}
                  >
                    <Moon size={17} />
                    <span>Dark</span>
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Budget Quick Settings */}
          <section className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Monthly Budget Limits</h2>
                <p className="card-subtitle">Manage overall and category spending goals</p>
              </div>
            </div>

            <div className="setting-row">
              <div>
                <div className="setting-row-title">Overall Monthly Budget</div>
                <div className="setting-row-desc tabular-nums">
                  Currently set to{' '}
                  <strong>{formatCurrency(budgets.overall, settings.currency)}</strong>
                </div>
              </div>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setBudgetModalOpen(true)}
              >
                <Settings2 size={16} />
                <span>Edit Budgets</span>
              </button>
            </div>
          </section>

          {/* Data Management / Danger Zone */}
          <section className="card danger-zone-card">
            <div className="card-header">
              <div>
                <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Database size={18} style={{ color: 'var(--expense)' }} />
                  Data Management
                </h2>
                <p className="card-subtitle">
                  {transactions.length} transaction{transactions.length === 1 ? '' : 's'} stored locally in your browser.
                </p>
              </div>
            </div>

            <div className="setting-row">
              <div>
                <div className="setting-row-title">Clear All Transactions</div>
                <div className="setting-row-desc">
                  Permanently remove every transaction while keeping your settings and budgets.
                </div>
              </div>
              <button
                type="button"
                className="btn btn-danger-outline btn-sm"
                disabled={transactions.length === 0}
                onClick={() => setConfirmClearOpen(true)}
              >
                <Trash2 size={15} />
                <span>Clear Data</span>
              </button>
            </div>

            <div className="setting-row">
              <div>
                <div className="setting-row-title">Reset Application Data</div>
                <div className="setting-row-desc">
                  Restore sample demo transactions, default monthly budgets, and default settings.
                </div>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setConfirmResetOpen(true)}
              >
                <RotateCcw size={15} />
                <span>Reset App</span>
              </button>
            </div>
          </section>
        </div>
      </main>

      <BudgetModal
        isOpen={budgetModalOpen}
        budgets={budgets}
        currency={settings.currency}
        onClose={() => setBudgetModalOpen(false)}
        onSave={updateBudgets}
      />

      <ConfirmationModal
        isOpen={confirmClearOpen}
        title="Clear All Transactions"
        message={`This will permanently delete all ${transactions.length} transactions from LocalStorage. Your budgets and preferences will be kept.`}
        confirmLabel="Clear All"
        variant="danger"
        onConfirm={() => {
          clearAllTransactions();
          setConfirmClearOpen(false);
        }}
        onCancel={() => setConfirmClearOpen(false)}
      />

      <ConfirmationModal
        isOpen={confirmResetOpen}
        title="Reset Application Data"
        message="This will replace your current transactions, budgets, and preferences with the original demo data and default settings."
        confirmLabel="Reset Application"
        variant="warning"
        onConfirm={() => {
          resetApplicationData();
          setConfirmResetOpen(false);
        }}
        onCancel={() => setConfirmResetOpen(false)}
      />
    </>
  );
}
