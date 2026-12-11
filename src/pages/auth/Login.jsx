
import { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import logo from '../../assets/powercare-logo.svg';
import './Login.css';

function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const role = searchParams.get('role') || 'staff';

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  const roleName = role.charAt(0).toUpperCase() + role.slice(1);

  return (
    <div className="login-screen">
      <div className="login-container">

        <div className="login-logo">
          <img src={logo} alt="PowerCare NG logo" />
          <span>Powercare NG</span>
        </div>

        <div className="login-heading">
          <h1>{roleName} Login</h1>
          <p>Sign in to your PowerCare NG account.</p>
        </div>

        <form className="login-form">
          <label htmlFor="identifier">Email or phone number</label>
          <input
            id="identifier"
            type="text"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="Enter your email or phone number"
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
          />

          <Link to="/forgot-password" className="forgot-password">
            Forgot Password?
          </Link>

          <button type="submit" className="login-button">
            Login
          </button>
        </form>

        <button
          type="button"
          className="login-back"
          onClick={() => navigate('/home')}
        >
          ← Back to Home
        </button>

      </div>
    </div>
  );
}

export default Login;
