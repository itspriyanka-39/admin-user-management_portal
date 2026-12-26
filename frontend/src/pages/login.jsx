
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAppContext } from '../hooks/useAppContext';
import PasswordInput from '../components/PasswordInput';
import FormField from '../components/FormField';

function Login() {
  const navigate = useNavigate();
  const { login } = useAppContext();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleLogin(e) {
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

    try {
      setIsSubmitting(true);

      const currentUser = await login(cleanEmail, password);

      if (currentUser.role === 'admin') {
        navigate('/', { replace: true });
      } else {
        navigate('/user-panel', { replace: true });
      }
    } catch (error) {
      setFormError(error.message || 'Invalid email or password.');
    } finally {
      setIsSubmitting(false);
    }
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

        <FormField
          label="Email Address"
          error={fieldErrors.email}
        >
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={handleEmailChange}
            className={fieldErrors.email ? 'input-error' : ''}
          />
        </FormField>

        <FormField
          label="Password"
          error={fieldErrors.password}
        >
          <div className="field-control">
            <PasswordInput
              placeholder="Enter your password"
              value={password}
              onChange={handlePasswordChange}
              autoComplete="current-password"
              inputClassName={fieldErrors.password ? 'input-error' : ''}
            />
          </div>
        </FormField>

        {formError && (
          <p className="login-error">{formError}</p>
        )}

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Logging in...' : 'Login'}
        </button>

        <p className="register-login-link">
          Don't have an account? <Link to="/register">Register</Link>
        </p>
      </form>
    </div>
  );
}

export default Login;
