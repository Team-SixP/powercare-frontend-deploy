
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, ChevronRight } from 'lucide-react';
import { authFetch, logout } from '../../authFetch';
import ReportsTrend from './ReportsTrend';
import './ManagerDashboard.css';

// "Good morning", "Good afternoon" or "Good evening" by the local time
const greeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
};

// 42.1 hours -> "42 hrs", 60 hours -> "2.5 days"
const formatFixTime = (hours) => {
  if (hours === null || hours === undefined) return '--';
  if (hours < 1) return `${Math.round(hours * 60)} mins`;
  if (hours < 48) return `${Math.round(hours)} hrs`;
  return `${(hours / 24).toFixed(1)} days`;
};

function ManagerDashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('powercareUser'));
  const estate = user?.estates?.[0];
  const estateId = estate?.id;

  const firstName = user?.fullName?.split(' ')[0];

  const [summary, setSummary] = useState(null);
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

        const [summaryData, dangerous, jobs] = await Promise.all([
          load(`/analytics/summary?estateId=${estateId}`),
          load(`/reports?estateId=${estateId}&dangerous=true&status=REPORTED&pageSize=1`),
          load(`/assignments?estateId=${estateId}&state=AWAITING_CONFIRMATION`),
        ]);

        setSummary(summaryData);
        setDangerReport(dangerous[0]);
        setFinishedJobs(jobs);
      } catch (err) {
        setError(err.message);
      }
    };

    fetchDashboard();
  }, [estateId]);

  const totals = summary?.totals;

  // Each card opens the list behind its number
  const stats = [
    { label: 'Open Reports', value: totals?.openReports, to: '/manager/reports' },
    { label: 'Active Incidents', value: totals?.openIncidents, to: '/manager/incidents' },
    { label: 'Jobs in Progress', value: totals?.jobsInProgress, to: '/manager/reports' },
    { label: 'Repeat Faults', value: totals?.openRecurrenceAlerts, to: '/manager/alerts' },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/home');
  };

  return (
    <div className="manager-dashboard">
      <header className="manager-header">
        <div>
          <h1>
            {greeting()}
            {firstName ? `, ${firstName}` : ''}
          </h1>
          <p>
            {estate?.name && (
              <>
                <button
                  type="button"
                  className="estate-link"
                  onClick={() => navigate('/manager/estate')}
                  aria-label={`${estate.name}: open the estate map`}
                >
                  {estate.name}
                  <ChevronRight size={15} aria-hidden="true" />
                </button>
                {' · '}
              </>
            )}
            Manager dashboard
          </p>
        </div>

        <button onClick={handleLogout}>
          Logout
        </button>
      </header>

      {error && <p className="error-message">{error}</p>}

      {dangerReport && (
        <section className="manager-danger" role="alert">
          <h2>
            <AlertTriangle size={20} aria-hidden="true" />
            Possible danger
          </h2>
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
          {stats.map((stat) => (
            <button
              key={stat.label}
              type="button"
              className="manager-stat-card"
              onClick={() => navigate(stat.to)}
            >
              <h3>{stat.label}</h3>
              <p>{stat.value ?? '--'}</p>
              <ChevronRight className="stat-arrow" size={18} aria-hidden="true" />
            </button>
          ))}

          <div className="manager-stat-card stat-fix-time">
            <h3>Average Fix Time</h3>
            <p>{formatFixTime(summary?.averageResolutionHours)}</p>
            <small>From report to fixed, last 30 days</small>
          </div>
        </div>
      </section>

      <ReportsTrend days={summary?.reportsPerDay} />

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

        <button onClick={() => navigate('/manager/qr-codes')}>
          QR Codes
        </button>
      </section>
    </div>
  );
}

export default ManagerDashboard;
