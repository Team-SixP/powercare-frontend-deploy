
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Clock,
  Wrench,
} from 'lucide-react';
import { authFetch } from '../../authFetch';
import { showLabel } from '../../labels';
import './IncidentDetails.css';

function ReportDetails() {
  const navigate = useNavigate();
  const { reportId } = useParams();

  const [report, setReport] = useState(null);
  const [technicians, setTechnicians] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [severity, setSeverity] = useState('');
  const [selectedTechnician, setSelectedTechnician] = useState('');
  const [assignmentNote, setAssignmentNote] = useState('');
  const [sendBackReason, setSendBackReason] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [saveError, setSaveError] = useState('');

  const activeAssignment = report?.assignments.find(
    (assignment) => assignment.isActive
  );

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const response = await authFetch(`/reports/${reportId}`);
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error?.message || 'Failed to load report.');
        }

        setReport(result.data);
        setSeverity(result.data.confirmedSeverity || '');

        const techniciansResponse = await authFetch(
          `/estates/${result.data.location.estateId}/technicians`
        );
        const techniciansResult = await techniciansResponse.json();

        if (techniciansResponse.ok) {
          setTechnicians(techniciansResult.data);
        } else {
          setSaveError('Failed to load technicians. Please refresh the page.');
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchReport();
  }, [reportId]);

  // Save a change, then reload the report
  const save = async (path, method, body, successMessage) => {
    setSaving(true);
    setMessage('');
    setSaveError('');

    try {
      const response = await authFetch(path, {
        method,
        body: JSON.stringify(body),
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error?.message || 'Unable to save.');
      }

      setMessage(successMessage);

      const reportResponse = await authFetch(`/reports/${reportId}`);

      if (!reportResponse.ok) {
        throw new Error('Saved. Please refresh the page to see the change.');
      }

      const reportResult = await reportResponse.json();
      setReport(reportResult.data);
    } catch (err) {
      setSaveError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleSeverity = (e) => {
    e.preventDefault();
    save(
      `/reports/${reportId}/severity`,
      'PATCH',
      { severity },
      'Severity confirmed.'
    );
  };

  const handleAssign = (e) => {
    e.preventDefault();
    save(
      '/assignments',
      'POST',
      {
        reportId,
        technicianId: selectedTechnician,
        ...(assignmentNote.trim() ? { note: assignmentNote.trim() } : {}),
      },
      'Report sent to the technician.'
    );
  };

  const handleConfirm = () => {
    save(
      `/assignments/${activeAssignment.id}/confirm`,
      'POST',
      {},
      'Fix confirmed. This report is now resolved.'
    );
  };

  const handleSendBack = () => {
    if (sendBackReason.trim().length < 5) {
      setSaveError('Please write a reason of at least 5 characters.');
      return;
    }

    save(
      `/assignments/${activeAssignment.id}/send-back`,
      'POST',
      { reason: sendBackReason.trim() },
      'Job sent back to the technician.'
    );
    setSendBackReason('');
  };

  if (loading) {
    return <div className="incident-loading">Loading report...</div>;
  }

  if (error) {
    return <div className="incident-error">{error}</div>;
  }

  return (
    <div className="incident-details-page">
      <button
        type="button"
        className="back-button"
        onClick={() => navigate(-1)}
      >
        ← Back
      </button>

      <div className="incident-page-header">
        <div>
          <span className="incident-reference">{report.reference}</span>
          <h1>{showLabel(report.category)}</h1>
          <p className="incident-subtitle">
            {report.location.buildingName}
            {report.location.unitLabel &&
              `, Flat ${report.location.unitLabel}`}
          </p>
        </div>

        <span className={`incident-status status-${report.status.toLowerCase()}`}>
          {showLabel(report.status)}
        </span>
      </div>

      {report.isPotentiallyDangerous && report.status !== 'RESOLVED' && (
        <div className="incident-danger-warning">
          <AlertTriangle size={21} />
          <div>
            <strong>Possible danger</strong>
            <p>This report may be dangerous. Please act on it quickly.</p>
          </div>
        </div>
      )}

      {message && (
        <div className="assignment-success">
          <CheckCircle2 size={19} />
          {message}
        </div>
      )}

      {saveError && <div className="assignment-error">{saveError}</div>}

      <section className="incident-section">
        <div className="section-heading">
          <ClipboardList size={20} />
          <h2>Resident's Report</h2>
        </div>

        <div className="assignment-info">
          <p>{report.description}</p>
          <p>
            <strong>Reported:</strong>{' '}
            {new Date(report.createdAt).toLocaleString()}
          </p>

          {report.reporterName && (
            <p><strong>Name:</strong> {report.reporterName}</p>
          )}

          {report.reporterPhone && (
            <p><strong>Phone:</strong> {report.reporterPhone}</p>
          )}
        </div>

        {report.photos.map((photo) => (
          <img
            key={photo.id}
            src={photo.url}
            alt="Fault sent by the resident"
            className="report-photo"
          />
        ))}
      </section>

      <section className="incident-section">
        <div className="section-heading">
          <AlertTriangle size={20} />
          <h2>Severity</h2>
        </div>

        {report.status === 'RESOLVED' ? (
          <p className="empty-message">
            Confirmed severity: {showLabel(report.confirmedSeverity) || 'Not set'}
          </p>
        ) : (
        <form className="assignment-form" onSubmit={handleSeverity}>
          <p className="empty-message">
            AI suggestion: {showLabel(report.suggestedSeverity) || 'Not available'}
          </p>

          <div className="form-field">
            <label htmlFor="severity">Your decision</label>
            <select
              id="severity"
              value={severity}
              onChange={(e) => setSeverity(e.target.value)}
              required
            >
              <option value="">Choose severity</option>
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="CRITICAL">Critical</option>
            </select>
          </div>

          <button type="submit" className="assign-button" disabled={saving}>
            Confirm Severity
          </button>
        </form>
        )}
      </section>

      <section className="incident-section">
        <div className="section-heading">
          <Wrench size={20} />
          <h2>Technician</h2>
        </div>

        {report.incident ? (
          <p className="empty-message">
            This report is part of an incident. Assign the technician there:{' '}
            <Link to={`/manager/incidents/${report.incident.id}`}>
              {report.incident.reference}
            </Link>
          </p>
        ) : activeAssignment ? (
          <div className="current-assignment">
            <p><strong>{activeAssignment.technician.fullName}</strong></p>
            <p>{showLabel(activeAssignment.state)}</p>

            {activeAssignment.workDone && (
              <p><strong>Work done:</strong> {activeAssignment.workDone}</p>
            )}

            {activeAssignment.state === 'AWAITING_CONFIRMATION' && (
              <div className="review-job">
                <button
                  type="button"
                  className="assign-button"
                  onClick={handleConfirm}
                  disabled={saving}
                >
                  <CheckCircle2 size={18} />
                  Confirm Fix
                </button>

                <div className="form-field">
                  <label htmlFor="sendBackReason">
                    Not fixed? Tell the technician why
                  </label>
                  <textarea
                    id="sendBackReason"
                    value={sendBackReason}
                    onChange={(e) => setSendBackReason(e.target.value)}
                    rows="3"
                  />
                </div>

                <button
                  type="button"
                  className="send-back-button"
                  onClick={handleSendBack}
                  disabled={saving}
                >
                  Send Back
                </button>
              </div>
            )}
          </div>
        ) : report.status === 'RESOLVED' ? (
          <p className="empty-message">This report is already resolved.</p>
        ) : (
          <form className="assignment-form" onSubmit={handleAssign}>
            <div className="form-field">
              <label htmlFor="technician">Select Technician</label>
              <select
                id="technician"
                value={selectedTechnician}
                onChange={(e) => setSelectedTechnician(e.target.value)}
                required
              >
                <option value="">Choose a technician</option>
                {technicians.map((technician) => (
                  <option key={technician.id} value={technician.id}>
                    {technician.fullName} — {technician.openJobs} open jobs
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="assignmentNote">Note (Optional)</label>
              <textarea
                id="assignmentNote"
                value={assignmentNote}
                onChange={(e) => setAssignmentNote(e.target.value)}
                rows="3"
              />
            </div>

            <button type="submit" className="assign-button" disabled={saving}>
              Send to Technician
            </button>
          </form>
        )}
      </section>

      <section className="incident-section">
        <div className="section-heading">
          <Clock size={20} />
          <h2>Status History</h2>
        </div>

        <div className="status-history-list">
          {report.statusHistory.map((history, index) => (
            <div className="status-history-item" key={index}>
              <div>
                <strong>{showLabel(history.toStatus)}</strong>
                <p>{history.note}</p>
                <span>{new Date(history.createdAt).toLocaleString()}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default ReportDetails;
