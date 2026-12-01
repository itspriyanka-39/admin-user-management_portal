
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import PasswordInput from '../components/PasswordInput';

function Register() {
  const navigate = useNavigate();
  const { users, setUsers } = useAppContext();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  });

  const [fieldErrors, setFieldErrors] = useState({});
  const [success, setSuccess] = useState('');

  function handleChange(e) {
    const { name, value } = e.target;

    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    setFieldErrors(prev => ({
      ...prev,
      [name]: ''
    }));
  }

  function handleRegister(e) {
    e.preventDefault();
    setSuccess('');

    const name = formData.name.trim();
    const email = formData.email.trim().toLowerCase();
    const phone = formData.phone.trim();

    const errors = {};

    if (!name) {
      errors.name = 'Full name is required.';
    }

    if (!email) {
      errors.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = 'Please enter a valid email address.';
    } else if (
      users.some(user => user.email.trim().toLowerCase() === email)
    ) {
      errors.email = 'This email is already registered.';
    }

    if (!phone) {
      errors.phone = 'Phone number is required.';
    } else if (!/^\d{10}$/.test(phone)) {
      errors.phone = 'Phone number must contain 10 digits.';
    }

    if (!formData.password) {
      errors.password = 'Password is required.';
    } else if (formData.password.length < 6) {
      errors.password = 'Password must be at least 6 characters.';
    }

    if (!formData.confirmPassword) {
      errors.confirmPassword = 'Please confirm your password.';
    } else if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match.';
    }

    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) return;

    const newUser = {
      id: Date.now(),
      name,
      email,
      phone,
      password: formData.password,
      status: 'Active'
    };

    setUsers(previousUsers => [...previousUsers, newUser]);

    setSuccess('Registration successful! Please login.');

    setFormData({
      name: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: ''
    });

    setTimeout(() => navigate('/login'), 1200);
  }

  return (
    <div className="login-page">
      <form className="login-card register-card" onSubmit={handleRegister}>
        <h1>Create Account</h1>
        <p>Register to access your user panel.</p>

        <div className={`register-field ${fieldErrors.name ? 'has-error' : ''}`}>
          <label>Full Name</label>
          <input
            type="text"
            name="name"
            placeholder="Enter your full name"
            value={formData.name}
            onChange={handleChange}
          />
          {fieldErrors.name && (
            <small className="field-error">{fieldErrors.name}</small>
          )}
        </div>

        <div className={`register-field ${fieldErrors.email ? 'has-error' : ''}`}>
          <label>Email Address</label>
          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            value={formData.email}
            onChange={handleChange}
          />
          {fieldErrors.email && (
            <small className="field-error">{fieldErrors.email}</small>
          )}
        </div>

        <div className={`register-field ${fieldErrors.phone ? 'has-error' : ''}`}>
          <label>Phone Number</label>
          <input
            type="tel"
            name="phone"
            placeholder="Enter 10-digit phone number"
            value={formData.phone}
            onChange={handleChange}
            maxLength="10"
          />
          {fieldErrors.phone && (
            <small className="field-error">{fieldErrors.phone}</small>
          )}
        </div>

        <div className={`register-field ${fieldErrors.password ? 'has-error' : ''}`}>
          <label>Password</label>
          <div className="field-control">
            <PasswordInput
              name="password"
              placeholder="Create password"
              value={formData.password}
              onChange={handleChange}
              autoComplete="new-password"
            />
          </div>
          {fieldErrors.password && (
            <small className="field-error">{fieldErrors.password}</small>
          )}
        </div>

        <div className={`register-field ${fieldErrors.confirmPassword ? 'has-error' : ''}`}>
          <label>Confirm Password</label>
          <div className="field-control">
            <PasswordInput
              name="confirmPassword"
              placeholder="Confirm password"
              value={formData.confirmPassword}
              onChange={handleChange}
              autoComplete="new-password"
            />
          </div>
          {fieldErrors.confirmPassword && (
            <small className="field-error">{fieldErrors.confirmPassword}</small>
          )}
        </div>

        {success && <p className="register-success">{success}</p>}

        <button type="submit">Create Account</button>

        <p className="register-login-link">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </form>
    </div>
  );
}

export default Register;
