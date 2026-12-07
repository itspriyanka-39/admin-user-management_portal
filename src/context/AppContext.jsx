
import { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext();

function getStoredData(key, defaultData) {
  try {
    const savedData = localStorage.getItem(key);

    if (savedData) {
      const parsedData = JSON.parse(savedData);

      if (Array.isArray(parsedData)) {
        return parsedData;
      }
    }
  } catch (error) {
    console.error('Error reading LocalStorage:', error);
  }

  return defaultData;
}

function getInitialUsers() {
  const defaultUsers = [
    {
      id: 1,
      name: 'Rahul Sharma',
      email: 'rahul@gmail.com',
      phone: '9876543210',
      status: 'Active'
    },
    {
      id: 2,
      name: 'Priya Singh',
      email: 'priya@gmail.com',
      phone: '9876543211',
      status: 'Active'
    },
    {
      id: 3,
      name: 'Aman Verma',
      email: 'aman@gmail.com',
      phone: '9876543212',
      status: 'Inactive'
    },
    {
      id: 4,
      name: 'Sneha Roy',
      email: 'sneha@gmail.com',
      phone: '9876543213',
      status: 'Active'
    },
    {
      id: 5,
      name: 'Arjun Das',
      email: 'arjun@gmail.com',
      phone: '9876543214',
      status: 'Inactive'
    }
  ];

  const storedUsers = getStoredData('adminUsers', defaultUsers);
  const demoEmail = 'user@gmail.com';

  const existingDemoUser = storedUsers.find(
    user => user.email?.toLowerCase() === demoEmail
  );

  if (existingDemoUser) {
    return storedUsers.map(user =>
      user.email?.toLowerCase() === demoEmail
        ? {
            ...user,
            password: 'User@123',
            status: 'Active'
          }
        : user
    );
  }

  const newId =
    Math.max(0, ...storedUsers.map(user => Number(user.id) || 0)) + 1;

  return [
    ...storedUsers,
    {
      id: newId,
      name: 'Demo User',
      email: 'user@gmail.com',
      phone: '9876543215',
      password: 'User@123',
      status: 'Active'
    }
  ];
}

export function AppProvider({ children }) {
  const [users, setUsers] = useState(getInitialUsers);

  const [requests, setRequests] = useState(() =>
    getStoredData('supportRequests', [
      {
        id: 1,
        userId: 1,
        userName: 'Rahul Sharma',
        subject: 'Unable to login',
        category: 'Technical',
        date: '2026-11-10',
        status: 'Pending',
        description: 'Unable to access my account.'
      },
      {
        id: 2,
        userId: 2,
        userName: 'Priya Singh',
        subject: 'Account update',
        category: 'Account',
        date: '2026-11-09',
        status: 'In Progress',
        description: 'Need help updating account details.'
      },
      {
        id: 3,
        userId: 3,
        userName: 'Aman Verma',
        subject: 'Payment issue',
        category: 'Billing',
        date: '2026-11-08',
        status: 'Resolved',
        description: 'Payment-related issue.'
      },
      {
        id: 4,
        userId: 4,
        userName: 'Sneha Roy',
        subject: 'Password reset',
        category: 'Technical',
        date: '2026-11-07',
        status: 'Pending',
        description: 'Need help resetting my password.'
      }
    ])
  );

  const [auth, setAuth] = useState(() => ({
    role: sessionStorage.getItem('userRole'),
    userId: Number(sessionStorage.getItem('userId')) || null
  }));

  const [toast, setToast] = useState(null);

  useEffect(() => {
    localStorage.setItem('adminUsers', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('supportRequests', JSON.stringify(requests));
  }, [requests]);

  // Automatically update names in existing support requests
  // whenever a user's name changes.
  useEffect(() => {
    setRequests(currentRequests => {
      let hasChanges = false;

      const updatedRequests = currentRequests.map(request => {
        const matchingUser = users.find(
          user => String(user.id) === String(request.userId)
        );

        if (matchingUser && request.userName !== matchingUser.name) {
          hasChanges = true;

          return {
            ...request,
            userName: matchingUser.name
          };
        }

        return request;
      });

      return hasChanges ? updatedRequests : currentRequests;
    });
  }, [users]);

  function login(role, userId = null) {
    sessionStorage.clear();

    sessionStorage.setItem('isLoggedIn', 'true');
    sessionStorage.setItem('userRole', role);

    if (userId !== null) {
      sessionStorage.setItem('userId', String(userId));
    }

    setAuth({ role, userId });
  }

  function logout() {
    sessionStorage.clear();

    setAuth({
      role: null,
      userId: null
    });
  }

  function notify(message, type = 'success') {
    setToast({
      message,
      type,
      id: Date.now()
    });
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
        clearToast: () => setToast(null)
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  return useContext(AppContext);
}
