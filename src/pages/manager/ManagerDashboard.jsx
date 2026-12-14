
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authFetch, logout } from '../../authFetch';
import './ManagerDashboard.css';

function ManagerDashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('powercareUser'));
  const estate = user?.estates?.[0];
  const estateId = estate?.id;

  const [totals, setTotals] = useState(null);
  const [dangerReport, setDangerReport] = useState(null);
  const [finishedJobs, setFinishedJobs] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        if (!estateId) {
          throw new Error('Your account is not linked to an estate yet.');
        }

        const load = async (path) => {
          const response = await authFetch(path);
          const result = await response.json();

          if (!response.ok) {
            throw new Error(
              result?.error?.message || 'Unable to load dashboard.'
            );
          }

          return result.data;
        };

        const [summary, dangerous, jobs] = await Promise.all([
          load(`/analytics/summary?estateId=${estateId}`),
          load(`/reports?estateId=${estateId}&dangerous=true&status=REPORTED&pageSize=1`),
          load(`/assignments?estateId=${estateId}&state=AWAITING_CONFIRMATION`),
        ]);

        setTotals(summary.totals);
        setDangerReport(dangerous[0]);
        setFinishedJobs(jobs);
      } catch (err) {
        setError(err.message);
      }
    };

    fetchDashboard();
  }, [estateId]);

  const handleLogout = async () => {
    await logout();
    navigate('/home');
  };

  return (
    <div className="manager-dashboard">
      <header className="manager-header">
        <div>
          <h1>Manager Dashboard</h1>
          <p>{estate?.name}</p>
        </div>

        <button onClick={handleLogout}>
          Logout
        </button>
      </header>

      {error && <p className="error-message">{error}</p>}

      {dangerReport && (
        <section className="manager-danger">
          <h2>Possible danger</h2>
          <p>
            {dangerReport.description} — {dangerReport.location.buildingName}
            {dangerReport.location.unitLabel &&
              `, Flat ${dangerReport.location.unitLabel}`}
          </p>

          <button onClick={() => navigate(`/manager/reports/${dangerReport.id}`)}>
            Review now
          </button>
        </section>
      )}

      <section className="manager-overview">
        <h2>Overview</h2>

        <div className="manager-stats">
          <div className="manager-stat-card">
            <h3>Open Reports</h3>
            <p>{totals?.openReports ?? '--'}</p>
          </div>

          <div className="manager-stat-card">
            <h3>Active Incidents</h3>
            <p>{totals?.openIncidents ?? '--'}</p>
          </div>

          <div className="manager-stat-card">
            <h3>Jobs in Progress</h3>
            <p>{totals?.jobsInProgress ?? '--'}</p>
          </div>

          <div className="manager-stat-card">
            <h3>Repeat Faults</h3>
            <p>{totals?.openRecurrenceAlerts ?? '--'}</p>
          </div>
        </div>
      </section>

      {finishedJobs.length > 0 && (
        <section className="manager-actions">
          <h2>Waiting for Your Confirmation</h2>

          {finishedJobs.map((job) => (
            <button
              key={job.id}
              onClick={() =>
                navigate(
                  job.target.kind === 'INCIDENT'
                    ? `/manager/incidents/${job.target.id}`
                    : `/manager/reports/${job.target.id}`
                )
              }
            >
              {job.target.reference} — {job.target.title}
            </button>
          ))}
        </section>
      )}

      <section className="manager-actions">
        <h2>Manage Operations</h2>

        <button onClick={() => navigate('/manager/incidents')}>
          View Incidents
        </button>

        <button onClick={() => navigate('/manager/reports')}>
          View Reports
        </button>

        <button onClick={() => navigate('/manager/alerts')}>
          Repeat Faults
        </button>

        <button onClick={() => navigate('/manager/qr-codes')}>
          QR Codes
        </button>
      </section>
    </div>
  );
}

export default ManagerDashboard;
