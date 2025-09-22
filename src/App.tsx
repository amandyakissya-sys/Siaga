import React, { useState, useEffect } from 'react';
import LoginPage from './components/LoginPage';
import Dashboard from './components/Dashboard';
import { User, AuthProvider } from './contexts/AuthContext';
import { DataProvider } from './contexts/DataContext';

function App() {
  const [user, setUser] = useState<User | null>(null);
  
  useEffect(() => {
    // Check if user is already logged in
    const savedUser = localStorage.getItem('siaga_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const handleLogin = (userData: User) => {
    setUser(userData);
    localStorage.setItem('siaga_user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('siaga_user');
  };

  return (
    <AuthProvider value={{ user, login: handleLogin, logout: handleLogout }}>
      <DataProvider>
        <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100">
          {user ? (
            <Dashboard />
          ) : (
            <LoginPage />
          )}
        </div>
      </DataProvider>
    </AuthProvider>
  );
}

export default App;