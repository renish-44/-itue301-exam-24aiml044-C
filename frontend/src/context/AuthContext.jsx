import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

/**
 * Reads persisted auth state from localStorage safely so page refreshes keep
 * the user logged in without crashing on malformed JSON.
 */
function readStoredAuth() {
  try {
    const token = localStorage.getItem('token');
    const rawUser = localStorage.getItem('user');
    const user = rawUser ? JSON.parse(rawUser) : null;
    if (token && user) {
      return { user, token, role: user.role || null };
    }
  } catch {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }
  return { user: null, token: null, role: null };
}

/**
 * Provides authentication state ({ user, token, role }) and login/logout actions
 * across the entire React component tree.
 */
export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(readStoredAuth);

  // Save credentials both in React state and localStorage for refresh persistence
  const login = (userData, token) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setAuth({
      user: userData,
      token,
      role: userData?.role || null,
    });
  };

  // Clear credentials from both React state and localStorage on sign-out
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setAuth({ user: null, token: null, role: null });
  };

  return (
    <AuthContext.Provider value={{ ...auth, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

/**
 * Custom hook to consume AuthContext cleanly inside components.
 */
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
