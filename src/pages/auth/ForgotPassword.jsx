
import { useState } from 'react';
import { Link } from 'react-router-dom';
import './ForgotPassword.css';

function ForgotPassword() {
  const [email, setEmail] = useState('');

  return (
    <div className="forgot-screen">
      <div className="forgot-container">

        <h1>Forgot Password?</h1>
        <p>Enter your registered email address. We'll send you a reset code.</p>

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

          <button type="submit">Send Reset Code</button>
        </form>

        <Link to="/login">Back to Login</Link>

      </div>
    </div>
  );
}

export default ForgotPassword;
