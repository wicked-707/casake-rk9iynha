import { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '@/api/auth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() =>
    localStorage.getItem('casake_token')
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      authApi
        .me(token)
        .then((data) => setUser(data))
        .catch(() => {
          setToken(null);
          localStorage.removeItem('casake_token');
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [token]);

  const login = async (credentials) => {
    const { user, token } = await authApi.login(credentials);
    setToken(token);
    setUser(user);
    localStorage.setItem('casake_token', token);
    return user;
  };

  const logout = async () => {
    if (token) {
      try {
        await authApi.logout(token);
      } catch (e) {
        // ignore errors, clear local state anyway
      }
    }
    setUser(null);
    setToken(null);
    localStorage.removeItem('casake_token');
  };

  const isAuthenticated = !!user;
  const isRole = (role) => user?.role === role;

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated,
        isRole,
        login,
        logout,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuthContext = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuthContext must be used inside AuthProvider');
  return ctx;
};
