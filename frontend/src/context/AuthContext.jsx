import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

// Read saved login from localStorage so a page refresh keeps the user logged in
const saved = JSON.parse(localStorage.getItem('auth') || 'null');

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(saved || { user: null, token: null, role: null });

  const login = (user, token) => {
    const value = { user, token, role: user.role };
    setAuth(value);
    localStorage.setItem('auth', JSON.stringify(value));
  };

  const logout = () => {
    setAuth({ user: null, token: null, role: null });
    localStorage.removeItem('auth');
  };

  return <AuthContext.Provider value={{ ...auth, login, logout }}>{children}</AuthContext.Provider>;
}

// Custom hook: const { user, token, role, login, logout } = useAuth();
export function useAuth() {
  return useContext(AuthContext);
}
