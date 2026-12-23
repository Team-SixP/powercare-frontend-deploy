
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BriefcaseBusiness,
  MapPin,
  Clock,
  RefreshCw,
  AlertCircle,
  ChevronRight,
} from 'lucide-react';
import { authFetch } from '../../authFetch';
import { showLabel } from '../../labels';
import './TechnicianJobs.css';

function TechnicianJobs() {
  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Bumped by the refresh button to load the jobs again
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const loadJobs = async () => {
      const token = localStorage.getItem('powercareToken');

      if (!token) {
        navigate('/login');
        return;
      }

      try {
        const response = await authFetch(
          '/assignments/mine?page=1&pageSize=20'
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.error?.message || 'Unable to load your jobs.'
          );
        }

        setJobs(result.data || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadJobs();
  }, [navigate, reloadKey]);

  const fetchJobs = () => {
    setLoading(true);
    setError('');
    setReloadKey((key) => key + 1);
  };

  const formatDate = (date) => {
    if (!date) return 'Not available';

    return new Date(date).toLocaleDateString('en-NG', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const getStatusClass = (state) => {
    return state?.toLowerCase().replaceAll('_', '-');
  };

  return (
    <div className="technician-jobs-page">
      <button
        type="button"
        className="back-button"
        onClick={() => navigate('/technician/dashboard')}
      >
        ← Back
      </button>

      <div className="technician-jobs-header">
        <div>
          <span className="technician-eyebrow">TECHNICIAN PORTAL</span>
          <h1>My Jobs</h1>
          <p>View and manage your assigned maintenance jobs.</p>
        </div>

        <button
          className="technician-refresh-btn"
          onClick={fetchJobs}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      <div className="technician-jobs-summary">
        <div className="technician-summary-icon">
          <BriefcaseBusiness size={24} />
        </div>

        <div>
          <span>Total jobs loaded</span>
          <h2>{jobs.length}</h2>
        </div>
      </div>

      {loading ? (
        <div className="technician-jobs-message">
          Loading your jobs...
        </div>
      ) : error ? (
        <div className="technician-jobs-error">
          <AlertCircle size={20} />
          <span>{error}</span>
          <button onClick={fetchJobs}>Try again</button>
        </div>
      ) : jobs.length === 0 ? (
        <div className="technician-empty-state">
          <BriefcaseBusiness size={40} />
          <h3>No assigned jobs yet</h3>
          <p>New jobs assigned to you will appear here.</p>
        </div>
      ) : (
        <div className="technician-jobs-list">
          {jobs.map((job) => {
            const location = job.target?.location;

            return (
              <div className="technician-job-card" key={job.id}>
                <div className="technician-job-top">
                  <span className="technician-job-reference">
                    {job.target?.reference || 'Job'}
                  </span>

                  <span
                    className={`technician-job-status ${getStatusClass(
                      job.state
                    )}`}
                  >
                    {showLabel(job.state)}
                  </span>
                </div>

                <h3>{job.target?.title || 'Maintenance job'}</h3>

                <div className="technician-job-location">
                  <MapPin size={17} />
                  <span>
                    {location?.estateName || 'Estate'}
                    {location?.buildingName &&
                      ` • ${location.buildingName}`}
                    {location?.unitLabel &&
                      ` • Flat ${location.unitLabel}`}
                  </span>
                </div>

                <div className="technician-job-date">
                  <Clock size={16} />
                  <span>
                    Assigned {formatDate(job.assignedAt)}
                  </span>
                </div>

                {job.note && (
                  <div className="technician-job-note">
                    <strong>Manager's instruction</strong>
                    <p>{job.note}</p>
                  </div>
                )}

                <button
                  className="technician-view-job-btn"
                  onClick={() =>
                    navigate(`/technician/jobs/${job.id}`)
                  }
                >
                  View job details
                  <ChevronRight size={18} />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default TechnicianJobs;
