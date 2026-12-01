
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import PasswordInput from '../components/PasswordInput';

function Login() {
  const navigate = useNavigate();
  const { users, login } = useAppContext();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');

  function handleLogin(e) {
    e.preventDefault();

    setFormError('');

    const cleanEmail = email.trim().toLowerCase();
    const errors = {};

    if (!cleanEmail) {
      errors.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      errors.email = 'Please enter a valid email address.';
    }

    if (!password) {
      errors.password = 'Password is required.';
    }

    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) return;

    // Admin Login
    if (
      cleanEmail === 'admin@gmail.com' &&
      password === 'Admin@123'
    ) {
      login('admin');
      navigate('/', { replace: true });
      return;
    }

    // Find registered user
    const currentUser = users.find(
      user =>
        user.email?.trim().toLowerCase() === cleanEmail &&
        user.password === password
    );

    if (!currentUser) {
      setFormError('Invalid email or password.');
      return;
    }

    // Check account status
    if (currentUser.status !== 'Active') {
      setFormError(
        'Your account is inactive. Please contact Admin.'
      );
      return;
    }

    login('user', currentUser.id);
    navigate('/user-panel', { replace: true });
  }

  function handleEmailChange(e) {
    setEmail(e.target.value);

    setFieldErrors(prev => ({
      ...prev,
      email: ''
    }));

    setFormError('');
  }

  function handlePasswordChange(e) {
    setPassword(e.target.value);

    setFieldErrors(prev => ({
      ...prev,
      password: ''
    }));

    setFormError('');
  }

  return (
    <div className="login-page">
      <form
        className="login-card"
        onSubmit={handleLogin}
        noValidate
      >
        <h1>Welcome Back!</h1>
        <p>Please login to continue.</p>

        <div className={`register-field ${fieldErrors.email ? 'has-error' : ''}`}>
          <label>Email Address</label>

          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={handleEmailChange}
          />

          {fieldErrors.email && (
            <small className="field-error">
              {fieldErrors.email}
            </small>
          )}
        </div>

        <div className={`register-field ${fieldErrors.password ? 'has-error' : ''}`}>
          <label>Password</label>

          <div className="field-control">
            <PasswordInput
              placeholder="Enter your password"
              value={password}
              onChange={handlePasswordChange}
              autoComplete="current-password"
            />
          </div>

          {fieldErrors.password && (
            <small className="field-error">
              {fieldErrors.password}
            </small>
          )}
        </div>

        {formError && (
          <p className="login-error">{formError}</p>
        )}

        <button type="submit">Login</button>

        <p className="register-login-link">
          Don't have an account? <Link to="/register">Register</Link>
        </p>
      </form>
    </div>
  );
}

export default Login;
