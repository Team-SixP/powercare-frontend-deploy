
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  ClipboardList,
  MapPin,
  UserRound,
  Users,
  Wrench,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import { authFetch } from '../../authFetch';
import { showLabel } from '../../labels';
import './IncidentDetails.css';

function IncidentDetails() {
  const navigate = useNavigate();
  const { incidentId } = useParams();

  const [incident, setIncident] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [technicians, setTechnicians] = useState([]);
  const [loadingTechnicians, setLoadingTechnicians] = useState(false);
  const [technicianError, setTechnicianError] = useState('');

  const [selectedTechnician, setSelectedTechnician] = useState('');
  const [assignmentNote, setAssignmentNote] = useState('');
  const [assigning, setAssigning] = useState(false);
  const [assignmentMessage, setAssignmentMessage] = useState('');
  const [assignmentError, setAssignmentError] = useState('');

  const [sendBackReason, setSendBackReason] = useState('');
  const [reviewing, setReviewing] = useState(false);

  const [severity, setSeverity] = useState('');
  const [savingSeverity, setSavingSeverity] = useState(false);
  const [severityMessage, setSeverityMessage] = useState('');
  const [severityError, setSeverityError] = useState('');

  const activeAssignment = incident?.assignments?.find(
    (assignment) => assignment.isActive
  );

  // Fetch incident details
  useEffect(() => {
    const fetchIncident = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await authFetch(`/incidents/${incidentId}`);

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.error?.message ||
            result.message ||
            'Failed to load incident details.'
          );
        }

        setIncident(result.data);
        setSeverity(result.data.severity || '');
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchIncident();
  }, [incidentId]);

  // Fetch available technicians
  useEffect(() => {
    if (!incident?.estateId) return;

    const fetchTechnicians = async () => {
      try {
        setLoadingTechnicians(true);
        setTechnicianError('');

        const response = await authFetch(
          `/estates/${incident.estateId}/technicians`
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.error?.message ||
            result.message ||
            'Failed to load technicians.'
          );
        }

        setTechnicians(result.data || []);
      } catch (err) {
        setTechnicianError(err.message);
      } finally {
        setLoadingTechnicians(false);
      }
    };

    fetchTechnicians();
  }, [incident?.estateId]);

  // Assign technician to incident
  const handleAssignTechnician = async (e) => {
    e.preventDefault();

    if (!selectedTechnician) {
      setAssignmentError('Please select a technician.');
      return;
    }

    if (activeAssignment) {
      setAssignmentError(
        'This incident already has an active technician assignment.'
      );
      return;
    }

    try {
      setAssigning(true);
      setAssignmentError('');
      setAssignmentMessage('');

      const response = await authFetch('/assignments', {
        method: 'POST',
        body: JSON.stringify({
          incidentId: incident.id,
          technicianId: selectedTechnician,
          ...(assignmentNote.trim()
            ? { note: assignmentNote.trim() }
            : {}),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error?.message ||
          result.message ||
          'Failed to assign technician.'
        );
      }

      const newAssignment = result.data;

      setIncident((previous) => ({
        ...previous,
        status: newAssignment.target?.status || 'ASSIGNED',
        assignments: [
          ...(previous.assignments || []),
          newAssignment,
        ],
      }));

      setAssignmentMessage(
        `Incident successfully assigned to ${
          newAssignment.technician?.fullName || 'technician'
        }.`
      );

      setSelectedTechnician('');
      setAssignmentNote('');

      // Refresh technician open-job counts
      try {
        const techniciansResponse = await authFetch(
          `/estates/${incident.estateId}/technicians`
        );

        const techniciansResult = await techniciansResponse.json();

        if (techniciansResponse.ok) {
          setTechnicians(techniciansResult.data || []);
        }
      } catch {
        // Assignment succeeded; technician counts can be refreshed later.
      }
    } catch (err) {
      setAssignmentError(err.message);
    } finally {
      setAssigning(false);
    }
  };

  // The manager decides the severity of the incident
  const handleSeverity = async (e) => {
    e.preventDefault();

    try {
      setSavingSeverity(true);
      setSeverityError('');
      setSeverityMessage('');

      const response = await authFetch(`/incidents/${incidentId}/severity`, {
        method: 'PATCH',
        body: JSON.stringify({ severity }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error?.message || 'Failed to confirm severity.'
        );
      }

      setIncident((previous) => ({ ...previous, severity }));
      setSeverityMessage('Severity confirmed.');
    } catch (err) {
      setSeverityError(err.message);
    } finally {
      setSavingSeverity(false);
    }
  };

  // Confirm the fix, or send the job back to the technician
  const handleReview = async (action) => {
    if (action === 'send-back' && sendBackReason.trim().length < 5) {
      setAssignmentError('Please write a reason of at least 5 characters.');
      return;
    }

    try {
      setReviewing(true);
      setAssignmentError('');
      setAssignmentMessage('');

      const response = await authFetch(
        `/assignments/${activeAssignment.id}/${action}`,
        {
          method: 'POST',
          ...(action === 'send-back'
            ? { body: JSON.stringify({ reason: sendBackReason.trim() }) }
            : {}),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error?.message || 'Failed to update this job.'
        );
      }

      setAssignmentMessage(
        action === 'confirm'
          ? 'Fix confirmed. This incident is now resolved.'
          : 'Job sent back to the technician.'
      );
      setSendBackReason('');

      setIncident((previous) => ({
        ...previous,
        status: result.data.target.status,
        assignments: previous.assignments.map((assignment) =>
          assignment.id === result.data.id ? result.data : assignment
        ),
      }));

      // Reload to get the new status history
      const incidentResponse = await authFetch(`/incidents/${incidentId}`);

      if (incidentResponse.ok) {
        const incidentResult = await incidentResponse.json();
        setIncident(incidentResult.data);
      }
    } catch (err) {
      setAssignmentError(err.message);
    } finally {
      setReviewing(false);
    }
  };

  if (loading) {
    return (
      <div className="incident-loading">
        Loading incident details...
      </div>
    );
  }

  if (error) {
    return (
      <div className="incident-error">
        {error}
      </div>
    );
  }

  if (!incident) {
    return (
      <div className="incident-error">
        Incident not found.
      </div>
    );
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

      {/* Page heading */}
      <div className="incident-page-header">
        <div>
          <span className="incident-reference">
            {incident.reference}
          </span>

          <h1>{incident.title}</h1>

          <p className="incident-subtitle">
            Incident details and technician management
          </p>
        </div>

        <span className={`incident-status status-${incident.status?.toLowerCase()}`}>
          {showLabel(incident.status)}
        </span>
      </div>

      {incident.hasDangerousReports && (
        <div className="incident-danger-warning">
          <AlertTriangle size={21} />
          <div>
            <strong>Safety Alert</strong>
            <p>
              This incident contains potentially dangerous reports.
              Immediate attention may be required.
            </p>
          </div>
        </div>
      )}

      {/* Incident overview */}
      <section className="incident-section full-width">
        <div className="section-heading">
          <ClipboardList size={20} />
          <h2>Incident Overview</h2>
        </div>

        <div className="incident-overview-grid">
          <div className="overview-item">
            <span>Status</span>
            <strong>{showLabel(incident.status)}</strong>
          </div>

          <div className="overview-item">
            <span>Incident Type</span>
            <strong>{showLabel(incident.type)}</strong>
          </div>

          <div className="overview-item">
            <span>Severity</span>
            <strong>{showLabel(incident.severity) || 'Not classified'}</strong>
          </div>

          <div className="overview-item">
            <span>Total Reports</span>
            <strong>{incident.reportCount}</strong>
          </div>

          <div className="overview-item">
            <span>Affected Flats</span>
            <strong>{incident.affectedUnitCount}</strong>
          </div>
        </div>
      </section>

      {/* Severity */}
      {incident.status !== 'RESOLVED' && (
        <section className="incident-section full-width">
          <div className="section-heading">
            <AlertTriangle size={20} />
            <h2>Severity</h2>
          </div>

          {severityMessage && (
            <div className="assignment-success">
              <CheckCircle2 size={19} />
              {severityMessage}
            </div>
          )}

          {severityError && (
            <div className="assignment-error">{severityError}</div>
          )}

          <form className="assignment-form" onSubmit={handleSeverity}>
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

            <button
              type="submit"
              className="assign-button"
              disabled={savingSeverity}
            >
              {savingSeverity ? 'Saving...' : 'Confirm Severity'}
            </button>
          </form>
        </section>
      )}

      {/* Affected buildings */}
      <section className="incident-section">
        <div className="section-heading">
          <Building2 size={20} />
          <h2>Affected Buildings</h2>
        </div>

        {incident.affectedBuildings?.length ? (
          <div className="incident-list">
            {incident.affectedBuildings.map((building) => (
              <div className="incident-item" key={building.id}>
                <Building2 size={18} />
                <span>{building.name}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="empty-message">No affected buildings listed.</p>
        )}
      </section>

      {/* Affected units */}
      <section className="incident-section">
        <div className="section-heading">
          <MapPin size={20} />
          <h2>Affected Units</h2>
        </div>

        {incident.affectedUnits?.length ? (
          <div className="incident-list">
            {incident.affectedUnits.map((unit) => (
              <div className="incident-item" key={unit.id}>
                <MapPin size={18} />
                <span>
                  {unit.buildingName} — Flat {unit.label}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="empty-message">No affected units listed.</p>
        )}
      </section>

      {/* Linked reports */}
      <section className="incident-section full-width">
        <div className="section-heading">
          <ClipboardList size={20} />
          <h2>Linked Reports</h2>
        </div>

        {incident.reports?.length ? (
          <div className="incident-cards-grid">
            {incident.reports.map((report) => (
              <div className="incident-item report-card" key={report.id}>
                <div className="report-card-header">
                  <h3>{report.reference}</h3>
                  <span className="small-status">
                    {showLabel(report.status)}
                  </span>
                </div>

                <p>
                  <strong>Category:</strong> {showLabel(report.category)}
                </p>

                <p>
                  <strong>Description:</strong> {report.description}
                </p>

                <p>
                  <strong>Location:</strong>{' '}
                  {report.location?.buildingName || 'N/A'}
                  {report.location?.unitLabel
                    ? ` — Flat ${report.location.unitLabel}`
                    : ''}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="empty-message">No linked reports found.</p>
        )}
      </section>

      {/* Technician assignment */}
      <section className="incident-section assignment-section">
        <div className="section-heading">
          <Wrench size={20} />
          <h2>Technician Assignment</h2>
        </div>

        {assignmentMessage && (
          <div className="assignment-success">
            <CheckCircle2 size={19} />
            {assignmentMessage}
          </div>
        )}

        {assignmentError && (
          <div className="assignment-error">
            {assignmentError}
          </div>
        )}

        {activeAssignment ? (
          <div className="current-assignment">
            <div className="current-assignment-heading">
              <CheckCircle2 size={21} />
              <h3>Currently Assigned</h3>
            </div>

            <div className="technician-profile">
              <div className="technician-avatar">
                <UserRound size={25} />
              </div>

              <div>
                <strong>
                  {activeAssignment.technician?.fullName || 'Technician'}
                </strong>
                <span>Assigned technician</span>
              </div>
            </div>

            <div className="assignment-info">
              <p>
                <strong>Assignment State:</strong>{' '}
                {showLabel(activeAssignment.state)}
              </p>

              <p>
                <strong>Note:</strong>{' '}
                {activeAssignment.note || 'No note provided'}
              </p>

              <p>
                <strong>Assigned:</strong>{' '}
                {activeAssignment.assignedAt
                  ? new Date(activeAssignment.assignedAt).toLocaleString()
                  : 'N/A'}
              </p>

              <p>
                <strong>Active:</strong> Yes
              </p>
            </div>

            {activeAssignment.state === 'AWAITING_CONFIRMATION' ? (
              <div className="review-job">
                <p>
                  <strong>Work done:</strong> {activeAssignment.workDone}
                </p>

                <button
                  type="button"
                  className="assign-button"
                  onClick={() => handleReview('confirm')}
                  disabled={reviewing}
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
                    placeholder="e.g. Flat 4B still has no power"
                    rows="3"
                  />
                </div>

                <button
                  type="button"
                  className="send-back-button"
                  onClick={() => handleReview('send-back')}
                  disabled={reviewing}
                >
                  Send Back
                </button>
              </div>
            ) : (
              <p className="assignment-notice">
                This incident already has an active assignment.
                A new assignment cannot be created here.
              </p>
            )}
          </div>
        ) : (
          <>
            {loadingTechnicians ? (
              <p className="empty-message">
                Loading available technicians...
              </p>
            ) : technicianError ? (
              <div className="assignment-error">
                {technicianError}
              </div>
            ) : technicians.length === 0 ? (
              <p className="empty-message">
                No active technicians found for this estate.
              </p>
            ) : (
              <form
                className="assignment-form"
                onSubmit={handleAssignTechnician}
              >
                <div className="form-field">
                  <label htmlFor="technician">
                    Select Technician
                  </label>

                  <select
                    id="technician"
                    value={selectedTechnician}
                    onChange={(e) => setSelectedTechnician(e.target.value)}
                    required
                  >
                    <option value="">Choose a technician</option>

                    {technicians.map((technician) => (
                      <option
                        key={technician.id}
                        value={technician.id}
                      >
                        {technician.fullName} — {technician.openJobs} open jobs
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field">
                  <label htmlFor="assignmentNote">
                    Assignment Note (Optional)
                  </label>

                  <textarea
                    id="assignmentNote"
                    value={assignmentNote}
                    onChange={(e) => setAssignmentNote(e.target.value)}
                    placeholder="Add instructions for the technician..."
                    rows="4"
                  />
                </div>

                <button
                  type="submit"
                  className="assign-button"
                  disabled={assigning}
                >
                  {assigning ? 'Assigning...' : 'Assign Job'}
                  {!assigning && <ArrowRight size={18} />}
                </button>
              </form>
            )}
          </>
        )}
      </section>

      {/* Assignment history */}
      <section className="incident-section">
        <div className="section-heading">
          <Users size={20} />
          <h2>Assignment History</h2>
        </div>

        {incident.assignments?.length ? (
          <div className="incident-cards-grid">
            {incident.assignments.map((assignment) => (
              <div className="incident-item assignment-history-card" key={assignment.id}>
                <div className="report-card-header">
                  <h3>
                    {assignment.technician?.fullName || 'Technician'}
                  </h3>

                  <span className="small-status">
                    {showLabel(assignment.state)}
                  </span>
                </div>

                <p>
                  <strong>Note:</strong>{' '}
                  {assignment.note || 'No note provided'}
                </p>

                <p>
                  <strong>Assigned by:</strong>{' '}
                  {assignment.assignedBy?.fullName || 'N/A'}
                </p>

                <p>
                  <strong>Active:</strong>{' '}
                  {assignment.isActive ? 'Yes' : 'No'}
                </p>

                <p>
                  <strong>Assigned at:</strong>{' '}
                  {assignment.assignedAt
                    ? new Date(assignment.assignedAt).toLocaleString()
                    : 'N/A'}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="empty-message">
            No assignment history available.
          </p>
        )}
      </section>

      {/* Status history */}
      <section className="incident-section full-width">
        <div className="section-heading">
          <Clock size={20} />
          <h2>Status History</h2>
        </div>

        {incident.statusHistory?.length ? (
          <div className="status-history-list">
            {incident.statusHistory.map((history, index) => (
              <div className="status-history-item" key={index}>
                <div className="history-marker">
                  <CheckCircle2 size={18} />
                </div>

                <div>
                  <strong>
                    {showLabel(history.fromStatus) || 'New'}
                    <ArrowRight size={14} />
                    {showLabel(history.toStatus)}
                  </strong>

                  <p>
                    Changed by: {history.changedBy?.fullName || 'System'}
                  </p>

                  <p>Note: {history.note || 'No note'}</p>

                  <span>
                    {history.createdAt
                      ? new Date(history.createdAt).toLocaleString()
                      : ''}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="empty-message">
            No status history available.
          </p>
        )}
      </section>

    </div>
  );
}

export default IncidentDetails;
