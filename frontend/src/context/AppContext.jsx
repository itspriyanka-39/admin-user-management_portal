
import { createContext, useState, useEffect } from 'react';
import {
  loginUser,
  getCurrentUser
} from '../services/authService';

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
  const [users, setUsers] = useState(() =>
    getStoredData('adminUsers', [])
  );

  const [requests, setRequests] = useState(getInitialRequests);
  const [notifications, setNotifications] = useState(
    getInitialNotifications
  );

  const [auth, setAuth] = useState({
    role: null,
    userId: null,
    user: null
  });

  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  // RESTORE LOGIN SESSION
  useEffect(() => {
    async function restoreSession() {
      const token = localStorage.getItem('token');

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const data = await getCurrentUser(token);
        const currentUser = data.user || data;

        if (currentUser.status !== 'Active') {
          throw new Error('Your account is inactive.');
        }

        setAuth({
          role: currentUser.role,
          userId: currentUser._id || currentUser.id,
          user: currentUser
        });
      } catch {
        localStorage.removeItem('token');
        setAuth({
          role: null,
          userId: null,
          user: null
        });
      } finally {
        setLoading(false);
      }
    }

    restoreSession();
  }, []);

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

  // SYNC SUPPORT REQUESTS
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

  // SYNC NOTIFICATIONS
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

  // LOGIN USING BACKEND API
  
async function login(email, password) {
  const data = await loginUser({ email, password });

  if (!data?.token || !data?.user) {
    throw new Error('Invalid login response from server.');
  }

  const currentUser = data.user;

  if (currentUser.status !== 'Active') {
    throw new Error('Your account is inactive.');
  }

  localStorage.setItem('token', data.token);

  setAuth({
    role: currentUser.role,
    userId: currentUser._id || currentUser.id,
    user: currentUser
  });

  return currentUser;
}


  // LOGOUT
  function logout() {
    localStorage.removeItem('token');

    setAuth({
      role: null,
      userId: null,
      user: null
    });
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
        setAuth,
        loading,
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
