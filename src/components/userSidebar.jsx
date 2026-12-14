
import { NavLink, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAppContext } from '../hooks/useAppContext';
import ConfirmModal from './ConfirmModal';

import {
  LayoutDashboard,
  UserCircle,
  Headset,
  LogOut,
  ShieldCheck,
  ChevronLeft
} from 'lucide-react';

function UserSidebar({ collapsed = false, onToggle }) {
  const { logout } = useAppContext();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    setShowLogoutConfirm(false);
    navigate('/login', { replace: true });
  }

  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>

      <div className="sidebar-logo">
        <div className="logo-icon">
          <ShieldCheck size={24} />
        </div>

        <div className="sidebar-brand">
          <h2>TaskManager</h2>
          <span>User Panel</span>
        </div>

        {!collapsed && (
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onToggle}
            title="Collapse Sidebar"
            aria-label="Collapse Sidebar"
          >
            <ChevronLeft size={19} />
          </button>
        )}
      </div>

      <div className="sidebar-menu">
        <p className="menu-heading">MENU</p>

        <NavLink
          to="/user-panel"
          end
          className="menu-link"
          title="Dashboard"
        >
          <LayoutDashboard size={19} />
          <span>Dashboard</span>
        </NavLink>

        <NavLink
          to="/my-profile"
          className="menu-link"
          title="My Profile"
        >
          <UserCircle size={19} />
          <span>My Profile</span>
        </NavLink>

        <NavLink
          to="/support-center"
          className="menu-link"
          title="Support Center"
        >
          <Headset size={19} />
          <span>Support Center</span>
        </NavLink>
      </div>

      <div className="sidebar-bottom">
        <div className="sidebar-logout-card">

          <div className="logout-info">
            <span className="logout-icon">
              <LogOut size={19} />
            </span>

            <div>
              <h4>Leaving so soon?</h4>
              <p>Logout from your account</p>
            </div>
          </div>

          <button
            type="button"
            className="logout-button"
            onClick={() => setShowLogoutConfirm(true)}
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>

        </div>
      </div>

      <ConfirmModal
        open={showLogoutConfirm}
        title="Logout?"
        message="Are you sure you want to log out of your account?"
        confirmText="Yes, Logout"
        onCancel={() => setShowLogoutConfirm(false)}
        onConfirm={handleLogout}
        danger
      />

    </aside>
  );
}

export default UserSidebar;
