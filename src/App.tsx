import { useState, useEffect } from 'react';
import { User } from './types';
import { initializeStore, getCurrentUser, login, logout, setCurrentUser, checkDeadlines } from './store';
import Login from './components/Login';
import AdminPanel from './components/AdminPanel';
import GestorPanel from './components/GestorPanel';
import MunicipioPanel from './components/MunicipioPanel';

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    initializeStore();
    const currentUser = getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
    }
    setLoading(false);
    // Check deadlines on load
    checkDeadlines();
  }, []);

  const handleLogin = (email: string, password: string): boolean => {
    const loggedInUser = login(email, password);
    if (loggedInUser) {
      setUser(loggedInUser);
      return true;
    }
    return false;
  };

  const handleLogout = () => {
    logout();
    setUser(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  switch (user.role) {
    case 'admin':
      return <AdminPanel user={user} onLogout={handleLogout} />;
    case 'gestor':
      return <GestorPanel user={user} onLogout={handleLogout} />;
    case 'usuario':
      return <MunicipioPanel user={user} onLogout={handleLogout} />;
    default:
      return <Login onLogin={handleLogin} />;
  }
}

export default App;
