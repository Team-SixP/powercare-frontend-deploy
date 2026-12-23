
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import './Activate.css';
import PasswordInput from '../../components/common/PasswordInput';

const API = 'https://powercare-api.onrender.com/api/v1';

function Activate() {
  // The link in the email has the person's address, e.g. /activate?email=...
  const [searchParams] = useSearchParams();

  const [email, setEmail] = useState(searchParams.get('email') || '');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [done, setDone] = useState(false);

  const send = async (path, body) => {
    const response = await fetch(`${API}${path}`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    // 204 means it worked and there is nothing to read
    if (response.status === 204) return null;

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result?.error?.message || 'Something went wrong.');
    }

    return result.data;
  };

  const handleActivate = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');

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
      const { setupToken } = await send('/auth/verify-email', {
        email: email.trim(),
        code: code.trim(),
      });
      await send('/auth/set-password', { setupToken, password });
      setDone(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError('');
    setMessage('');

    if (!email.trim()) {
      setError('Enter your email address first.');
      return;
    }

    try {
      await send('/auth/resend-code', { email: email.trim() });
      setMessage('If your account is not active yet, a new code is on its way.');
    } catch (err) {
      setError(err.message);
    }
  };

  if (done) {
    return (
      <div className="activate-screen">
        <div className="activate-container">
          <h1>Account Activated</h1>
          <p>You can now log in with your new password.</p>
          <Link to="/login">Go to Login</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="activate-screen">
      <div className="activate-container">

        <h1>Activate Your Account</h1>
        <p>Enter your details to activate your PowerCare NG account.</p>

        <form onSubmit={handleActivate}>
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
          <PasswordInput
            id="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Create a password"
            required
          />

          <label htmlFor="confirmPassword">Confirm password</label>
          <PasswordInput
            id="confirmPassword"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm your password"
            required
          />

          {error && <p className="error-message">{error}</p>}
          {message && <p>{message}</p>}

          <button type="submit" disabled={loading}>
            {loading ? 'Activating...' : 'Activate Account'}
          </button>

          <button type="button" onClick={handleResend}>
            Send a New Code
          </button>
        </form>

        <Link to="/login">Back to Login</Link>

      </div>
    </div>
  );
}

export default Activate;
