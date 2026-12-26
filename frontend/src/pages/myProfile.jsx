
import { useEffect, useState } from 'react';
import { User, ShieldCheck, Lock, Save } from 'lucide-react';

import { useAppContext } from '../hooks/useAppContext';
import PasswordInput from '../components/PasswordInput';

import {
  getProfile,
  updateProfile,
  changeProfilePassword,
} from '../services/authService';

function MyProfile() {
  const { auth, setAuth, notify } = useAppContext();

  const currentUser = auth?.user;
  const token = localStorage.getItem('token');

  const [profileData, setProfileData] = useState({
    name: '',
    email: '',
    phone: '',
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [profileErrors, setProfileErrors] = useState({});
  const [passwordErrors, setPasswordErrors] = useState({});

  const [loadingProfile, setLoadingProfile] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  // FETCH PROFILE FROM BACKEND
  useEffect(() => {
    const fetchProfile = async () => {
      if (!token) {
        setLoadingProfile(false);
        return;
      }

      try {
        const response = await getProfile(token);
        const user = response.user;

        setProfileData({
          name: user.name || '',
          email: user.email || '',
          phone: user.phone || '',
        });

        setAuth((prev) => ({
          ...prev,
          role: user.role || prev.role,
          userId: user._id || user.id || prev.userId,
          user,
        }));
      } catch (error) {
        notify(error.message || 'Unable to fetch profile.', 'error');
      } finally {
        setLoadingProfile(false);
      }
    };

    fetchProfile();
  }, [token, setAuth, notify]);

  const handleProfileChange = (e) => {
    const { name, value } = e.target;

    setProfileData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setProfileErrors((prev) => ({
      ...prev,
      [name]: '',
    }));
  };

  const handlePasswordChange = (name, value) => {
    setPasswordData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setPasswordErrors((prev) => ({
      ...prev,
      [name]: '',
    }));
  };

  const validateProfile = () => {
    const errors = {};

    if (!profileData.name.trim()) {
      errors.name = 'Name is required.';
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profileData.email.trim())) {
      errors.email = 'Enter a valid email address.';
    }

    if (!/^\d{10}$/.test(profileData.phone.trim())) {
      errors.phone = 'Phone number must contain 10 digits.';
    }

    setProfileErrors(errors);

    return Object.keys(errors).length === 0;
  };

  const validatePassword = () => {
    const errors = {};

    if (!passwordData.currentPassword) {
      errors.currentPassword = 'Current password is required.';
    }

    if (passwordData.newPassword.length < 6) {
      errors.newPassword = 'Password must contain at least 6 characters.';
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match.';
    }

    if (
      passwordData.currentPassword &&
      passwordData.currentPassword === passwordData.newPassword
    ) {
      errors.newPassword = 'Choose a different new password.';
    }

    setPasswordErrors(errors);

    return Object.keys(errors).length === 0;
  };

  // UPDATE PROFILE
  const handleSaveProfile = async (e) => {
    e.preventDefault();

    if (!validateProfile()) return;

    if (!token) {
      notify('Please login again.', 'error');
      return;
    }

    try {
      setSavingProfile(true);

      const response = await updateProfile(
        {
          name: profileData.name.trim(),
          email: profileData.email.trim(),
          phone: profileData.phone.trim(),
        },
        token
      );

      const updatedUser = response.user;

      setAuth((prev) => ({
        ...prev,
        role: updatedUser.role || prev.role,
        userId: updatedUser._id || updatedUser.id || prev.userId,
        user: updatedUser,
      }));

      setProfileData({
        name: updatedUser.name || '',
        email: updatedUser.email || '',
        phone: updatedUser.phone || '',
      });

      notify('Profile updated successfully!', 'success');
    } catch (error) {
      notify(error.message || 'Unable to update profile.', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  // CHANGE PASSWORD
  const handleSavePassword = async (e) => {
    e.preventDefault();

    if (!validatePassword()) return;

    if (!token) {
      notify('Please login again.', 'error');
      return;
    }

    try {
      setSavingPassword(true);

      await changeProfilePassword(
        {
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword,
        },
        token
      );

      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });

      setPasswordErrors({});

      notify('Password changed successfully!', 'success');
    } catch (error) {
      notify(error.message || 'Unable to change password.', 'error');
    } finally {
      setSavingPassword(false);
    }
  };

  const renderPasswordField = (label, name, placeholder) => (
    <div className={`profile-field ${passwordErrors[name] ? 'has-error' : ''}`}>
      <label htmlFor={name}>{label}</label>

      <div className="field-control">
        <PasswordInput
          name={name}
          value={passwordData[name]}
          onChange={(e) => handlePasswordChange(name, e.target.value)}
          placeholder={placeholder}
          autoComplete="new-password"
          aria-invalid={Boolean(passwordErrors[name])}
        />
      </div>

      {passwordErrors[name] && (
        <span className="field-error">
          {passwordErrors[name]}
        </span>
      )}
    </div>
  );

  if (loadingProfile) {
    return (
      <div className="user-panel-page">
        <p>Loading profile...</p>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="user-panel-page">
        <p>User details not found. Please login again.</p>
      </div>
    );
  }

  return (
    <div className="user-panel-page">
      <div className="user-panel-header">
        <div>
          <h1>My Profile</h1>
          <p>Manage your personal information and account security.</p>
        </div>
      </div>

      <div className="profile-main-card">

        {/* Profile Overview */}
        <section className="user-profile-card">
          <div className="profile-avatar">
            <User size={34} />
          </div>

          <div>
            <h2>{currentUser.name}</h2>
            <p>{currentUser.email}</p>

            <span className="user-role-badge">
              {currentUser.role || 'User'} · {currentUser.status || 'Active'}
            </span>
          </div>
        </section>

        {/* Personal Information */}
        <section className="user-details-card">
          <h2>Personal Information</h2>

          <form className="profile-form" onSubmit={handleSaveProfile}>
            <div className="profile-form-grid">

              <div className={`profile-field ${profileErrors.name ? 'has-error' : ''}`}>
                <label htmlFor="profile-name">Full Name</label>
                <input
                  id="profile-name"
                  type="text"
                  name="name"
                  value={profileData.name}
                  onChange={handleProfileChange}
                  placeholder="Enter your full name"
                  aria-invalid={Boolean(profileErrors.name)}
                />
                {profileErrors.name && (
                  <span className="field-error">{profileErrors.name}</span>
                )}
              </div>

              <div className={`profile-field ${profileErrors.email ? 'has-error' : ''}`}>
                <label htmlFor="profile-email">Email Address</label>
                <input
                  id="profile-email"
                  type="email"
                  name="email"
                  value={profileData.email}
                  onChange={handleProfileChange}
                  placeholder="Enter your email"
                  aria-invalid={Boolean(profileErrors.email)}
                />
                {profileErrors.email && (
                  <span className="field-error">{profileErrors.email}</span>
                )}
              </div>

              <div className={`profile-field ${profileErrors.phone ? 'has-error' : ''}`}>
                <label htmlFor="profile-phone">Phone Number</label>
                <input
                  id="profile-phone"
                  type="tel"
                  name="phone"
                  maxLength={10}
                  value={profileData.phone}
                  onChange={handleProfileChange}
                  placeholder="Enter 10-digit phone number"
                  aria-invalid={Boolean(profileErrors.phone)}
                />
                {profileErrors.phone && (
                  <span className="field-error">{profileErrors.phone}</span>
                )}
              </div>

            </div>

            <div className="profile-actions">
              <button
                type="submit"
                className="profile-save-btn"
                disabled={savingProfile}
              >
                <Save size={17} />
                {savingProfile ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </section>

        {/* Change Password */}
        <section className="user-details-card security-card">
          <div className="security-icon">
            <ShieldCheck size={24} />
          </div>

          <div className="security-content">
            <h2>Change Password</h2>
            <p>Update your account password securely.</p>
          </div>

          <form className="password-form" onSubmit={handleSavePassword}>
            <h3>Update Your Password</h3>
            <p>Enter your current password and choose a new one.</p>

            {renderPasswordField(
              'Current Password',
              'currentPassword',
              'Enter current password'
            )}

            {renderPasswordField(
              'New Password',
              'newPassword',
              'Enter new password'
            )}

            {renderPasswordField(
              'Confirm New Password',
              'confirmPassword',
              'Confirm new password'
            )}

            <div className="profile-actions">
              <button
                type="submit"
                className="profile-save-btn"
                disabled={savingPassword}
              >
                <Lock size={17} />
                {savingPassword ? 'Updating...' : 'Update Password'}
              </button>
            </div>
          </form>
        </section>

      </div>
    </div>
  );
}

export default MyProfile;
