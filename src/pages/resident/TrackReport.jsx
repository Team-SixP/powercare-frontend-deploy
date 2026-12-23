
import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { showLabel } from '../../labels';
import './TrackReport.css';

function TrackReport() {
  const navigate = useNavigate();

  // Filled in when the resident comes from the report page
  const { state } = useLocation();

  const [reference, setReference] = useState(state?.reference || '');
  const [trackingCode, setTrackingCode] = useState(state?.trackingCode || '');
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleTrack = async (event) => {
    event.preventDefault();

    setError('');
    setReport(null);
    setLoading(true);

    try {
      const response = await fetch(
        'https://powercare-api.onrender.com/api/v1/public/reports/track',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            reference: reference.trim(),
            trackingCode: trackingCode.trim(),
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result?.error?.message || 'Unable to find this report.'
        );
      }

      setReport(result.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="track-page">
      <div className="track-container">
        <button
          type="button"
          className="back-button"
          onClick={() => navigate('/home')}
        >
          ← Back
        </button>

        <h1>Track Your Report</h1>
        <p>
          Enter your report reference number and tracking code
          to check the progress of your report.
        </p>

        <form onSubmit={handleTrack}>
          <label htmlFor="reference">Reference Number</label>
          <input
            id="reference"
            type="text"
            value={reference}
            onChange={(event) => setReference(event.target.value)}
            placeholder="e.g. PCN-000002"
            required
          />

          <label htmlFor="trackingCode">Tracking Code</label>
          <input
            id="trackingCode"
            type="text"
            value={trackingCode}
            onChange={(event) => setTrackingCode(event.target.value)}
            placeholder="Enter your tracking code"
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? 'Checking...' : 'Track Report'}
          </button>
        </form>

        {error && <p className="error-message">{error}</p>}

        {report && (
          <div className="report-result">
            <h2>Report Details</h2>
            <p><strong>Reference:</strong> {report.reference}</p>
            <p><strong>Category:</strong> {showLabel(report.category)}</p>
            <p><strong>Status:</strong> {showLabel(report.status)}</p>
            <p><strong>Building:</strong> {report.buildingName}</p>
            {report.unitLabel && (
              <p><strong>Flat:</strong> {report.unitLabel}</p>
            )}

            {report.incident && (
              <div>
                <h3>Linked Incident</h3>
                <p><strong>Reference:</strong> {report.incident.reference}</p>
                <p><strong>Title:</strong> {report.incident.title}</p>
                <p><strong>Status:</strong> {showLabel(report.incident.status)}</p>
              </div>
            )}

            <h3>Status History</h3>
            {report.history?.map((item, index) => (
              <p key={index}>
                {showLabel(item.status)} — {new Date(item.at).toLocaleString()}
              </p>
            ))}

            {report.resolvedAt && (
              <p>
                <strong>Resolved:</strong>{' '}
                {new Date(report.resolvedAt).toLocaleString()}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default TrackReport;
