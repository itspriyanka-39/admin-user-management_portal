
import { NavLink, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import ConfirmModal from './ConfirmModal';

import {
  LayoutDashboard,
  Users,
  MessageSquare,
  LogOut,
  ShieldCheck
} from 'lucide-react';

function Sidebar() {
  const { logout } = useAppContext();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    setShowLogoutConfirm(false);
    navigate('/login', { replace: true });
  }

  return (
    <aside className="sidebar">

      <div className="sidebar-logo">
        <div className="logo-icon">
          <ShieldCheck size={24} />
        </div>

        <div>
          <h2>TaskManager</h2>
          <span>Admin Panel</span>
        </div>
      </div>

      <div className="sidebar-menu">
        <p className="menu-heading">MENU</p>

        <NavLink to="/" end className="menu-link">
          <LayoutDashboard size={19} />
          <span>Dashboard</span>
        </NavLink>

        <NavLink to="/users" className="menu-link">
          <Users size={19} />
          <span>Users</span>
        </NavLink>

        <NavLink to="/support-requests" className="menu-link">
          <MessageSquare size={19} />
          <span>Support Requests</span>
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

export default Sidebar;
