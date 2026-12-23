import { useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import './ResetPassword.css';
import PasswordInput from '../../components/common/PasswordInput';

const API = 'https://powercare-api.onrender.com/api/v1';

function ResetPassword() {
  // Filled in from the forgot password page or the link in the email
  const { state } = useLocation();
  const [searchParams] = useSearchParams();

  const [identifier, setIdentifier] = useState(
    state?.identifier || searchParams.get('email') || ''
  );
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const send = async (path, body) => {
    const response = await fetch(`${API}${path}`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result?.error?.message || 'Something went wrong.');
    }

    return result.data;
  };

  const handleReset = async (event) => {
    event.preventDefault();
    setError('');

    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('The two passwords do not match.');
      return;
    }

    setLoading(true);

    try {
      const { resetToken } = await send('/auth/verify-reset-code', {
        identifier: identifier.trim(),
        code: code.trim(),
      });
      await send('/auth/reset-password', { resetToken, password });
      setDone(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div className="reset-screen">
        <div className="reset-container">
          <h1>Password Changed</h1>
          <p>You can now log in with your new password.</p>
          <Link to="/login">Go to Login</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="reset-screen">
      <div className="reset-container">
        <h1>Reset Password</h1>
        <p>Enter the reset code sent to your email and create a new password.</p>

        <form onSubmit={handleReset}>
          <label htmlFor="identifier">Email or phone number</label>
          <input
            id="identifier"
            type="text"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="Enter your email or phone number"
            required
          />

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
          <PasswordInput
            id="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter new password"
            required
          />

          <label htmlFor="confirmPassword">Confirm New Password</label>
          <PasswordInput
            id="confirmPassword"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm new password"
            required
          />

          {error && <p className="error-message">{error}</p>}

          <button type="submit" disabled={loading}>
            {loading ? 'Saving...' : 'Reset Password'}
          </button>
        </form>

        <Link to="/login">Back to Login</Link>
      </div>
    </div>
  );
}

export default ResetPassword;