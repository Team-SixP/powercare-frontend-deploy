
import { useState } from 'react';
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

import './TechnicianJobDetails.css';

function TechnicianJobDetails() {
  const navigate = useNavigate();
  const { assignmentId } = useParams();

  const [status, setStatus] = useState('ASSIGNED');
  const [workDone, setWorkDone] = useState('');
  const [error, setError] = useState('');

  // Temporary sample job data for frontend development
  const job = {
    reference: 'INC-000001',
    title: 'No power — Block A, Flat 4B',
    category: 'No power',
    estate: 'Sunrise Estate',
    building: 'Block A',
    unit: 'Flat 4B',
    assignedBy: 'Manager',
    assignedDate: '14 December 2026',
    note: 'Please investigate the power outage in Flat 4B and resolve the issue.',
    description: 'Resident reported that there has been no electricity for three days.',
  };

  const handleStartJob = () => {
    setStatus('IN_PROGRESS');
    setError('');
  };

  const handleCompleteJob = (event) => {
    event.preventDefault();

    if (workDone.trim().length < 5) {
      setError('Please provide at least 5 characters describing the work completed.');
      return;
    }

    setError('');
    setStatus('AWAITING_CONFIRMATION');
  };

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
              {job.reference}
            </span>

            <h1>{job.title}</h1>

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
                  <strong>{job.reference}</strong>
                </div>

                <div>
                  <small>Fault Category</small>
                  <strong>{job.category}</strong>
                </div>

                <div>
                  <small>Current Status</small>
                  <strong>{getStatusLabel()}</strong>
                </div>

                <div>
                  <small>Assignment ID</small>
                  <strong>{assignmentId || 'Sample assignment'}</strong>
                </div>
              </div>

              <div className="tjd-description">
                <h3>Reported Problem</h3>
                <p>{job.description}</p>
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
                  <strong>{job.estate}</strong>
                </div>

                <div>
                  <small>Building</small>
                  <strong>{job.building}</strong>
                </div>

                <div>
                  <small>Unit</small>
                  <strong>{job.unit}</strong>
                </div>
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
                  <strong>{job.assignedBy}</strong>
                </div>

                <div>
                  <small>Assigned Date</small>
                  <strong>{job.assignedDate}</strong>
                </div>
              </div>

              <div className="tjd-manager-note">
                <h3>Manager's Instructions</h3>
                <p>{job.note}</p>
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

                <button
                  type="button"
                  className="tjd-primary-btn"
                  onClick={handleStartJob}
                >
                  <Play size={18} />
                  Start Job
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
                  >
                    <CheckCircle size={18} />
                    Mark as Fixed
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
                  <p>{workDone}</p>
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
                {job.assignedDate}
              </p>
            </section>

          </aside>

        </div>

      </div>
    </div>
  );
}

export default TechnicianJobDetails;
