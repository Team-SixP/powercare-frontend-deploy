
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { authFetch } from '../../authFetch';
import { showLabel } from '../../labels';
import '../manager/Incidents.css';
import './AddStaff.css';

function EstateStaff() {
  const navigate = useNavigate();
  const { estateId } = useParams();

  const [estate, setEstate] = useState(null);
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const isLinked = (person) =>
    person.estates.some((item) => item.id === estateId);

  // Admins see every estate, so they are not linked to one
  const staff = users.filter((person) => isLinked(person));
  const others = users.filter(
    (person) => person.role !== 'ADMIN' && person.isActive && !isLinked(person)
  );

  useEffect(() => {
    const fetchStaff = async () => {
      try {
        const load = async (path) => {
          const response = await authFetch(path);
          const result = await response.json();

          if (!response.ok) {
            throw new Error(result?.error?.message || 'Unable to load staff.');
          }

          return result.data;
        };

        const [estateData, usersData] = await Promise.all([
          load(`/estates/${estateId}`),
          load('/users?pageSize=100'),
        ]);

        setEstate(estateData);
        setUsers(usersData);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchStaff();
  }, [estateId]);

  // Add or remove a person, then update the list on the page
  const save = async (path, options, userId, estates) => {
    setSaving(true);
    setError('');

    try {
      const response = await authFetch(path, options);

      if (!response.ok) {
        const result = await response.json();
        throw new Error(result?.error?.message || 'Unable to save.');
      }

      setUsers((previous) =>
        previous.map((item) =>
          item.id === userId ? { ...item, estates } : item
        )
      );
      setSelectedUser('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleAdd = (event) => {
    event.preventDefault();
    const person = users.find((item) => item.id === selectedUser);

    save(
      `/estates/${estateId}/staff`,
      { method: 'POST', body: JSON.stringify({ userId: person.id }) },
      person.id,
      [...person.estates, { id: estate.id, name: estate.name }]
    );
  };

  const handleRemove = (person) => {
    if (!window.confirm(`Remove ${person.fullName} from ${estate.name}?`)) {
      return;
    }

    save(
      `/estates/${estateId}/staff/${person.id}`,
      { method: 'DELETE' },
      person.id,
      person.estates.filter((item) => item.id !== estateId)
    );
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

      <h1>{estate ? `${estate.name} Staff` : 'Estate Staff'}</h1>
      <p>Staff only see the estates they are linked to.</p>

      {loading && <p>Loading staff...</p>}

      {error && <p className="error-message">{error}</p>}

      {estate && (
        <>
          <form className="add-staff-container" onSubmit={handleAdd}>
            <label htmlFor="person">Add staff to this estate</label>
            <select
              id="person"
              value={selectedUser}
              onChange={(e) => setSelectedUser(e.target.value)}
              required
            >
              <option value="">Choose a person</option>
              {others.map((person) => (
                <option key={person.id} value={person.id}>
                  {person.fullName} — {showLabel(person.role)}
                </option>
              ))}
            </select>

            <button type="submit" className="add-staff-button" disabled={saving}>
              Add to Estate
            </button>
          </form>

          {staff.length === 0 && <p>No staff linked to this estate yet.</p>}

          <div className="incidents-list">
            {staff.map((person) => (
              <div className="incident-card" key={person.id}>
                <h2>{person.fullName}</h2>
                <p>
                  {showLabel(person.role)}
                  {!person.isActive && ' (deactivated)'}
                </p>

                <button
                  className="view-incident-button"
                  onClick={() => handleRemove(person)}
                  disabled={saving}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default EstateStaff;
