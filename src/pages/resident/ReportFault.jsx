
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import './ReportFault.css';

function ReportFault() {
  const { qrToken } = useParams();
  const [facility, setFacility] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchFacility = async () => {
      try {
        const response = await fetch(
          `https://powercare-api.onrender.com/api/v1/public/qr/${qrToken}`
       );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result?.error?.message || 'Unable to identify this location.'
        );
      }

      setFacility(result.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  fetchFacility();
}, [qrToken]);
  console.log('QR Token:', qrToken);
  const navigate = useNavigate();

  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState(null);

  const categories = [
    'No power',
    'Partial power',
    'Voltage fluctuation',
    'Socket problem',
    'Lighting problem',
    'Switch problem',
    'Breaker keeps tripping',
    'Meter problem',
    'Wiring problem',
    'Sparks or smoke',
    'Other',
  ];

  const handleImageChange = (event) => {
    setImage(event.target.files[0]);
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!category || !description.trim()) {
      alert('Please select a fault category and describe the problem.');
      return;
    }

    alert('Your report form is ready. Backend submission will be connected next.');
  };

  return (
    <div className="report-page">
      <div className="report-container">

        <button
          type="button"
          onClick={() => navigate(-1)}
          className="back-button"
        >
          ← Back
        </button>

        <h1>Report a fault</h1>

        <p>Tell us about the electrical problem you're experiencing.</p>

        {loading && <p>Loading facility details...</p>}

        {error && <p className="error-message">{error}</p>}

        {facility && (
          <div className="facility-details">
            <h3>Reporting location</h3>
            <p><strong>Estate:</strong> {facility.estateName}</p>
            <p><strong>Building:</strong> {facility.buildingName}</p>
            {facility.kind === 'UNIT' && facility.unitLabel && (
            <p><strong>Flat:</strong> {facility.unitLabel}</p>
            )}
           </div>
        )}

        <form onSubmit={handleSubmit}>
          <label htmlFor="category">Select fault category</label>

          <select
            id="category"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            required
          >
            <option value="">Choose a fault category</option>
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <label htmlFor="description">Describe the problem</label>

          <textarea
            id="description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Please describe what happened..."
            rows="5"
            required
          />

          <label htmlFor="image">Upload a picture (optional)</label>

          <input
            id="image"
            type="file"
            accept="image/*"
            onChange={handleImageChange}
          />

          {image && <p>Selected image: {image.name}</p>}

          <button type="submit" className="submit-report">
            Submit Report
          </button>
        </form>

      </div>
    </div>
  );
}

export default ReportFault;
