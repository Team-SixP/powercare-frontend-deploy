
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authFetch } from '../../authFetch';
import { showLabel } from '../../labels';
import './Incidents.css';

function Reports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const response = await authFetch(
          '/reports?status=REPORTED,ASSIGNED,IN_PROGRESS&page=1&pageSize=100'
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result?.error?.message || 'Unable to load reports.');
        }

        // Dangerous reports come first
        setReports([
          ...result.data.filter((report) => report.isPotentiallyDangerous),
          ...result.data.filter((report) => !report.isPotentiallyDangerous),
        ]);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, []);

  return (
    <div className="incidents-page">
      <button
        type="button"
        className="back-button"
        onClick={() => navigate('/manager/dashboard')}
      >
        ← Back
      </button>

      <h1>Reports</h1>
      <p>Open faults sent in by residents.</p>

      {loading && <p>Loading reports...</p>}

      {error && <p className="error-message">{error}</p>}

      {!loading && !error && reports.length === 0 && (
        <p>No open reports found.</p>
      )}

      <div className="incidents-list">
        {reports.map((report) => (
          <div className="incident-card" key={report.id}>
            <h2>
              {report.reference} — {showLabel(report.category)}
            </h2>

            <button
              className="view-incident-button"
              onClick={() => navigate(`/manager/reports/${report.id}`)}
            >
              View Details
            </button>

            <p>{report.description}</p>
            <p>
              <strong>Location:</strong> {report.location.buildingName}
              {report.location.unitLabel &&
                `, Flat ${report.location.unitLabel}`}
            </p>
            <p><strong>Status:</strong> {showLabel(report.status)}</p>

            {report.incident && (
              <p><strong>Incident:</strong> {report.incident.reference}</p>
            )}

            {report.isPotentiallyDangerous && (
              <p className="danger-alert">Possible danger</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default Reports;
