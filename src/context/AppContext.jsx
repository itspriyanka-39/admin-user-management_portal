
import { createContext, useState, useEffect } from 'react';

const AppContext = createContext(null);

function getStoredData(key, defaultData) {
  try {
    const savedData = localStorage.getItem(key);

    if (savedData) {
      const parsedData = JSON.parse(savedData);
      if (Array.isArray(parsedData)) return parsedData;
    }
  } catch (error) {
    console.error(`Error reading ${key}:`, error);
  }

  return defaultData;
}

function getInitialUsers() {
  const users = getStoredData('adminUsers', []);

  const demoUserExists = users.some(
    user => user.email === 'user@gmail.com'
  );

  if (!demoUserExists) {
    users.push({
      id: Date.now(),
      name: 'Demo User',
      email: 'user@gmail.com',
      password: 'user123',
      role: 'user',
      status: 'Active'
    });
  }

  return users;
}

function normalizeRequests(data) {
  return data.map(request => ({
    ...request,
    priority: request.priority || 'Medium',
    replies: Array.isArray(request.replies)
      ? request.replies
      : []
  }));
}

function getInitialRequests() {
  return normalizeRequests(
    getStoredData('supportRequests', [])
  );
}

function getInitialNotifications() {
  return getStoredData('ticketNotifications', []);
}

export function AppProvider({ children }) {
  const [users, setUsers] = useState(getInitialUsers);
  const [requests, setRequests] = useState(getInitialRequests);
  const [notifications, setNotifications] = useState(
    getInitialNotifications
  );

  const [auth, setAuth] = useState(() => ({
    role: sessionStorage.getItem('userRole'),
    userId: Number(sessionStorage.getItem('userId')) || null
  }));

  const [toast, setToast] = useState(null);

  // SAVE USERS
  useEffect(() => {
    localStorage.setItem('adminUsers', JSON.stringify(users));
  }, [users]);

  // SYNC USERS FROM OTHER TABS
  useEffect(() => {
    function handleUserStorage(event) {
      if (event.key !== 'adminUsers') return;

      try {
        const updatedUsers = event.newValue
          ? JSON.parse(event.newValue)
          : [];

        if (Array.isArray(updatedUsers)) {
          setUsers(updatedUsers);
        }
      } catch (error) {
        console.error('Error syncing users:', error);
      }
    }

    window.addEventListener('storage', handleUserStorage);

    return () => {
      window.removeEventListener('storage', handleUserStorage);
    };
  }, []);

  // SAVE SUPPORT REQUESTS
  useEffect(() => {
    localStorage.setItem(
      'supportRequests',
      JSON.stringify(requests)
    );
  }, [requests]);

  // SYNC SUPPORT REQUESTS FROM OTHER TABS
  useEffect(() => {
    function handleRequestStorage(event) {
      if (event.key !== 'supportRequests') return;

      try {
        const updatedRequests = event.newValue
          ? JSON.parse(event.newValue)
          : [];

        if (Array.isArray(updatedRequests)) {
          setRequests(normalizeRequests(updatedRequests));
        }
      } catch (error) {
        console.error('Error syncing support requests:', error);
      }
    }

    window.addEventListener('storage', handleRequestStorage);

    return () => {
      window.removeEventListener('storage', handleRequestStorage);
    };
  }, []);

  // SAVE NOTIFICATIONS
  useEffect(() => {
    localStorage.setItem(
      'ticketNotifications',
      JSON.stringify(notifications)
    );
  }, [notifications]);

  // SYNC NOTIFICATIONS FROM OTHER TABS
  useEffect(() => {
    function handleNotificationStorage(event) {
      if (event.key !== 'ticketNotifications') return;

      try {
        const updatedNotifications = event.newValue
          ? JSON.parse(event.newValue)
          : [];

        if (Array.isArray(updatedNotifications)) {
          setNotifications(updatedNotifications);
        }
      } catch (error) {
        console.error('Error syncing notifications:', error);
      }
    }

    window.addEventListener('storage', handleNotificationStorage);

    return () => {
      window.removeEventListener('storage', handleNotificationStorage);
    };
  }, []);

  // AUTO LOGOUT IF USER IS DEACTIVATED OR DELETED
  useEffect(() => {
    if (auth.role !== 'user' || !auth.userId) return;

    const activeUser = users.find(
      user => String(user.id) === String(auth.userId)
    );

    if (activeUser && activeUser.status === 'Active') return;

    const message = !activeUser
      ? 'Your account has been deleted. You have been logged out.'
      : 'Your account has been deactivated. You have been logged out.';

    const timeoutId = window.setTimeout(() => {
      sessionStorage.clear();

      setToast({
        message,
        type: 'error',
        id: Date.now()
      });

      setAuth({
        role: null,
        userId: null
      });
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [users, auth.role, auth.userId]);

  // LOGIN
  function login(role, userId = null) {
    sessionStorage.clear();

    sessionStorage.setItem('isLoggedIn', 'true');
    sessionStorage.setItem('userRole', role);

    if (userId !== null) {
      sessionStorage.setItem('userId', String(userId));
    }

    setAuth({ role, userId });
  }

  // LOGOUT
  function logout() {
    sessionStorage.clear();
    setAuth({ role: null, userId: null });
  }

  // SHOW TOAST
  function notify(message, type = 'success') {
    setToast({
      message,
      type,
      id: Date.now()
    });
  }

  // ADD NOTIFICATION
  function addNotification({
    recipientRole,
    recipientUserId = null,
    requestId,
    title,
    message
  }) {
    const newNotification = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      recipientRole,
      recipientUserId,
      requestId,
      title,
      message,
      createdAt: new Date().toISOString(),
      isRead: false
    };

    setNotifications(previous => [
      newNotification,
      ...previous
    ]);
  }

  // MARK NOTIFICATION AS READ
  function markNotificationAsRead(notificationId) {
    setNotifications(previous =>
      previous.map(notification =>
        notification.id === notificationId
          ? { ...notification, isRead: true }
          : notification
      )
    );
  }

  // CLEAR TOAST
  function clearToast() {
    setToast(null);
  }

  return (
    <AppContext.Provider
      value={{
        users,
        setUsers,
        requests,
        setRequests,
        auth,
        login,
        logout,
        toast,
        notify,
        clearToast,
        notifications,
        addNotification,
        markNotificationAsRead
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export default AppContext;
