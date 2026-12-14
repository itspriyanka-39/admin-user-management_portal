
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAppContext } from '../hooks/useAppContext';
import FormField from '../components/FormField';
import PasswordInput from '../components/PasswordInput';

function Register() {
  const navigate = useNavigate();
  const { users, setUsers, notify } = useAppContext();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  });

  const [fieldErrors, setFieldErrors] = useState({});

  function handleChange(e) {
    const { name } = e.target;
    let { value } = e.target;

    if (name === 'phone') {
      value = value.replace(/\D/g, '').slice(0, 10);
    }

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

    setFormData({
      name: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: ''
    });

    notify('Registration successful! Please login.');

    setTimeout(() => navigate('/login'), 1200);
  }

  return (
    <div className="login-page">

      <form
        className="login-card register-card"
        onSubmit={handleRegister}
        noValidate
      >

        <h1>Create Account</h1>
        <p>Register to access your user panel.</p>

        <FormField label="Full Name" error={fieldErrors.name}>
          <input
            type="text"
            name="name"
            placeholder="Enter your full name"
            value={formData.name}
            onChange={handleChange}
            className={fieldErrors.name ? 'input-error' : ''}
            aria-invalid={Boolean(fieldErrors.name)}
          />
        </FormField>

        <FormField label="Email Address" error={fieldErrors.email}>
          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            value={formData.email}
            onChange={handleChange}
            className={fieldErrors.email ? 'input-error' : ''}
            aria-invalid={Boolean(fieldErrors.email)}
          />
        </FormField>

        <FormField label="Phone Number" error={fieldErrors.phone}>
          <input
            type="tel"
            inputMode="numeric"
            pattern="[0-9]{10}"
            name="phone"
            placeholder="Enter 10-digit phone number"
            value={formData.phone}
            onChange={handleChange}
            maxLength={10}
            className={fieldErrors.phone ? 'input-error' : ''}
            aria-invalid={Boolean(fieldErrors.phone)}
          />
        </FormField>

        <FormField label="Password" error={fieldErrors.password}>
          <div className="field-control">
            <PasswordInput
              name="password"
              placeholder="Create password"
              value={formData.password}
              onChange={handleChange}
              autoComplete="new-password"
              inputClassName={fieldErrors.password ? 'input-error' : ''}
              aria-invalid={Boolean(fieldErrors.password)}
            />
          </div>
        </FormField>

        <FormField
          label="Confirm Password"
          error={fieldErrors.confirmPassword}
        >
          <div className="field-control">
            <PasswordInput
              name="confirmPassword"
              placeholder="Confirm password"
              value={formData.confirmPassword}
              onChange={handleChange}
              autoComplete="new-password"
              inputClassName={
                fieldErrors.confirmPassword ? 'input-error' : ''
              }
              aria-invalid={Boolean(fieldErrors.confirmPassword)}
            />
          </div>
        </FormField>

        <button type="submit">Create Account</button>

        <p className="register-login-link">
          Already have an account? <Link to="/login">Login</Link>
        </p>

      </form>

    </div>
  );
}

export default Register;

