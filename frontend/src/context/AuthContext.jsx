import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

const readStoredAuth = () => {
  try {
    const raw = localStorage.getItem('medislot_auth');
    if (!raw) return { user: null, token: null, role: null };
    const parsed = JSON.parse(raw);
    return {
      user: parsed.user || null,
      token: parsed.token || null,
      role: parsed.role || null,
    };
  } catch {
    return { user: null, token: null, role: null };
  }
};

export function AuthProvider({ children }) {
  const initial = readStoredAuth();
  const [user, setUser] = useState(initial.user);
  const [token, setToken] = useState(initial.token);
  const [role, setRole] = useState(initial.role);

  const login = (userData, jwtToken) => {
    const userRole = userData?.role || null;
    setUser(userData);
    setToken(jwtToken);
    setRole(userRole);
    localStorage.setItem(
      'medislot_auth',
      JSON.stringify({ user: userData, token: jwtToken, role: userRole })
    );
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    setRole(null);
    localStorage.removeItem('medislot_auth');
  };

  return (
    <AuthContext.Provider value={{ user, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
