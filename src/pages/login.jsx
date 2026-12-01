
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import PasswordInput from '../components/PasswordInput';

function Login() {
  const navigate = useNavigate();
  const { users, login } = useAppContext();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  function handleLogin(e) {
    e.preventDefault();

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !password) {
      setError('Please enter email and password.');
      return;
    }

    // Admin Login
    if (
      cleanEmail === 'admin@gmail.com' &&
      password === 'Admin@123'
    ) {
      login('admin');

      setError('');
      navigate('/', { replace: true });
      return;
    }

    // Find the actual registered user
    const currentUser = users.find(
      user =>
        user.email?.trim().toLowerCase() === cleanEmail &&
        user.password === password
    );

    if (!currentUser) {
      setError('Invalid email or password.');
      return;
    }

    // Check account status
    if (currentUser.status !== 'Active') {
      setError('Your account is inactive. Please contact Admin.');
      return;
    }

    // Save actual logged-in user's ID
    login('user', currentUser.id);

    setError('');
    navigate('/user-panel', { replace: true });
  }

  return (
    <div className="login-page">
      <form className="login-card" onSubmit={handleLogin}>
        <h1>Welcome Back!</h1>
        <p>Please login to continue.</p>

        <label>Email Address</label>
        <input
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
        />

        <label>Password</label>
        <PasswordInput
          placeholder="Enter your password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
          autoComplete="current-password"
        />

        {error && <p className="login-error">{error}</p>}

        <button type="submit">Login</button>

        <p className="register-login-link">
          Don't have an account? <Link to="/register">Register</Link>
        </p>
      </form>
    </div>
  );
}

export default Login;
