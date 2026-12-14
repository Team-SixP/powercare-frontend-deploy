
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  CalendarDays,
  User,
  Play,
  CheckCircle,
  Clock,
  ClipboardList,
  Wrench,
} from 'lucide-react';

import { authFetch } from '../../authFetch';
import { showLabel } from '../../labels';
import './TechnicianJobDetails.css';

function TechnicianJobDetails() {
  const navigate = useNavigate();
  const { assignmentId } = useParams();

  const [job, setJob] = useState(null);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [workDone, setWorkDone] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const response = await authFetch(`/assignments/${assignmentId}`);
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error?.message || 'Unable to load this job.');
        }

        // The resident's description is on the incident or report
        const { kind, id } = result.data.target;
        const detailsResponse = await authFetch(
          kind === 'INCIDENT' ? `/incidents/${id}` : `/reports/${id}`
        );
        const details = await detailsResponse.json();

        if (!detailsResponse.ok) {
          throw new Error(details.error?.message || 'Unable to load this job.');
        }

        setReports(
          kind === 'INCIDENT' ? details.data.reports : [details.data]
        );
        setJob(result.data);
      } catch (err) {
        setLoadError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchJob();
  }, [assignmentId]);

  const updateJob = async (action, body) => {
    setSaving(true);
    setError('');

    try {
      const response = await authFetch(
        `/assignments/${assignmentId}/${action}`,
        {
          method: 'POST',
          body: JSON.stringify(body),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error?.message || 'Unable to update this job.');
      }

      setJob(result.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleStartJob = () => updateJob('start', {});

  const handleCompleteJob = (event) => {
    event.preventDefault();

    if (workDone.trim().length < 5) {
      setError('Please provide at least 5 characters describing the work completed.');
      return;
    }

    updateJob('complete', { workDone: workDone.trim() });
  };

  if (loading) {
    return <div className="technician-job-details">Loading job details...</div>;
  }

  if (loadError) {
    return (
      <div className="technician-job-details">
        <p className="tjd-error">{loadError}</p>
      </div>
    );
  }

  const status = job.state;
  const location = job.target.location;
  const assignedDate = new Date(job.assignedAt).toLocaleDateString('en-NG', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const categories = [...new Set(reports.map((report) => showLabel(report.category)))]
    .join(', ');

  const getStatusLabel = () => {
    switch (status) {
      case 'ASSIGNED':
        return 'Assigned';
      case 'IN_PROGRESS':
        return 'In Progress';
      case 'AWAITING_CONFIRMATION':
        return 'Awaiting Confirmation';
      case 'CONFIRMED':
        return 'Confirmed';
      default:
        return status;
    }
  };

  return (
    <div className="technician-job-details">
      <div className="tjd-container">

        <button
          type="button"
          className="tjd-back-button"
          onClick={() => navigate('/technician/jobs')}
        >
          <ArrowLeft size={18} />
          Back to My Jobs
        </button>

        <header className="tjd-header">
          <div className="tjd-title-section">
            <span className="tjd-reference">
              {job.target.reference}
            </span>

            <h1>{job.target.title}</h1>

            <span className={`tjd-status ${status.toLowerCase()}`}>
              {getStatusLabel()}
            </span>
          </div>
        </header>

        <div className="tjd-layout">

          <main className="tjd-main">

            <section className="tjd-card">
              <h2>
                <ClipboardList size={20} />
                Incident Details
              </h2>

              <div className="tjd-info-grid">
                <div>
                  <small>Incident Reference</small>
                  <strong>{job.target.reference}</strong>
                </div>

                <div>
                  <small>Fault Category</small>
                  <strong>{categories || 'N/A'}</strong>
                </div>

                <div>
                  <small>Current Status</small>
                  <strong>{getStatusLabel()}</strong>
                </div>

                <div>
                  <small>Total Reports</small>
                  <strong>{reports.length}</strong>
                </div>
              </div>

              <div className="tjd-description">
                <h3>Reported Problem</h3>
                {reports.map((report) => (
                  <p key={report.id}>
                    {report.location?.unitLabel && (
                      <strong>Flat {report.location.unitLabel}: </strong>
                    )}
                    {report.description}
                  </p>
                ))}
              </div>
            </section>

            <section className="tjd-card">
              <h2>
                <MapPin size={20} />
                Location Details
              </h2>

              <div className="tjd-location">
                <div>
                  <small>Estate</small>
                  <strong>{location.estateName}</strong>
                </div>

                <div>
                  <small>Building</small>
                  <strong>{location.buildingName || 'Several buildings'}</strong>
                </div>

                {location.unitLabel && (
                  <div>
                    <small>Unit</small>
                    <strong>Flat {location.unitLabel}</strong>
                  </div>
                )}
              </div>
            </section>

            <section className="tjd-card">
              <h2>
                <User size={20} />
                Assignment Information
              </h2>

              <div className="tjd-info-grid">
                <div>
                  <small>Assigned By</small>
                  <strong>{job.assignedBy?.fullName || 'Manager'}</strong>
                </div>

                <div>
                  <small>Assigned Date</small>
                  <strong>{assignedDate}</strong>
                </div>
              </div>

              <div className="tjd-manager-note">
                <h3>Manager's Instructions</h3>
                <p>{job.note || 'No instructions given.'}</p>
              </div>
            </section>

            {status === 'ASSIGNED' && (
              <section className="tjd-card tjd-action-card">
                <h2>
                  <Wrench size={20} />
                  Start This Job
                </h2>

                <p>
                  Begin investigating the reported electrical fault
                  when you arrive at the location.
                </p>

                {error && (
                  <p className="tjd-error">{error}</p>
                )}

                <button
                  type="button"
                  className="tjd-primary-btn"
                  onClick={handleStartJob}
                  disabled={saving}
                >
                  <Play size={18} />
                  {saving ? 'Starting...' : 'Start Job'}
                </button>
              </section>
            )}

            {status === 'IN_PROGRESS' && (
              <section className="tjd-card tjd-action-card">
                <h2>
                  <Wrench size={20} />
                  Complete Job
                </h2>

                <p>
                  Describe the inspection, repair, and work
                  carried out before submitting the job.
                </p>

                {job.sentBackReason && (
                  <p className="tjd-error">
                    <strong>Sent back by manager:</strong> {job.sentBackReason}
                  </p>
                )}

                <form onSubmit={handleCompleteJob}>
                  <label htmlFor="workDone">
                    Work Completed
                  </label>

                  <textarea
                    id="workDone"
                    value={workDone}
                    onChange={(event) => setWorkDone(event.target.value)}
                    placeholder="Describe the work you carried out..."
                    rows={5}
                    required
                  />

                  {error && (
                    <p className="tjd-error">{error}</p>
                  )}

                  <button
                    type="submit"
                    className="tjd-primary-btn"
                    disabled={saving}
                  >
                    <CheckCircle size={18} />
                    {saving ? 'Saving...' : 'Mark as Fixed'}
                  </button>
                </form>
              </section>
            )}

            {status === 'AWAITING_CONFIRMATION' && (
              <section className="tjd-card tjd-awaiting">
                <Clock size={28} />

                <h2>Work Submitted Successfully</h2>

                <p>
                  Your completed work has been submitted.
                  The manager will review and confirm the resolution.
                </p>

                <div className="tjd-work-summary">
                  <h3>Work Done</h3>
                  <p>{job.workDone}</p>
                </div>
              </section>
            )}

            {status === 'CONFIRMED' && (
              <section className="tjd-success">
                <CheckCircle size={20} />
                This job has been confirmed as resolved.
              </section>
            )}

          </main>

          <aside className="tjd-sidebar">

            <section className="tjd-card">
              <h2>Job Progress</h2>

              <div className="tjd-progress-item">
                <span className={status !== 'ASSIGNED' ? 'completed' : 'active'}>
                  1
                </span>
                <div>
                  <strong>Assigned</strong>
                  <small>Job allocated to you</small>
                </div>
              </div>

              <div className="tjd-progress-item">
                <span className={
                  status === 'IN_PROGRESS' ||
                  status === 'AWAITING_CONFIRMATION' ||
                  status === 'CONFIRMED'
                    ? 'completed'
                    : ''
                }>
                  2
                </span>
                <div>
                  <strong>In Progress</strong>
                  <small>Work underway</small>
                </div>
              </div>

              <div className="tjd-progress-item">
                <span className={
                  status === 'AWAITING_CONFIRMATION' ||
                  status === 'CONFIRMED'
                    ? 'completed'
                    : ''
                }>
                  3
                </span>
                <div>
                  <strong>Awaiting Confirmation</strong>
                  <small>Manager reviews completed work</small>
                </div>
              </div>

              <div className="tjd-progress-item">
                <span className={status === 'CONFIRMED' ? 'completed' : ''}>
                  4
                </span>
                <div>
                  <strong>Confirmed</strong>
                  <small>Incident resolved</small>
                </div>
              </div>
            </section>

            <section className="tjd-card tjd-help-card">
              <h3>Electrical Safety Reminder</h3>

              <p>
                Always follow electrical safety procedures when
                inspecting or repairing electrical faults.
              </p>
            </section>

            <section className="tjd-card">
              <h3>Job Information</h3>

              <p>
                <CalendarDays size={16} />
                {assignedDate}
              </p>
            </section>

          </aside>

        </div>

      </div>
    </div>
  );
}

export default TechnicianJobDetails;
