
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './ForgotPassword.css';

const API = 'https://powercare-api.onrender.com/api/v1';

function ForgotPassword() {
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch(`${API}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: identifier.trim() }),
      });

      if (response.status === 400) {
        throw new Error('Enter a valid email address or phone number.');
      }

      if (!response.ok) {
        const result = await response.json();
        throw new Error(result?.error?.message || 'Unable to send the code.');
      }

      navigate('/reset-password', { state: { identifier: identifier.trim() } });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="forgot-screen">
      <div className="forgot-container">

        <h1>Forgot Password?</h1>
        <p>Enter your email or phone number. We'll send a reset code to your email.</p>

        <form onSubmit={handleSubmit}>
          <label htmlFor="identifier">Email or phone number</label>
          <input
            id="identifier"
            type="text"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="Enter your email or phone number"
            required
          />

          {error && <p className="error-message">{error}</p>}

          <button type="submit" disabled={loading}>
            {loading ? 'Sending...' : 'Send Reset Code'}
          </button>
        </form>

        <Link to="/login">Back to Login</Link>

      </div>
    </div>
  );
}

export default ForgotPassword;
