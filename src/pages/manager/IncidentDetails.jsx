
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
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
import './IncidentDetails.css';

const API = 'https://powercare-api.onrender.com/api/v1';

function IncidentDetails() {
  const { incidentId } = useParams();
  const token = localStorage.getItem('powercareToken');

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

  const activeAssignment = incident?.assignments?.find(
    (assignment) => assignment.isActive
  );

  // Fetch incident details
  useEffect(() => {
    const fetchIncident = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await fetch(
          `${API}/incidents/${incidentId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.error?.message ||
            result.message ||
            'Failed to load incident details.'
          );
        }

        setIncident(result.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchIncident();
  }, [incidentId, token]);

  // Fetch available technicians
  useEffect(() => {
    if (!incident?.estateId) return;

    const fetchTechnicians = async () => {
      try {
        setLoadingTechnicians(true);
        setTechnicianError('');

        const response = await fetch(
          `${API}/estates/${incident.estateId}/technicians`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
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
  }, [incident?.estateId, token]);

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

      const response = await fetch(`${API}/assignments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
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
        const techniciansResponse = await fetch(
          `${API}/estates/${incident.estateId}/technicians`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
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
          {incident.status?.replaceAll('_', ' ')}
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
      <section className="incident-section">
        <div className="section-heading">
          <ClipboardList size={20} />
          <h2>Incident Overview</h2>
        </div>

        <div className="incident-overview-grid">
          <div className="overview-item">
            <span>Status</span>
            <strong>{incident.status}</strong>
          </div>

          <div className="overview-item">
            <span>Incident Type</span>
            <strong>{incident.type}</strong>
          </div>

          <div className="overview-item">
            <span>Severity</span>
            <strong>{incident.severity || 'Not classified'}</strong>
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
      <section className="incident-section">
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
                    {report.status}
                  </span>
                </div>

                <p>
                  <strong>Category:</strong> {report.category}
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
                {activeAssignment.state}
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

            <p className="assignment-notice">
              This incident already has an active assignment.
              A new assignment cannot be created here.
            </p>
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
                    {assignment.state}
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
      <section className="incident-section">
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
                    {history.fromStatus || 'New'}
                    <ArrowRight size={14} />
                    {history.toStatus}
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
