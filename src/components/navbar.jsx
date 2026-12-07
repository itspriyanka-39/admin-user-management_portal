
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
  Bell,
  UserCircle,
  Menu,
  ChevronDown,
  LogOut,
  UserRound,
  Users,
  Ticket
} from 'lucide-react';

import { useAppContext } from '../context/AppContext';
import ConfirmModal from './ConfirmModal';

function Navbar({ collapsed = false, onToggle }) {
  const { users, requests, auth, logout } = useAppContext();
  const navigate = useNavigate();

  const [showMenu, setShowMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const currentUser = auth.role === 'user'
    ? users.find(user => String(user.id) === String(auth.userId))
    : null;

  const displayName = auth.role === 'admin'
    ? 'Admin'
    : currentUser?.name || 'User';

  const displayRole = auth.role === 'admin'
    ? 'Administrator'
    : 'User';

  const profilePath = auth.role === 'admin'
    ? '/users'
    : '/my-profile';

  const profileLabel = auth.role === 'admin'
    ? 'Manage Users'
    : 'My Profile';

  // Separate read notification storage
  const notificationStorageKey = auth.role === 'admin'
    ? 'adminReadNotificationIds'
    : `userReadNotificationIds_${auth.userId}`;

  const [readNotificationIds, setReadNotificationIds] = useState(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem(notificationStorageKey) || '[]'
      );

      return Array.isArray(saved) ? saved.map(String) : [];
    } catch {
      return [];
    }
  });

  // Filter notifications according to role
  const notifications = (requests || []).filter(request => {
    if (auth.role === 'admin') {
      return request.status === 'Pending';
    }

    return (
      String(request.userId) === String(auth.userId) &&
      ['In Progress', 'Resolved'].includes(request.status)
    );
  });

  // Show only unread notifications
  const unreadNotifications = notifications.filter(
    request => !readNotificationIds.includes(String(request.id))
  );

  function markAsRead(request) {
    const requestId = String(request.id);

    const updatedIds = [
      ...new Set([...readNotificationIds, requestId])
    ];

    setReadNotificationIds(updatedIds);

    localStorage.setItem(
      notificationStorageKey,
      JSON.stringify(updatedIds)
    );

    setShowNotifications(false);
    setShowMenu(false);

    if (auth.role === 'admin') {
      navigate('/support-requests', {
        state: { requestId: request.id }
      });
    } else {
      navigate('/support-center', {
        state: { requestId: request.id }
      });
    }
  }

  function handleLogout() {
    logout();
    setShowLogoutConfirm(false);
    setShowMenu(false);
    setShowNotifications(false);
    navigate('/login', { replace: true });
  }

  function handleProfileClick() {
    setShowMenu(false);
    navigate(profilePath);
  }

  return (
    <>
      <header className="navbar">

        <div className="navbar-left">

          {collapsed && (
            <button
              type="button"
              className="sidebar-toggle"
              onClick={onToggle}
              aria-label="Expand sidebar"
              title="Expand sidebar"
            >
              <Menu size={21} />
            </button>
          )}

          <h3>Welcome back, {displayName}!</h3>

        </div>

        <div className="navbar-right">

          {/* NOTIFICATION BELL */}
          <div className="notification-wrapper">

            <button
              className="notification-button"
              type="button"
              onClick={() => {
                setShowMenu(false);
                setShowNotifications(prev => !prev);
              }}
              aria-label={`Notifications: ${unreadNotifications.length} unread`}
              aria-expanded={showNotifications}
            >
              <Bell size={20} />

              {unreadNotifications.length > 0 && (
                <span className="notification-count">
                  {unreadNotifications.length > 99
                    ? '99+'
                    : unreadNotifications.length}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="notification-dropdown">

                <div className="notification-header">
                  <h4>Notifications</h4>
                  <span>{unreadNotifications.length} Unread</span>
                </div>

                <div className="notification-list">

                  {unreadNotifications.length === 0 ? (
                    <div className="no-notifications">
                      <Bell size={25} />
                      <p>No new notifications</p>
                    </div>
                  ) : (
                    unreadNotifications.slice(0, 10).map(request => (

                      <button
                        type="button"
                        className="notification-item unread"
                        key={request.id}
                        onClick={() => markAsRead(request)}
                      >

                        <div className="notification-icon">
                          <Ticket size={18} />
                        </div>

                        <div className="notification-info">

                          <strong>
                            {request.subject || 'Support Request'}
                          </strong>

                          {auth.role === 'admin' ? (
                            <p>
                              From: {request.userName || 'User'}
                            </p>
                          ) : (
                            <p>
                              Your request status: {request.status}
                            </p>
                          )}

                          <span>New notification</span>

                        </div>

                        <span className="unread-indicator" />

                      </button>
                    ))
                  )}

                </div>

                {unreadNotifications.length > 10 && (
                  <div className="notification-footer">
                    +{unreadNotifications.length - 10} more notifications
                  </div>
                )}

              </div>
            )}

          </div>

          {/* PROFILE MENU */}
          <div className="navbar-profile-wrapper">

            <button
              type="button"
              className="admin-profile profile-menu-trigger"
              onClick={() => {
                setShowNotifications(false);
                setShowMenu(prev => !prev);
              }}
              aria-expanded={showMenu}
              aria-haspopup="true"
            >

              <div className="admin-avatar">
                <UserCircle size={25} />
              </div>

              <div className="profile-text">
                <h4>{displayName}</h4>
                <span>{displayRole}</span>
              </div>

              <ChevronDown
                size={16}
                className={`profile-chevron ${showMenu ? 'open' : ''}`}
              />

            </button>

            {showMenu && (
              <div className="profile-dropdown">

                <div className="dropdown-user-info">
                  <strong>{displayName}</strong>
                  <span>{displayRole}</span>
                </div>

                <button
                  type="button"
                  className="dropdown-item"
                  onClick={handleProfileClick}
                >
                  {auth.role === 'admin'
                    ? <Users size={17} />
                    : <UserRound size={17} />
                  }

                  <span>{profileLabel}</span>
                </button>

                <button
                  type="button"
                  className="dropdown-item dropdown-logout"
                  onClick={() => {
                    setShowMenu(false);
                    setShowLogoutConfirm(true);
                  }}
                >
                  <LogOut size={17} />
                  <span>Logout</span>
                </button>

              </div>
            )}

          </div>

        </div>
      </header>

      <ConfirmModal
        open={showLogoutConfirm}
        title="Logout?"
        message="Are you sure you want to log out of your account?"
        confirmText="Yes, Logout"
        onCancel={() => setShowLogoutConfirm(false)}
        onConfirm={handleLogout}
        danger
      />
    </>
  );
}

export default Navbar;
