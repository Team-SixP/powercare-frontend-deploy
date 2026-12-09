
import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import './ReportFault.css';

function ReportFault() {
  const { qrToken } = useParams();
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
