

import './Incidents.css';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

function Incidents() {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchIncidents = async () => {
      try {
        const token = localStorage.getItem('powercareToken');

        const response = await fetch(
          'https://powercare-api.onrender.com/api/v1/incidents?status=REPORTED,ASSIGNED,IN_PROGRESS&page=1&pageSize=20',
          {
            headers: {
              Accept: 'application/json',
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result?.error?.message || 'Unable to load incidents.'
          );
        }

        setIncidents(result.data || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchIncidents();
  }, []);

  return (
    <div className="incidents-page">
      <h1>Incidents</h1>
      <p>Review and manage reported electrical incidents.</p>

      {loading && <p>Loading incidents...</p>}

      {error && <p className="error-message">{error}</p>}

      {!loading && !error && incidents.length === 0 && (
        <p>No active incidents found.</p>
      )}

      <div className="incidents-list">
        {incidents.map((incident) => (
          <div className="incident-card" key={incident.id}>
            <h2>{incident.title}</h2>

            <button
                className="view-incident-button"
                onClick={() => navigate(`/manager/incidents/${incident.id}`)}
            >
                View Details
            </button>

            <p><strong>Reference:</strong> {incident.reference}</p>
            <p><strong>Building:</strong> {incident.building?.name || 'N/A'}</p>
            <p><strong>Status:</strong> {incident.status}</p>
            <p><strong>Type:</strong> {incident.type}</p>
            <p><strong>Reports:</strong> {incident.reportCount}</p>
            <p><strong>Affected flats:</strong> {incident.affectedUnitCount}</p>

            {incident.hasDangerousReports && (
              <p className="danger-alert">
                Safety alert: Contains dangerous reports
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default Incidents;
