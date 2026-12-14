

import { useNavigate } from 'react-router-dom';
import logo from '../../assets/powercare-logo.svg';
import './Home.css';

function Home() {
  const navigate = useNavigate();

  return (
    <div className="home-screen">
      <div className="home-container">

        <div className="home-logo">
          <img src={logo} alt="PowerCare NG logo" />
          <span>Powercare NG</span>
        </div>

        <div className="home-welcome">
          <h1>How can we help you today?</h1>
          <p>Choose an option below to get started.</p>
        </div>

        <section className="resident-section">
          <h2>I'm a resident</h2>
          <p>Need to report an electrical fault?</p>

          <button
            className="resident-button"
            onClick={() => navigate('/scan')}
          >
            Scan QR Code
          </button>

          <p className="resident-hint">
            The QR code is on your building or flat.
            You can also scan it with your phone's camera.
          </p>
        </section>

        <button
          className="track-button"
          onClick={() => navigate('/track-report')}
        >
          Track Existing Report
        </button>

        <section className="staff-section">
          <h2>I'm a staff member</h2>

          <button
            className="staff-option"
            onClick={() => navigate('/login')}
          >
            <span className="staff-icon">👤</span>
            <span>
              <strong>Staff Login</strong>
              <small>For managers, technicians and admins</small>
            </span>
          </button>
        </section>

      </div>
    </div>
  );
}

export default Home;

