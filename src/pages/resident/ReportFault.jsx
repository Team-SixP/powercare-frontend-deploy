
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
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [receipt, setReceipt] = useState(null);

  const categories = [
  { label: 'No power', value: 'NO_POWER' },
  { label: 'Partial power', value: 'PARTIAL_POWER' },
  { label: 'Voltage fluctuation', value: 'VOLTAGE_FLUCTUATION' },
  { label: 'Socket problem', value: 'SOCKET' },
  { label: 'Lighting problem', value: 'LIGHTING' },
  { label: 'Switch problem', value: 'SWITCH' },
  { label: 'Breaker keeps tripping', value: 'BREAKER_TRIPPING' },
  { label: 'Meter problem', value: 'METER' },
  { label: 'Wiring problem', value: 'WIRING' },
  { label: 'Sparks or smoke', value: 'SPARKS_OR_SMOKE' },
  { label: 'Other', value: 'OTHER' },
];

  const handleImageChange = (event) => {
    setImage(event.target.files[0]);
  };

  const handleSubmit = async (event) => {
  event.preventDefault();

  setSubmitError('');
  setReceipt(null);

  if (!category || !description.trim()) {
    setSubmitError('Please select a category and describe the problem.');
    return;
  }

  if (description.trim().length < 10) {
    setSubmitError('Please describe the problem using at least 10 characters.');
    return;
  }

  setSubmitting(true);

  try {
    const response = await fetch(
      'https://powercare-api.onrender.com/api/v1/public/reports',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          qrToken,
          category,
          description: description.trim(),
          reporterName: '',
          reporterPhone: '',
          photos: [],
        }),
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result?.error?.message || 'Unable to submit your report.'
      );
    }

    setReceipt(result.data);
  } catch (err) {
    setSubmitError(err.message);
  } finally {
    setSubmitting(false);
  }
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


        {submitError && (
  <p className="error-message">{submitError}</p>
)}

{receipt && (
  <div className="report-receipt">
    <h2>Report submitted successfully!</h2>

    <p>Your reference number:</p>
    <strong>{receipt.reference}</strong>

    <p>Your tracking code:</p>
    <strong>{receipt.trackingCode}</strong>

    <p>Status: {receipt.status}</p>

    {receipt.isPotentiallyDangerous && (
      <div className="safety-advice">
        <h3>Important safety advice</h3>

        {receipt.safetyAdvice?.map((advice, index) => (
          <p key={index}>{advice}</p>
        ))}
      </div>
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
            <option key={item.value} value={item.value}>
            {item.label}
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

          <button
            type="submit"
            className="submit-report"
            disabled={submitting}
            >
            {submitting ? 'Submitting...' : 'Submit Report'}
          </button>
        </form>

      </div>
    </div>
  );
}

export default ReportFault;
