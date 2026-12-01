
import { Bell, UserCircle } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

function Navbar() {
  const { users, auth } = useAppContext();

  const currentUser =
    auth.role === 'user'
      ? users.find(user => user.id === auth.userId)
      : null;

  const displayName =
    auth.role === 'admin'
      ? 'Admin'
      : currentUser?.name || 'User';

  const displayRole =
    auth.role === 'admin'
      ? 'Administrator'
      : 'User';

  return (
    <header className="navbar">
      <div className="navbar-left">
        <h3>Welcome back, {displayName}!</h3>
      </div>

      <div className="navbar-right">
        {auth.role === 'admin' && (
          <button
            className="notification-button"
            type="button"
            aria-label="Notifications"
          >
            <Bell size={20} />
            <span className="notification-dot"></span>
          </button>
        )}

        <div className="admin-profile">
          <div className="admin-avatar">
            <UserCircle size={25} />
          </div>

          <div>
            <h4>{displayName}</h4>
            <span>{displayRole}</span>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
