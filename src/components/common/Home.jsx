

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

          <div className="resident-instruction">
            <span className="qr-icon">📱</span>
            <div>
              <strong>Scan your QR code</strong>
              <p>
                Use your phone's camera to scan the QR code
                on your building or flat. It will take you
                directly to the fault reporting page.
              </p>
            </div>
          </div>
        </section>

        <button
          className="track-button"
          onClick={() => navigate('/track-report')}
        >
          Track Existing Report
        </button>

        <section className="staff-section">
          <h2>Staff Login</h2>

          <button
            className="staff-option"
            onClick={() => navigate('/login?role=manager')}
          >
            <span className="staff-icon">👤</span>
            <span>
              <strong>Manager</strong>
              <small>Manage incidents and technicians</small>
            </span>
          </button>

          <button
            className="staff-option"
            onClick={() => navigate('/login?role=technician')}
          >
            <span className="staff-icon">🔧</span>
            <span>
              <strong>Technician</strong>
              <small>View and resolve assigned incidents</small>
            </span>
          </button>

          <button
            className="staff-option"
            onClick={() => navigate('/login?role=admin')}
          >
            <span className="staff-icon">🛡️</span>
            <span>
              <strong>Admin</strong>
              <small>Manage staff and accounts</small>
            </span>
          </button>
        </section>

      </div>
    </div>
  );
}

export default Home;

