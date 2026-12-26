
const API_URL = `${import.meta.env.VITE_API_URL}/auth`;
const API_BASE_URL = import.meta.env.VITE_API_URL;

// Handle unauthorized requests
function handleUnauthorized(response) {
  if (response.status === 401) {
    localStorage.removeItem('token');
    window.location.href = '/login';
  }
}

// REGISTER USER
export const registerUser = async (formData) => {
  const response = await fetch(`${API_URL}/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(formData),
  });

  const responseText = await response.text();

  let data;

  try {
    data = responseText ? JSON.parse(responseText) : {};
  } catch {
    throw new Error(
      `Server returned an invalid response. Status: ${response.status}`
    );
  }

  if (!responseText) {
    throw new Error('Server returned an empty response.');
  }

  if (!response.ok) {
    throw new Error(data.message || 'Registration failed');
  }

  return data;
};

// LOGIN USER
export const loginUser = async (credentials) => {
  const response = await fetch(`${API_URL}/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(credentials),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Login failed');
  }

  return data;
};

// GET CURRENT USER
export const getCurrentUser = async (token) => {
  const response = await fetch(`${API_URL}/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  handleUnauthorized(response);

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Authentication failed');
  }

  return data;
};

// OLD PROFILE UPDATE FUNCTION
export const updateUserProfile = async (profileData, token) => {
  const response = await fetch(`${API_URL}/me`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(profileData),
  });

  handleUnauthorized(response);

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Profile update failed');
  }

  return data;
};

// OLD CHANGE PASSWORD FUNCTION
export const changeUserPassword = async (passwordData, token) => {
  const response = await fetch(`${API_URL}/change-password`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(passwordData),
  });

  handleUnauthorized(response);

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Password change failed');
  }

  return data;
};

// GET ALL USERS - ADMIN ONLY
export const getAllUsers = async (token, filters = {}) => {
  const params = new URLSearchParams();

  if (filters.search) {
    params.append('search', filters.search);
  }

  if (filters.status && filters.status !== 'All') {
    params.append('status', filters.status);
  }

  const response = await fetch(
    `${API_BASE_URL}/users?${params.toString()}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  handleUnauthorized(response);

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch users');
  }

  return data.users;
};

// COMMON API HELPER
const apiRequest = async (url, token, options = {}) => {
  const response = await fetch(url, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  handleUnauthorized(response);

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong');
  }

  return data;
};

// CREATE USER - ADMIN
export const createUser = async (userData, token) => {
  return apiRequest(`${API_BASE_URL}/users`, token, {
    method: 'POST',
    body: JSON.stringify(userData),
  });
};

// UPDATE USER - ADMIN
export const updateUser = async (id, userData, token) => {
  return apiRequest(`${API_BASE_URL}/users/${id}`, token, {
    method: 'PATCH',
    body: JSON.stringify(userData),
  });
};

// DELETE USER - ADMIN
export const deleteUser = async (id, token) => {
  return apiRequest(`${API_BASE_URL}/users/${id}`, token, {
    method: 'DELETE',
  });
};

// GET PROFILE
export const getProfile = async (token) => {
  return apiRequest(`${API_BASE_URL}/profile`, token);
};

// UPDATE PROFILE
export const updateProfile = async (profileData, token) => {
  return apiRequest(`${API_BASE_URL}/profile`, token, {
    method: 'PATCH',
    body: JSON.stringify(profileData),
  });
};

// CHANGE PROFILE PASSWORD
export const changeProfilePassword = async (passwordData, token) => {
  return apiRequest(`${API_BASE_URL}/profile/password`, token, {
    method: 'PATCH',
    body: JSON.stringify(passwordData),
  });
};
