
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authFetch } from '../../authFetch';
import { showLabel } from '../../labels';
import '../manager/Incidents.css';

function StaffAccounts() {
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem('powercareUser'));

  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStaff = async () => {
      try {
        const response = await authFetch('/users?pageSize=100');
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result?.error?.message || 'Unable to load staff.');
        }

        setStaff(result.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchStaff();
  }, []);

  // Turn an account off or on
  const handleActive = async (person) => {
    if (person.isActive && !window.confirm(`Deactivate ${person.fullName}?`)) {
      return;
    }

    setSaving(true);
    setError('');

    try {
      const response = await authFetch(`/users/${person.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive: !person.isActive }),
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result?.error?.message || 'Unable to update account.');
      }

      setStaff((previous) =>
        previous.map((item) => (item.id === person.id ? result.data : item))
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
        onClick={() => navigate('/admin/dashboard')}
      >
        ← Back
      </button>

      <h1>Staff Accounts</h1>
      <p>Managers, technicians and admins.</p>

      <button
        className="view-incident-button"
        onClick={() => navigate('/admin/staff/new')}
      >
        Add Staff
      </button>

      {loading && <p>Loading staff...</p>}

      {error && <p className="error-message">{error}</p>}

      <div className="incidents-list">
        {staff.map((person) => (
          <div className="incident-card" key={person.id}>
            <h2>{person.fullName}</h2>
            <p><strong>Role:</strong> {showLabel(person.role)}</p>
            <p><strong>Email:</strong> {person.email}</p>
            <p><strong>Phone:</strong> {person.phone || 'Not given'}</p>

            {person.role !== 'ADMIN' && (
              <p>
                <strong>Estate:</strong>{' '}
                {person.estates.map((estate) => estate.name).join(', ') ||
                  'Not linked yet'}
              </p>
            )}

            <p>
              <strong>Status:</strong>{' '}
              {!person.isActive
                ? 'Deactivated'
                : person.isActivated
                  ? 'Active'
                  : 'Waiting for activation'}
            </p>

            {person.id !== currentUser?.id && (
              <button
                className="view-incident-button"
                onClick={() => handleActive(person)}
                disabled={saving}
              >
                {person.isActive ? 'Deactivate' : 'Reactivate'}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default StaffAccounts;
