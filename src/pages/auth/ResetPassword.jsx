import { useState } from 'react';
import { Link } from 'react-router-dom';
import './ResetPassword.css';

function ResetPassword() {
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  return (
    <div className="reset-screen">
      <div className="reset-container">
        <h1>Reset Password</h1>
        <p>Enter the reset code sent to your email and create a new password.</p>

        <form>
          <label htmlFor="code">Reset Code</label>
          <input
            id="code"
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Enter your reset code"
            required
          />

          <label htmlFor="password">New Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter new password"
            required
          />

          <label htmlFor="confirmPassword">Confirm New Password</label>
          <input
            id="confirmPassword"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm new password"
            required
          />

          <button type="submit">Reset Password</button>
        </form>

        <Link to="/login">Back to Login</Link>
      </div>
    </div>
  );
}

export default ResetPassword;