
import { useState, useEffect, useCallback } from 'react';

import {
  Plus,
  Pencil,
  Trash2,
  X,
  Users as UsersIcon,
  UserCheck,
  UserX
} from 'lucide-react';

import { useAppContext } from '../hooks/useAppContext';

import {
  getAllUsers,
  createUser,
  updateUser,
  deleteUser as deleteUserAPI
} from '../services/authService';

import useDebounce from '../hooks/useDebounce';
import PasswordInput from '../components/PasswordInput';
import SearchBox from '../components/SearchBox';
import ConfirmModal from '../components/ConfirmModal';
import StatusBadge from '../components/StatusBadge';

function Users() {
  const { auth, notify } = useAppContext();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    status: 'Active'
  });

  const [fieldErrors, setFieldErrors] = useState({});

  const activeSearch = useDebounce(search).trim();

  const isAdmin = auth?.role === 'admin';

  // FETCH USERS FROM BACKEND
  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const token = localStorage.getItem('token');

      if (!token) {
        throw new Error('Please login again.');
      }

      const data = await getAllUsers(token, {
        search: activeSearch,
        status: filter
      });

      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Unable to load users.');
    } finally {
      setLoading(false);
    }
  }, [activeSearch, filter]);

  // LOAD USERS WHEN FILTERS CHANGE
useEffect(() => {
  if (!isAdmin) return;

  let isMounted = true;

  Promise.resolve().then(() => {
    if (isMounted) {
      fetchUsers();
    }
  });

  return () => {
    isMounted = false;
  };
}, [isAdmin, fetchUsers]);

  // OPEN ADD USER FORM
  function openAddForm() {
    setEditingUser(null);

    setFormData({
      name: '',
      email: '',
      phone: '',
      password: '',
      status: 'Active'
    });

    setFieldErrors({});
    setShowForm(true);
  }

  // OPEN EDIT USER FORM
  function openEditForm(user) {
    setEditingUser(user);

    setFormData({
      name: user.name || '',
      email: user.email || '',
      phone: user.phone || '',
      password: '',
      status: user.status || 'Active'
    });

    setFieldErrors({});
    setShowForm(true);
  }

  // FORM VALIDATION
  function validateForm() {
    const errors = {};

    if (!formData.name.trim()) {
      errors.name = 'Full name is required';
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      errors.email = 'Enter a valid email address.';
    }

    if (!/^\d{10}$/.test(formData.phone.trim())) {
      errors.phone = 'Phone must contain 10 digits.';
    }

    if (!editingUser && formData.password.length < 6) {
      errors.password = 'Password must contain at least 6 characters.';
    }

    if (editingUser && formData.password && formData.password.length < 6) {
      errors.password = 'Password must contain at least 6 characters.';
    }

    setFieldErrors(errors);

    return Object.keys(errors).length === 0;
  }

  // CREATE / UPDATE USER
  async function handleSubmit(e) {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      setSubmitting(true);

      const token = localStorage.getItem('token');

      if (!token) {
        throw new Error('Please login again.');
      }

      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        status: formData.status
      };

      if (!editingUser || formData.password) {
        payload.password = formData.password;
      }

      if (editingUser) {
        await updateUser(
          editingUser._id || editingUser.id,
          payload,
          token
        );

        notify('User updated successfully.');
      } else {
        await createUser(
          {
            ...payload,
            role: 'user'
          },
          token
        );

        notify('User created successfully.');
      }

      setShowForm(false);
      setEditingUser(null);

      await fetchUsers();
    } catch (err) {
      notify(err.message || 'Unable to save user.');
    } finally {
      setSubmitting(false);
    }
  }

  // DELETE USER
  async function handleDeleteUser() {
    if (!deleteTarget) return;

    try {
      setSubmitting(true);

      const token = localStorage.getItem('token');

      if (!token) {
        throw new Error('Please login again.');
      }

      await deleteUserAPI(
        deleteTarget._id || deleteTarget.id,
        token
      );

      notify('User deleted successfully.');
      setDeleteTarget(null);

      await fetchUsers();
    } catch (err) {
      notify(err.message || 'Unable to delete user.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page-content">

      {/* HEADER */}
      <div className="users-header">
        <div>
          <h1>Users Management</h1>
          <p>Manage and organize all registered users.</p>
        </div>

        <button className="add-user-btn" onClick={openAddForm}>
          <Plus size={18} />
          Add New User
        </button>
      </div>

      {/* USER SUMMARY */}
      <div className="user-summary">

        <div>
          <div>
            <span>Total Users</span>
            <h2>{users.length}</h2>
          </div>

          <div className="stat-icon total-users-icon">
            <UsersIcon size={22} />
          </div>
        </div>

        <div>
          <div>
            <span>Active Users</span>
            <h2>
              {users.filter(user => user.status === 'Active').length}
            </h2>
          </div>

          <div className="stat-icon active-users-icon">
            <UserCheck size={22} />
          </div>
        </div>

        <div>
          <div>
            <span>Inactive Users</span>
            <h2>
              {users.filter(user => user.status === 'Inactive').length}
            </h2>
          </div>

          <div className="stat-icon inactive-users-icon">
            <UserX size={22} />
          </div>
        </div>

      </div>

      {/* USERS TABLE */}
      <div className="users-table-card">

        <div className="users-toolbar">

          <SearchBox
            value={search}
            onChange={setSearch}
            placeholder="Search users by name, email, or phone..."
          />

          <select
            value={filter}
            onChange={e => setFilter(e.target.value)}
          >
            <option value="All">All Users</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>

        </div>

        <div className="table-scroll">
          <table className="users-table">

            <thead>
              <tr>
                <th>USER</th>
                <th>EMAIL</th>
                <th>PHONE</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>

              {!isAdmin ? (
                <tr>
                  <td colSpan="5" className="no-users">
                    Admin access is required.
                  </td>
                </tr>
              ) : loading ? (
                <tr>
                  <td colSpan="5" className="no-users">
                    Loading users...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan="5" className="no-users">
                    {error}
                  </td>
                </tr>
              ) : users.length > 0 ? (
                users.map(user => (
                  <tr key={user._id || user.id}>

                    <td className="user-name">
                      {user.name}
                    </td>

                    <td>{user.email}</td>

                    <td>{user.phone || '-'}</td>

                    <td>
                      <StatusBadge status={user.status} />
                    </td>

                    <td>
                      <div className="user-actions">

                        <button
                          className="edit-btn"
                          onClick={() => openEditForm(user)}
                          title="Edit User"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          className="delete-btn"
                          onClick={() => setDeleteTarget(user)}
                          title="Delete User"
                        >
                          <Trash2 size={16} />
                        </button>

                      </div>
                    </td>

                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="no-users">
                    No users found.
                  </td>
                </tr>
              )}

            </tbody>

          </table>
        </div>
      </div>

      {/* ADD / EDIT USER MODAL */}
      {showForm && (
        <div
          className="modal-overlay"
          onClick={e => {
            if (e.target === e.currentTarget && !submitting) {
              setShowForm(false);
            }
          }}
        >
          <div className="user-modal">

            <div className="modal-header">
              <div>
                <h2>
                  {editingUser ? 'Edit User' : 'Add New User'}
                </h2>

                <p>Enter the user details below.</p>
              </div>

              <button
                type="button"
                className="close-modal"
                disabled={submitting}
                onClick={() => setShowForm(false)}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate>

              <label>Full Name</label>

              <input
                value={formData.name}
                onChange={e => setFormData({
                  ...formData,
                  name: e.target.value
                })}
              />

              {fieldErrors.name && (
                <span className="field-error">
                  {fieldErrors.name}
                </span>
              )}

              <label>Email Address</label>

              <input
                type="email"
                value={formData.email}
                onChange={e => setFormData({
                  ...formData,
                  email: e.target.value
                })}
              />

              {fieldErrors.email && (
                <span className="field-error">
                  {fieldErrors.email}
                </span>
              )}

              <label>Phone Number</label>

              <input
                value={formData.phone}
                maxLength={10}
                onChange={e => setFormData({
                  ...formData,
                  phone: e.target.value.replace(/\D/g, '').slice(0, 10)
                })}
              />

              {fieldErrors.phone && (
                <span className="field-error">
                  {fieldErrors.phone}
                </span>
              )}

              <label>
                Password {editingUser && '(Leave blank to keep current password)'}
              </label>

              <PasswordInput
                value={formData.password}
                onChange={e => setFormData({
                  ...formData,
                  password: e.target.value
                })}
                placeholder="Password"
              />

              {fieldErrors.password && (
                <span className="field-error">
                  {fieldErrors.password}
                </span>
              )}

              <label>Status</label>

              <select
                value={formData.status}
                onChange={e => setFormData({
                  ...formData,
                  status: e.target.value
                })}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>

              <div className="modal-actions">

                <button
                  type="button"
                  className="cancel-btn"
                  disabled={submitting}
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-btn"
                  disabled={submitting}
                >
                  {submitting
                    ? 'Saving...'
                    : editingUser
                      ? 'Update User'
                      : 'Create User'}
                </button>

              </div>

            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION */}
      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete user?"
        message={
          deleteTarget
            ? `Are you sure you want to delete ${deleteTarget.name}?`
            : ''
        }
        confirmText={submitting ? 'Deleting...' : 'Delete'}
        danger
        onCancel={() => {
          if (!submitting) setDeleteTarget(null);
        }}
        onConfirm={handleDeleteUser}
      />

    </div>
  );
}

export default Users;
