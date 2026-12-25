import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ExpenseProvider } from './context/ExpenseContext';
import Sidebar from './components/Sidebar';
import ToastContainer from './components/ToastContainer';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Analytics from './pages/Analytics';
import Settings from './pages/Settings';

function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="app-shell">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="main-area">
        <Routes>
          <Route path="/" element={<Dashboard onMenuClick={() => setSidebarOpen(true)} />} />
          <Route
            path="/transactions"
            element={<Transactions onMenuClick={() => setSidebarOpen(true)} />}
          />
          <Route
            path="/analytics"
            element={<Analytics onMenuClick={() => setSidebarOpen(true)} />}
          />
          <Route
            path="/settings"
            element={<Settings onMenuClick={() => setSidebarOpen(true)} />}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>

      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <ExpenseProvider>
      <BrowserRouter>
        <AppLayout />
      </BrowserRouter>
    </ExpenseProvider>
  );
}
