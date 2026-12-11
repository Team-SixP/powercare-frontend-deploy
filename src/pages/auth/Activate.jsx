
import { useState } from 'react';
import { Link } from 'react-router-dom';
import './Activate.css';

function Activate() {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  return (
    <div className="activate-screen">
      <div className="activate-container">

        <h1>Activate Your Account</h1>
        <p>Enter your details to activate your PowerCare NG account.</p>

        <form>
          <label htmlFor="email">Email address</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email address"
            required
          />

          <label htmlFor="code">Verification code</label>
          <input
            id="code"
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Enter your 6-digit code"
            maxLength="6"
            required
          />

          <label htmlFor="password">Create password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Create a password"
            required
          />

          <label htmlFor="confirmPassword">Confirm password</label>
          <input
            id="confirmPassword"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm your password"
            required
          />

          <button type="submit">Activate Account</button>
        </form>

        <Link to="/login">Back to Login</Link>

      </div>
    </div>
  );
}

export default Activate;
