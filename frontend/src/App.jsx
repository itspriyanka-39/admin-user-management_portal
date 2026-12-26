
import { useState, useEffect } from 'react';

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation
} from 'react-router-dom';

import Sidebar from './components/sidebar';
import UserSidebar from './components/userSidebar';
import Navbar from './components/navbar';

import Dashboard from './pages/dashboard';
import Users from './pages/users';
import SupportRequests from './pages/supportRequests';
import Login from './pages/login';
import Register from './pages/register';
import UserPanel from './pages/userPanel';
import MyProfile from './pages/myProfile';
import SupportCenter from './pages/supportCenter';

import { useAppContext } from './hooks/useAppContext';
import Toast from './components/Toast';

// Shared Sidebar State
function useSidebarState() {
  const [isMobile, setIsMobile] = useState(
    () => window.matchMedia('(max-width: 768px)').matches
  );

  const [collapsed, setCollapsed] = useState(
    () => window.matchMedia('(max-width: 768px)').matches
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 768px)');

    const handleResize = (event) => {
      setIsMobile(event.matches);
      setCollapsed(event.matches);
    };

    mediaQuery.addEventListener('change', handleResize);

    return () => {
      mediaQuery.removeEventListener('change', handleResize);
    };
  }, []);

  function toggleSidebar() {
    setCollapsed(prev => !prev);
  }

  return { collapsed, isMobile, toggleSidebar };
}

// Admin Layout
function AdminLayout() {
  const { collapsed, isMobile, toggleSidebar } = useSidebarState();

  return (
    <div className="app">
      <Sidebar
        collapsed={collapsed}
        onToggle={toggleSidebar}
      />

      {isMobile && !collapsed && (
        <div
          className="sidebar-backdrop"
          onClick={toggleSidebar}
        />
      )}

      <main
        className={`main-content ${
          collapsed ? 'sidebar-collapsed' : 'sidebar-expanded'
        }`}
      >
        <Navbar
          collapsed={collapsed}
          onToggle={toggleSidebar}
        />

        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/users" element={<Users />} />
          <Route
            path="/support-requests"
            element={<SupportRequests />}
          />
          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />
        </Routes>
      </main>
    </div>
  );
}

// User Layout
function UserLayout() {
  const { collapsed, isMobile, toggleSidebar } = useSidebarState();

  return (
    <div className="app">
      <UserSidebar
        collapsed={collapsed}
        onToggle={toggleSidebar}
      />

      {isMobile && !collapsed && (
        <div
          className="sidebar-backdrop"
          onClick={toggleSidebar}
        />
      )}

      <main
        className={`main-content ${
          collapsed ? 'sidebar-collapsed' : 'sidebar-expanded'
        }`}
      >
        <Navbar
          collapsed={collapsed}
          onToggle={toggleSidebar}
        />

        <Routes>
          <Route
            path="/user-panel"
            element={<UserPanel />}
          />
          <Route
            path="/my-profile"
            element={<MyProfile />}
          />
          <Route
            path="/support-center"
            element={<SupportCenter />}
          />
          <Route
            path="*"
            element={<Navigate to="/user-panel" replace />}
          />
        </Routes>
      </main>
    </div>
  );
}

// Main Layout
function Layout() {
  useLocation();

  const { auth, loading, toast, clearToast } = useAppContext();

  const role = auth.role;

  // Wait until JWT session restoration completes
  if (loading) {
    return (
      <div className="loading-screen">
        <p>Loading...</p>
      </div>
    );
  }

  // Login and Register Routes
  if (!role) {
    return (
      <>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="*"
            element={<Navigate to="/login" replace />}
          />
        </Routes>

        <Toast toast={toast} onClose={clearToast} />
      </>
    );
  }

  // User Routes
  if (role === 'user') {
    return (
      <>
        <UserLayout />
        <Toast toast={toast} onClose={clearToast} />
      </>
    );
  }

  // Admin Routes
  if (role === 'admin') {
    return (
      <>
        <AdminLayout />
        <Toast toast={toast} onClose={clearToast} />
      </>
    );
  }

  return <Navigate to="/login" replace />;
}

// Main App
function App() {
  return (
    <BrowserRouter>
      <Layout />
    </BrowserRouter>
  );
}

export default App;
