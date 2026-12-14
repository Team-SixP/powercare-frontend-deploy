
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authFetch, logout } from '../../authFetch';
import '../manager/ManagerDashboard.css';

function AdminDashboard() {
  const navigate = useNavigate();

  const [estates, setEstates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchEstates = async () => {
      try {
        const response = await authFetch('/estates?pageSize=100');
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result?.error?.message || 'Unable to load estates.');
        }

        setEstates(result.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchEstates();
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/home');
  };

  return (
    <div className="manager-dashboard">
      <header className="manager-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p>Manage estates and staff accounts.</p>
        </div>

        <button onClick={handleLogout}>
          Logout
        </button>
      </header>

      {error && <p className="error-message">{error}</p>}

      <section className="manager-actions">
        <h2>Staff</h2>

        <button onClick={() => navigate('/admin/staff')}>
          Staff Accounts
        </button>

        <button onClick={() => navigate('/admin/staff/new')}>
          Add Staff
        </button>
      </section>

      <section className="manager-actions">
        <h2>Estates</h2>

        {loading && <p>Loading estates...</p>}

        {!loading && !error && estates.length === 0 && <p>No estates found.</p>}

        {estates.map((estate) => (
          <button
            key={estate.id}
            onClick={() => navigate(`/admin/estates/${estate.id}`)}
          >
            {estate.name} — {estate.unitCount} flats, {estate.city}
          </button>
        ))}
      </section>
    </div>
  );
}

export default AdminDashboard;
