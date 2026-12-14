
import { useNavigate } from 'react-router-dom';
import './ManagerDashboard.css';

function ManagerDashboard() {
  const navigate = useNavigate();

  return (
    <div className="manager-dashboard">
      <header className="manager-header">
        <div>
          <h1>Manager Dashboard</h1>
          <p>Welcome back! Here's your estate overview.</p>
        </div>

        <button onClick={() => navigate('/')}>
          Logout
        </button>
      </header>

      <section className="manager-overview">
        <h2>Overview</h2>

        <div className="manager-stats">
          <div className="manager-stat-card">
            <h3>Total Reports</h3>
            <p>--</p>
          </div>

          <div className="manager-stat-card">
            <h3>Open Incidents</h3>
            <p>--</p>
          </div>

          <div className="manager-stat-card">
            <h3>Assigned Incidents</h3>
            <p>--</p>
          </div>

          <div className="manager-stat-card">
            <h3>Resolved Incidents</h3>
            <p>--</p>
          </div>
        </div>
      </section>

      <section className="manager-actions">
        <h2>Manage Operations</h2>

        <button onClick={() => navigate('/manager/incidents')}>
          View Incidents
        </button>

        <button onClick={() => navigate('/manager/reports')}>
          View Reports
        </button>

        <button onClick={() => navigate('/manager/technicians')}>
          Manage Technicians
        </button>

        <button onClick={() => navigate('/manager/alerts')}>
          View Alerts
        </button>
      </section>
    </div>
  );
}

export default ManagerDashboard;
