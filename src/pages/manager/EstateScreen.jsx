import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authFetch } from '../../authFetch';
import EstateMap from './EstateMap';
import './ManagerDashboard.css';

// Full-screen estate map, opened from the estate name on the dashboard
function EstateScreen() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('powercareUser'));
  const estate = user?.estates?.[0];
  const estateId = estate?.id;

  const [buildingStats, setBuildingStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        if (!estateId) {
          throw new Error('Your account is not linked to an estate yet.');
        }

        const response = await authFetch(`/analytics/summary?estateId=${estateId}`);
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result?.error?.message || 'Unable to load the estate.');
        }

        setBuildingStats(result.data.buildings);
      } catch (err) {
        setError(err.message);
      }
    };

    fetchStats();
  }, [estateId]);

  return (
    <div className="manager-dashboard">
      <button
        type="button"
        className="estate-back"
        onClick={() => navigate('/manager/dashboard')}
      >
        ← Back
      </button>

      <header className="estate-screen-header">
        <h1>{estate?.name || 'Your estate'}</h1>
        <p>Every building and flat, with live fault status. Tap a flat to see its reports.</p>
      </header>

      {error && <p className="error-message">{error}</p>}

      {estateId && <EstateMap estateId={estateId} buildingStats={buildingStats} />}
    </div>
  );
}

export default EstateScreen;
