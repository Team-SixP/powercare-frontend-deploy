
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import logo from '../../assets/powercare-logo.svg';
import PasswordInput from '../../components/common/PasswordInput';
import './Login.css';

function Login() {
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch(
        'https://powercare-api.onrender.com/api/v1/auth/login',
        {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            identifier: identifier.trim(),
            password,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result?.error?.message || 'Login failed. Please check your details.'
        );
      }

      const { accessToken, user } = result.data;

      if (!accessToken || !user) {
        throw new Error('Invalid login response from server.');
      }

      localStorage.setItem('powercareToken', accessToken);
      localStorage.setItem('powercareUser', JSON.stringify(user));

      switch (user.role) {
        case 'MANAGER':
          navigate('/manager/dashboard');
          break;

        case 'TECHNICIAN':
          navigate('/technician/dashboard');
          break;

        case 'ADMIN':
          navigate('/admin/dashboard');
          break;

        case 'RESIDENT':
          navigate('/');
          break;

        default:
          setError('Your account has an unrecognized role.');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-screen">
      <div className="login-container">

        <div className="login-logo">
          <img src={logo} alt="PowerCare NG logo" />
          <span>Powercare NG</span>
        </div>

        <div className="login-heading">
          <h1>Staff Login</h1>
          <p>Sign in to your PowerCare NG account.</p>
        </div>

        <form className="login-form" onSubmit={handleLogin}>
          <label htmlFor="identifier">Email or phone number</label>
          <input
            id="identifier"
            type="text"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="Enter your email or phone number"
            required
          />

          <label htmlFor="password">Password</label>
          <PasswordInput
            id="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            required
          />

          <Link to="/forgot-password" className="forgot-password">
            Forgot Password?
          </Link>

          {error && <p className="error-message">{error}</p>}

          <button
            type="submit"
            className="login-button"
            disabled={loading}
          >
            {loading ? 'Signing in...' : 'Login'}
          </button>
        </form>

        <Link to="/activate" className="login-activate">
          First time here? Activate your account
        </Link>

        <button
          type="button"
          className="login-back"
          onClick={() => navigate('/')}
        >
          ← Back to Home
        </button>

      </div>
    </div>
  );
}

export default Login;
