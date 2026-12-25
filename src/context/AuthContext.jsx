import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  clearSession,
  encodeDemoPassword,
  generateUserId,
  loadGlobalTheme,
  loadSession,
  loadUsers,
  normalizeEmail,
  saveGlobalTheme,
  saveSession,
  saveUsers,
} from '../utils/authStorage';

const AuthContext = createContext(null);

function sanitizePublicUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    createdAt: user.createdAt,
  };
}

function getInitialUser() {
  const session = loadSession();
  if (!session) return null;
  const users = loadUsers();
  const match = users.find((u) => u.id === session.userId);
  if (!match) {
    clearSession();
    return null;
  }
  return sanitizePublicUser(match);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getInitialUser);
  const [globalTheme, setGlobalTheme] = useState(loadGlobalTheme);

  // Keep root theme synced when on unauthenticated pages too
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', globalTheme);
    saveGlobalTheme(globalTheme);
  }, [globalTheme]);

  const register = useCallback(({ fullName, email, password }) => {
    const trimmedName = String(fullName || '').trim();
    const normalized = normalizeEmail(email);

    if (!trimmedName || trimmedName.length < 2) {
      return { ok: false, error: 'Please enter your full name (at least 2 characters).' };
    }
    if (!normalized) {
      return { ok: false, error: 'Please enter a valid email address.' };
    }

    const users = loadUsers();
    const duplicate = users.find((u) => normalizeEmail(u.email) === normalized);
    if (duplicate) {
      return {
        ok: false,
        error: 'An account with this email address already exists. Please sign in instead.',
      };
    }

    const userId = generateUserId();
    const newUser = {
      id: userId,
      fullName: trimmedName,
      email: normalized,
      passwordHash: encodeDemoPassword(password, userId),
      createdAt: new Date().toISOString(),
    };

    saveUsers([...users, newUser]);
    saveSession({ userId: newUser.id }, true);
    const publicUser = sanitizePublicUser(newUser);
    setUser(publicUser);

    return { ok: true, user: publicUser };
  }, []);

  const login = useCallback(({ email, password, rememberMe = true }) => {
    const normalized = normalizeEmail(email);
    const users = loadUsers();
    const match = users.find((u) => normalizeEmail(u.email) === normalized);

    if (!match) {
      return { ok: false, error: 'No account found with that email address.' };
    }

    const candidateHash = encodeDemoPassword(password, match.id);
    if (match.passwordHash !== candidateHash) {
      return { ok: false, error: 'Incorrect password. Please try again.' };
    }

    saveSession({ userId: match.id }, rememberMe);
    const publicUser = sanitizePublicUser(match);
    setUser(publicUser);

    return { ok: true, user: publicUser };
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setUser(null);
  }, []);

  const updateUserProfile = useCallback((updates) => {
    setUser((prev) => {
      if (!prev) return null;
      const nextName =
        updates.fullName !== undefined ? String(updates.fullName).trim() : prev.fullName;
      if (!nextName) return prev;

      const users = loadUsers();
      const updatedUsers = users.map((u) =>
        u.id === prev.id ? { ...u, fullName: nextName } : u
      );
      saveUsers(updatedUsers);

      return { ...prev, fullName: nextName };
    });
  }, []);

  const toggleGlobalTheme = useCallback(() => {
    setGlobalTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      globalTheme,
      setGlobalTheme,
      toggleGlobalTheme,
      register,
      login,
      logout,
      updateUserProfile,
    }),
    [user, globalTheme, toggleGlobalTheme, register, login, logout, updateUserProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
