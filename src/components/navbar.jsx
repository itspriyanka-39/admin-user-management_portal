
import { useState, useRef } from 'react';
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

import { useAppContext } from '../hooks/useAppContext';
import useClickOutside from '../hooks/useClickOutside';
import ConfirmModal from './ConfirmModal';

function Navbar({ collapsed = false, onToggle }) {
  const {
    users = [],
    auth,
    logout,
    notifications = [],
    markNotificationAsRead
  } = useAppContext();

  const navigate = useNavigate();

  const [showMenu, setShowMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const notificationRef = useRef(null);
  const profileRef = useRef(null);

  const role = String(auth?.role || '').trim().toLowerCase();

  const currentUser = role === 'user'
    ? users.find(
        user => String(user.id) === String(auth?.userId)
      )
    : null;

  const displayName = role === 'admin'
    ? 'Admin'
    : currentUser?.name || 'User';

  const displayRole = role === 'admin'
    ? 'Administrator'
    : 'User';

  const profilePath = role === 'admin'
    ? '/users'
    : '/my-profile';

  const profileLabel = role === 'admin'
    ? 'Manage Users'
    : 'My Profile';

  useClickOutside(
    notificationRef,
    () => setShowNotifications(false),
    showNotifications
  );

  useClickOutside(
    profileRef,
    () => setShowMenu(false),
    showMenu
  );

  // Show only notifications belonging to the logged-in account.
  const userNotifications = notifications.filter(notification => {
    if (notification.recipientRole !== role) {
      return false;
    }

    if (role === 'user') {
      return (
        String(notification.recipientUserId) ===
        String(auth?.userId)
      );
    }

    return role === 'admin';
  });

  const unreadNotifications = userNotifications.filter(
    notification => !notification.isRead
  );

  function handleNotificationClick(notification) {
    markNotificationAsRead(notification.id);

    setShowNotifications(false);
    setShowMenu(false);

    if (role === 'admin') {
      navigate('/support-requests', {
        state: { requestId: notification.requestId }
      });
    } else {
      navigate('/support-center', {
        state: { requestId: notification.requestId }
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
          <div
            className="notification-wrapper"
            ref={notificationRef}
          >
            <button
              className="notification-button"
              type="button"
              onClick={() => {
                setShowMenu(false);
                setShowNotifications(previous => !previous);
              }}
              aria-label={`Notifications: ${unreadNotifications.length} unread`}
              aria-expanded={showNotifications}
              aria-haspopup="true"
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
                  <span>
                    {unreadNotifications.length} Unread
                  </span>
                </div>

                <div className="notification-list">
                  {unreadNotifications.length === 0 ? (
                    <div className="no-notifications">
                      <Bell size={25} />
                      <p>No new notifications</p>
                    </div>
                  ) : (
                    unreadNotifications.slice(0, 10).map(
                      notification => (
                        <button
                          type="button"
                          className="notification-item unread"
                          key={notification.id}
                          onClick={() =>
                            handleNotificationClick(notification)
                          }
                        >
                          <div className="notification-icon">
                            <Ticket size={18} />
                          </div>

                          <div className="notification-info">
                            <strong>
                              {notification.title || 'Support Request'}
                            </strong>

                            <p>
                              {notification.message}
                            </p>

                            <span>New notification</span>
                          </div>

                          <span className="unread-indicator" />
                        </button>
                      )
                    )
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
          <div
            className="navbar-profile-wrapper"
            ref={profileRef}
          >
            <button
              type="button"
              className="admin-profile profile-menu-trigger"
              onClick={() => {
                setShowNotifications(false);
                setShowMenu(previous => !previous);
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
                  {role === 'admin'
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
