
import { useState } from 'react';
import { useAppContext } from '../hooks/useAppContext';
import FormField from '../components/FormField';
import StatusBadge from '../components/StatusBadge';
import PasswordInput from '../components/PasswordInput';

import {
  UserCircle,
  Pencil,
  X,
  Lock,
  KeyRound,
  ChevronRight
} from 'lucide-react';

function MyProfile() {
  const { users, setUsers, auth, notify } = useAppContext();

const userId = auth.userId;
const currentUser = auth.user || users.find(
  user => String(user.id) === String(userId)
);
  

  const [isEditing, setIsEditing] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  const [fieldErrors, setFieldErrors] = useState({});

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [passwordErrors, setPasswordErrors] = useState({});

  if (!currentUser) {
    return <p>User details not found. Please login again.</p>;
  }

  function handleEdit() {
    setName(currentUser.name);
    setEmail(currentUser.email);
    setPhone(currentUser.phone || '');
    setFieldErrors({});
    setIsEditing(true);
  }

  function handleSave(e) {
    e.preventDefault();

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = phone.trim();

    const errors = {
      name: !cleanName
        ? 'Full name is required.'
        : '',

      email: !cleanEmail
        ? 'Email address is required.'
        : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)
          ? 'Please enter a valid email address.'
          : '',

      phone: !cleanPhone
        ? 'Phone number is required.'
        : !/^\d{10}$/.test(cleanPhone)
          ? 'Phone number must contain 10 digits.'
          : ''
    };

    const emailExists = users.some(
      user =>
        user.id !== userId &&
        user.email.toLowerCase() === cleanEmail
    );

    if (!errors.email && emailExists) {
      errors.email = 'This email is already registered.';
    }

    setFieldErrors(errors);

    if (Object.values(errors).some(Boolean)) return;

    setUsers(prevUsers =>
      prevUsers.map(user =>
        user.id === userId
          ? {
              ...user,
              name: cleanName,
              email: cleanEmail,
              phone: cleanPhone
            }
          : user
      )
    );

    setIsEditing(false);
    setFieldErrors({});
    notify('Profile updated successfully!');
  }

  function updateProfileField(field, value) {
    if (field === 'name') setName(value);
    if (field === 'email') setEmail(value);
    if (field === 'phone') setPhone(value);

    setFieldErrors(prev => ({
      ...prev,
      [field]: ''
    }));
  }

  function updatePasswordField(field, value) {
    if (field === 'currentPassword') setCurrentPassword(value);
    if (field === 'newPassword') setNewPassword(value);
    if (field === 'confirmPassword') setConfirmPassword(value);

    setPasswordErrors(prev => ({
      ...prev,
      [field]: ''
    }));
  }

  function handlePasswordChange(e) {
    e.preventDefault();

    const errors = {};

    if (!currentPassword.trim()) {
      errors.currentPassword = 'Current password is required.';
    } else if (currentUser.password !== currentPassword) {
      errors.currentPassword = 'Current password is incorrect.';
    }

    if (!newPassword.trim()) {
      errors.newPassword = 'New password is required.';
    } else if (newPassword.length < 6) {
      errors.newPassword = 'Password must be at least 6 characters.';
    } else if (newPassword === currentPassword) {
      errors.newPassword = 'New password must be different.';
    }

    if (!confirmPassword.trim()) {
      errors.confirmPassword = 'Please confirm your new password.';
    } else if (newPassword !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match.';
    }

    if (!currentUser.password) {
      errors.currentPassword = 'Password is not configured for this account.';
    }

    setPasswordErrors(errors);

    if (Object.keys(errors).length > 0) return;

    setUsers(prevUsers =>
      prevUsers.map(user =>
        user.id === userId
          ? { ...user, password: newPassword }
          : user
      )
    );

    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setPasswordErrors({});
    setShowPasswordForm(false);

    notify('Password changed successfully!');
  }

  function closePasswordForm() {
    setShowPasswordForm(false);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setPasswordErrors({});
  }

  return (
    <div className="user-panel-page">

      <div className="user-panel-header">
        <div>
          <h1>My Profile</h1>
          <p>View and manage your personal information.</p>
        </div>

        {!isEditing && (
          <button className="profile-edit-btn" onClick={handleEdit}>
            <Pencil size={17} />
            Edit Profile
          </button>
        )}
      </div>

      <div className="user-details-card profile-main-card">

        <div className="profile-avatar">
          <UserCircle size={48} />
        </div>

        {isEditing ? (
          <form onSubmit={handleSave} className="profile-form" noValidate>

            <div className="profile-form-grid">

              <FormField label="Full Name" error={fieldErrors.name}>
                <input
                  type="text"
                  value={name}
                  onChange={e => updateProfileField('name', e.target.value)}
                  placeholder="Enter your name"
                  className={fieldErrors.name ? 'input-error' : ''}
                  aria-invalid={Boolean(fieldErrors.name)}
                />
              </FormField>

              <FormField label="Email Address" error={fieldErrors.email}>
                <input
                  type="email"
                  value={email}
                  onChange={e => updateProfileField('email', e.target.value)}
                  placeholder="Enter your email"
                  className={fieldErrors.email ? 'input-error' : ''}
                  aria-invalid={Boolean(fieldErrors.email)}
                />
              </FormField>

              <FormField label="Phone Number" error={fieldErrors.phone}>
                <input
                  type="tel"
                  inputMode="numeric"
                  value={phone}
                  onChange={e => {
                    const numericPhone = e.target.value
                      .replace(/\D/g, '')
                      .slice(0, 10);

                    updateProfileField('phone', numericPhone);
                  }}
                  maxLength={10}
                  placeholder="Enter 10-digit phone number"
                  className={fieldErrors.phone ? 'input-error' : ''}
                  aria-invalid={Boolean(fieldErrors.phone)}
                />
              </FormField>

            </div>

            <div className="profile-actions">

              <button type="submit" className="profile-save-btn">
                Save Changes
              </button>

              <button
                type="button"
                className="profile-cancel-btn"
                onClick={() => {
                  setIsEditing(false);
                  setFieldErrors({});
                }}
              >
                Cancel
              </button>

            </div>

          </form>
        ) : (
          <div className="profile-info-grid">

            <div>
              <span>Full Name</span>
              <strong>{currentUser.name}</strong>
            </div>

            <div>
              <span>Email Address</span>
              <strong>{currentUser.email}</strong>
            </div>

            <div>
              <span>Phone Number</span>
              <strong>{currentUser.phone || 'Not provided'}</strong>
            </div>

            <div>
              <span>Account Status</span>
              <StatusBadge status={currentUser.status || 'Active'} />
            </div>

          </div>
        )}

      </div>

      {/* Security Section */}
      <div className="user-details-card security-card">

        <div className="security-icon">
          <Lock size={23} />
        </div>

        <div className="security-content">
          <h2>Account Security</h2>
          <p>Keep your account secure by updating your password.</p>

          {!showPasswordForm && (
            <button
              type="button"
              className="change-password-link"
              onClick={() => {
                setPasswordErrors({});
                setShowPasswordForm(true);
              }}
            >
              <KeyRound size={17} />
              Change Password
              <ChevronRight size={17} />
            </button>
          )}
        </div>

        {showPasswordForm && (
          <form onSubmit={handlePasswordChange} className="password-form" noValidate>

            <h3>Update Your Password</h3>
            <p>Enter your current password and choose a new one.</p>

            <FormField
              label="Current Password"
              error={passwordErrors.currentPassword}
            >
              <div className="field-control">
                <PasswordInput
                  value={currentPassword}
                  onChange={e => updatePasswordField('currentPassword', e.target.value)}
                  placeholder="Enter current password"
                  autoComplete="current-password"
                  inputClassName={
                    passwordErrors.currentPassword ? 'input-error' : ''
                  }
                  aria-invalid={Boolean(passwordErrors.currentPassword)}
                />
              </div>
            </FormField>

            <FormField
              label="New Password"
              error={passwordErrors.newPassword}
            >
              <div className="field-control">
                <PasswordInput
                  value={newPassword}
                  onChange={e => updatePasswordField('newPassword', e.target.value)}
                  placeholder="Minimum 6 characters"
                  autoComplete="new-password"
                  inputClassName={
                    passwordErrors.newPassword ? 'input-error' : ''
                  }
                  aria-invalid={Boolean(passwordErrors.newPassword)}
                />
              </div>
            </FormField>

            <FormField
              label="Confirm New Password"
              error={passwordErrors.confirmPassword}
            >
              <div className="field-control">
                <PasswordInput
                  value={confirmPassword}
                  onChange={e => updatePasswordField('confirmPassword', e.target.value)}
                  placeholder="Confirm new password"
                  autoComplete="new-password"
                  inputClassName={
                    passwordErrors.confirmPassword ? 'input-error' : ''
                  }
                  aria-invalid={Boolean(passwordErrors.confirmPassword)}
                />
              </div>
            </FormField>

            <div className="profile-actions">

              <button type="submit" className="profile-save-btn">
                Update Password
              </button>

              <button
                type="button"
                className="profile-cancel-btn"
                onClick={closePasswordForm}
              >
                <X size={16} />
                Cancel
              </button>

            </div>

          </form>
        )}

      </div>

    </div>
  );
}

export default MyProfile;
