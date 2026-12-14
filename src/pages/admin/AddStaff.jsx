
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authFetch } from '../../authFetch';
import './AddStaff.css';

function AddStaff() {
  const navigate = useNavigate();

  const [estates, setEstates] = useState([]);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('');
  const [estateId, setEstateId] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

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
      }
    };

    fetchEstates();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');

    try {
      const response = await authFetch('/users', {
        method: 'POST',
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          ...(phone.trim() ? { phone: phone.trim() } : {}),
          role,
          estateIds: role !== 'ADMIN' && estateId ? [estateId] : [],
        }),
      });
      const result = await response.json();

      if (!response.ok) {
        // Show which field is wrong, e.g. "phone must be a Nigerian number"
        const detail = result?.error?.details?.[0];
        throw new Error(
          detail
            ? `${detail.path} ${detail.message}`
            : result?.error?.message || 'Unable to add staff.'
        );
      }

      setMessage(
        result.meta.activationEmailSent
          ? `${result.data.fullName} was added. We emailed them a code to activate their account.`
          : `${result.data.fullName} was added, but the email did not send. They can ask for a new code on the Activate page.`
      );
      setFullName('');
      setEmail('');
      setPhone('');
      setRole('');
      setEstateId('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="add-staff-page">
      <div className="add-staff-container">
        <button
          type="button"
          className="back-button"
          onClick={() => navigate('/admin/staff')}
        >
          ← Back
        </button>

        <h1>Add Staff</h1>
        <p>They will get an email with a code to set their own password.</p>

        <form onSubmit={handleSubmit}>
          <label htmlFor="fullName">Full name</label>
          <input
            id="fullName"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />

          <label htmlFor="email">Email address</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label htmlFor="phone">Phone number (optional)</label>
          <input
            id="phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="e.g. 08031234567"
          />

          <label htmlFor="role">Role</label>
          <select
            id="role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            required
          >
            <option value="">Choose a role</option>
            <option value="MANAGER">Manager</option>
            <option value="TECHNICIAN">Technician</option>
            <option value="ADMIN">Admin</option>
          </select>

          {role && role !== 'ADMIN' && (
            <>
              <label htmlFor="estate">Estate</label>
              <select
                id="estate"
                value={estateId}
                onChange={(e) => setEstateId(e.target.value)}
                required
              >
                <option value="">Choose an estate</option>
                {estates.map((estate) => (
                  <option key={estate.id} value={estate.id}>
                    {estate.name}
                  </option>
                ))}
              </select>
            </>
          )}

          {error && <p className="error-message">{error}</p>}
          {message && <p className="add-staff-success">{message}</p>}

          <button type="submit" className="add-staff-button" disabled={saving}>
            {saving ? 'Adding...' : 'Add Staff'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default AddStaff;
