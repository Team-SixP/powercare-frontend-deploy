
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BriefcaseBusiness,
  Activity,
  Clock,
  CheckCircle,
  ArrowRight,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import './TechnicianDashboard.css';

const API = 'https://powercare-api.onrender.com/api/v1';

function TechnicianDashboard() {
  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchJobs = async () => {
    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('powercareToken');

      if (!token) {
        navigate('/login?role=technician');
        return;
      }

      const response = await fetch(
        `${API}/assignments/mine?page=1&pageSize=100`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: 'application/json',
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error?.message || 'Unable to load dashboard.'
        );
      }

      setJobs(result.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const assignedJobs = jobs.filter(
    (job) => job.state === 'ASSIGNED'
  ).length;

  const inProgressJobs = jobs.filter(
    (job) => job.state === 'IN_PROGRESS'
  ).length;

  const awaitingJobs = jobs.filter(
    (job) => job.state === 'AWAITING_CONFIRMATION'
  ).length;

  const completedJobs = jobs.filter(
    (job) => job.state === 'CONFIRMED'
  ).length;

  const stats = [
    {
      title: 'Assigned Jobs',
      value: assignedJobs,
      icon: BriefcaseBusiness,
      color: 'green',
    },
    {
      title: 'In Progress',
      value: inProgressJobs,
      icon: Activity,
      color: 'blue',
    },
    {
      title: 'Awaiting Confirmation',
      value: awaitingJobs,
      icon: Clock,
      color: 'purple',
    },
    {
      title: 'Confirmed Jobs',
      value: completedJobs,
      icon: CheckCircle,
      color: 'orange',
    },
  ];

  return (
    <div className="technician-dashboard">
      <div className="technician-dashboard-header">
        <div>
          <span className="technician-dashboard-eyebrow">
            TECHNICIAN PORTAL
          </span>
          <h1>Dashboard</h1>
          <p>
            Welcome! Here's an overview of your maintenance jobs.
          </p>
        </div>

        <button
          className="technician-dashboard-refresh"
          onClick={fetchJobs}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="technician-dashboard-error">
          <AlertCircle size={19} />
          {error}
        </div>
      )}

      <div className="technician-dashboard-stats">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="technician-stat-card" key={stat.title}>
              <div className={`technician-stat-icon ${stat.color}`}>
                <Icon size={23} />
              </div>

              <div>
                <p>{stat.title}</p>
                <h2>{loading ? '—' : stat.value}</h2>
              </div>
            </div>
          );
        })}
      </div>

      <div className="technician-dashboard-section">
        <div className="technician-section-heading">
          <div>
            <h2>My Work</h2>
            <p>Manage your assigned maintenance jobs.</p>
          </div>
        </div>

        <div className="technician-work-card">
          <div className="technician-work-icon">
            <BriefcaseBusiness size={27} />
          </div>

          <div className="technician-work-content">
            <h3>My Assigned Jobs</h3>
            <p>
              View job details, follow manager instructions,
              start work and submit completed work for confirmation.
            </p>
          </div>

          <button
            onClick={() => navigate('/technician/jobs')}
            className="technician-work-button"
          >
            View Jobs
            <ArrowRight size={17} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default TechnicianDashboard;
