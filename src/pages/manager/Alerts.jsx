
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authFetch } from '../../authFetch';
import { showLabel } from '../../labels';
import './Incidents.css';

// What the button does for each alert status
const nextStep = {
  OPEN: { label: 'Acknowledge', status: 'ACKNOWLEDGED' },
  ACKNOWLEDGED: { label: 'Schedule Inspection', status: 'INSPECTION_SCHEDULED' },
  INSPECTION_SCHEDULED: { label: 'Close', status: 'CLOSED' },
};

function Alerts() {
  const navigate = useNavigate();
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        // The API returns one status at a time
        const lists = await Promise.all(
          Object.keys(nextStep).map(async (status) => {
            const response = await authFetch(
              `/recurrence-alerts?status=${status}&pageSize=100`
            );
            const result = await response.json();

            if (!response.ok) {
              throw new Error(
                result?.error?.message || 'Unable to load repeat faults.'
              );
            }

            return result.data;
          })
        );

        setAlerts(lists.flat());
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchAlerts();
  }, []);

  const handleNextStep = async (alertItem) => {
    setSaving(true);
    setError('');

    try {
      const response = await authFetch(`/recurrence-alerts/${alertItem.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStep[alertItem.status].status }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result?.error?.message || 'Unable to update this alert.');
      }

      setAlerts((previous) =>
        previous
          .map((item) => (item.id === result.data.id ? result.data : item))
          .filter((item) => item.status !== 'CLOSED')
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="incidents-page">
      <button
        type="button"
        className="back-button"
        onClick={() => navigate('/manager/dashboard')}
      >
        ← Back
      </button>

      <h1>Repeat Faults</h1>
      <p>Flats where the same fault keeps coming back.</p>

      {loading && <p>Loading repeat faults...</p>}

      {error && <p className="error-message">{error}</p>}

      {!loading && !error && alerts.length === 0 && (
        <p>No repeat faults found.</p>
      )}

      <div className="incidents-list">
        {alerts.map((item) => (
          <div className="incident-card" key={item.id}>
            <h2>
              Flat {item.unit.label}, {item.unit.buildingName} —{' '}
              {showLabel(item.category)}
            </h2>
            <p>
              {item.occurrenceCount} reports in {item.windowDays} days. Last one:{' '}
              {new Date(item.lastOccurrenceAt).toLocaleDateString()}
            </p>
            <p><strong>Status:</strong> {showLabel(item.status)}</p>

            <button
              className="view-incident-button"
              onClick={() => handleNextStep(item)}
              disabled={saving}
            >
              {nextStep[item.status].label}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Alerts;
