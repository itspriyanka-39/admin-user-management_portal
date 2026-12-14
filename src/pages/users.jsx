
import { useState } from 'react';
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
import useDebounce from '../hooks/useDebounce';
import PasswordInput from '../components/PasswordInput';
import SearchBox from '../components/SearchBox';
import ConfirmModal from '../components/ConfirmModal';
import StatusBadge from '../components/StatusBadge';

function Users() {
  const { users, setUsers, notify } = useAppContext();

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    status: 'Active'
  });

  const [fieldErrors, setFieldErrors] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);

  const debouncedLocalSearch = useDebounce(search);
  const activeSearch = debouncedLocalSearch.trim().toLowerCase();

  const filteredUsers = users.filter(user => {
    const name = String(user.name || '').toLowerCase();
    const email = String(user.email || '').toLowerCase();
    const phone = String(user.phone || '').toLowerCase();

    const matchesSearch =
      !activeSearch ||
      name.includes(activeSearch) ||
      email.includes(activeSearch) ||
      phone.includes(activeSearch);

    const matchesStatus =
      filter === 'All' || user.status === filter;

    return matchesSearch && matchesStatus;
  });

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

  function openEditForm(user) {
    setEditingUser(user);

    setFormData({
      name: user.name,
      email: user.email,
      phone: user.phone,
      password: '',
      status: user.status
    });

    setFieldErrors({});
    setShowForm(true);
  }

  function handleSubmit(e) {
    e.preventDefault();

    const name = formData.name.trim();
    const email = formData.email.trim().toLowerCase();
    const phone = formData.phone.trim();
    const password = formData.password;

    const nextFieldErrors = {
      name: !name
        ? 'Full name is required'
        : '',

      email: !email
        ? 'Email address is required'
        : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
          ? 'Please enter a valid email address.'
          : '',

      phone: !phone
        ? 'Phone number is required'
        : !/^\d{10}$/.test(phone)
          ? 'Phone number must contain 10 digits.'
          : '',

      password: !editingUser && !password
        ? 'Password is required'
        : password && password.length < 6
          ? 'Password must contain at least 6 characters.'
          : ''
    };

    const duplicate = users.some(user =>
      String(user.email || '').toLowerCase() === email &&
      user.id !== editingUser?.id
    );

    if (!nextFieldErrors.email && duplicate) {
      nextFieldErrors.email = 'This email is already registered.';
    }

    setFieldErrors(nextFieldErrors);

    if (Object.values(nextFieldErrors).some(Boolean)) {
      return;
    }

    const cleanData = {
      name,
      email,
      phone,
      status: formData.status
    };

    if (editingUser) {
      setUsers(previousUsers =>
        previousUsers.map(user =>
          user.id === editingUser.id
            ? {
                ...user,
                ...cleanData,
                ...(password ? { password } : {})
              }
            : user
        )
      );

      notify('User updated successfully!');
    } else {
      setUsers(previousUsers => [
        ...previousUsers,
        {
          id: Date.now(),
          ...cleanData,
          password
        }
      ]);

      notify('User added successfully!');
    }

    setShowForm(false);
    setFieldErrors({});
  }

  function deleteUser() {
    if (!deleteTarget) return;

    setUsers(previousUsers =>
      previousUsers.filter(user => user.id !== deleteTarget.id)
    );

    notify('User deleted successfully!');
    setDeleteTarget(null);
  }

  return (
    <div className="page-content">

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
              {filteredUsers.length > 0 ? (
                filteredUsers.map(user => (
                  <tr key={user.id}>
                    <td className="user-name">{user.name}</td>
                    <td>{user.email}</td>
                    <td>{user.phone}</td>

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

      {showForm && (
        <div
          className="modal-overlay"
          onClick={e => {
            if (e.target === e.currentTarget) {
              setShowForm(false);
              setFieldErrors({});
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
                onClick={() => {
                  setShowForm(false);
                  setFieldErrors({});
                }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate>

              <label>Full Name</label>

              <input
                type="text"
                placeholder="Enter full name"
                value={formData.name}
                className={fieldErrors.name ? 'input-error' : ''}
                onChange={e => {
                  setFormData({
                    ...formData,
                    name: e.target.value
                  });

                  setFieldErrors(prev => ({
                    ...prev,
                    name: ''
                  }));
                }}
                aria-invalid={Boolean(fieldErrors.name)}
              />

              {fieldErrors.name && (
                <span className="field-error">
                  {fieldErrors.name}
                </span>
              )}

              <label>Email Address</label>

              <input
                type="email"
                placeholder="Enter email address"
                value={formData.email}
                className={fieldErrors.email ? 'input-error' : ''}
                onChange={e => {
                  setFormData({
                    ...formData,
                    email: e.target.value
                  });

                  setFieldErrors(prev => ({
                    ...prev,
                    email: ''
                  }));
                }}
                aria-invalid={Boolean(fieldErrors.email)}
              />

              {fieldErrors.email && (
                <span className="field-error">
                  {fieldErrors.email}
                </span>
              )}

              <label>Phone Number</label>

              <input
                type="tel"
                placeholder="10-digit phone number"
                value={formData.phone}
                maxLength={10}
                inputMode="numeric"
                pattern="[0-9]{10}"
                className={fieldErrors.phone ? 'input-error' : ''}
                onChange={e => {
                  const phone = e.target.value
                    .replace(/\D/g, '')
                    .slice(0, 10);

                  setFormData({
                    ...formData,
                    phone
                  });

                  setFieldErrors(prev => ({
                    ...prev,
                    phone: ''
                  }));
                }}
                aria-invalid={Boolean(fieldErrors.phone)}
              />

              {fieldErrors.phone && (
                <span className="field-error">
                  {fieldErrors.phone}
                </span>
              )}

              <label>
                Password {editingUser ? '(leave blank to keep current)' : ''}
              </label>

              <PasswordInput
                placeholder={
                  editingUser
                    ? 'Enter new password (optional)'
                    : 'Create password'
                }
                value={formData.password}
                onChange={e => {
                  setFormData({
                    ...formData,
                    password: e.target.value
                  });

                  setFieldErrors(prev => ({
                    ...prev,
                    password: ''
                  }));
                }}
                minLength={6}
                autoComplete="new-password"
                className={fieldErrors.password ? 'input-error' : ''}
              />

              {fieldErrors.password && (
                <span className="field-error">
                  {fieldErrors.password}
                </span>
              )}

              <div className="user-status-field">
                <label>Account Status</label>

                <div className="user-status-options">

                  <button
                    type="button"
                    className={`user-status-option active-option ${
                      formData.status === 'Active' ? 'selected' : ''
                    }`}
                    aria-pressed={formData.status === 'Active'}
                    onClick={() =>
                      setFormData(previous => ({
                        ...previous,
                        status: 'Active'
                      }))
                    }
                  >
                    <UserCheck size={20} />

                    <span>
                      <strong>Active</strong>
                      <small>Account is enabled</small>
                    </span>
                  </button>

                  <button
                    type="button"
                    className={`user-status-option inactive-option ${
                      formData.status === 'Inactive' ? 'selected' : ''
                    }`}
                    aria-pressed={formData.status === 'Inactive'}
                    onClick={() =>
                      setFormData(previous => ({
                        ...previous,
                        status: 'Inactive'
                      }))
                    }
                  >
                    <UserX size={20} />

                    <span>
                      <strong>Inactive</strong>
                      <small>Account is disabled</small>
                    </span>
                  </button>

                </div>
              </div>

              <div className="modal-actions">

                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => {
                    setShowForm(false);
                    setFieldErrors({});
                  }}
                >
                  Cancel
                </button>

                <button type="submit" className="save-btn">
                  {editingUser ? 'Update User' : 'Save User'}
                </button>

              </div>

            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete user?"
        message={
          deleteTarget
            ? `Are you sure you want to delete ${deleteTarget.name}?`
            : ''
        }
        confirmText="Delete"
        danger
        onCancel={() => setDeleteTarget(null)}
        onConfirm={deleteUser}
      />

    </div>
  );
}

export default Users;
