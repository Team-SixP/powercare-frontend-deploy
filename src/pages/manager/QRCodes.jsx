
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authFetch } from '../../authFetch';
import './QRCodes.css';

function QRCodes() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('powercareUser'));
  const estate = user?.estates?.[0];
  const estateId = estate?.id;

  const [buildings, setBuildings] = useState([]);
  const [buildingId, setBuildingId] = useState('');
  const [units, setUnits] = useState([]);
  const [unitId, setUnitId] = useState('');
  const [qrImage, setQrImage] = useState('');
  const [error, setError] = useState('');

  const building = buildings.find((item) => item.id === buildingId);
  const unit = units.find((item) => item.id === unitId);

  useEffect(() => {
    const fetchBuildings = async () => {
      try {
        if (!estateId) {
          throw new Error('Your account is not linked to an estate yet.');
        }

        const response = await authFetch(`/estates/${estateId}/buildings`);
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result?.error?.message || 'Unable to load buildings.');
        }

        setBuildings(result.data);
      } catch (err) {
        setError(err.message);
      }
    };

    fetchBuildings();
  }, [estateId]);

  // Get the flats in the selected building
  useEffect(() => {
    if (!buildingId) return;

    let ignore = false;

    const fetchUnits = async () => {
      try {
        const response = await authFetch(`/buildings/${buildingId}/units`);
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result?.error?.message || 'Unable to load flats.');
        }

        if (!ignore) setUnits(result.data);
      } catch (err) {
        if (!ignore) setError(err.message);
      }
    };

    fetchUnits();

    return () => {
      ignore = true;
    };
  }, [buildingId]);

  // Get the QR picture for the flat, or for the building if no flat is selected
  useEffect(() => {
    if (!buildingId) return;

    let ignore = false;

    const fetchQr = async () => {
      try {
        const response = await authFetch(
          unitId ? `/units/${unitId}/qr` : `/buildings/${buildingId}/qr`
        );

        if (!response.ok) {
          const result = await response.json();
          throw new Error(result?.error?.message || 'Unable to load QR code.');
        }

        const image = URL.createObjectURL(await response.blob());
        if (!ignore) setQrImage(image);
      } catch (err) {
        if (!ignore) setError(err.message);
      }
    };

    fetchQr();

    return () => {
      ignore = true;
    };
  }, [buildingId, unitId]);

  const handleBuildingChange = (event) => {
    setBuildingId(event.target.value);
    setUnits([]);
    setUnitId('');
    setQrImage('');
    setError('');
  };

  const handleUnitChange = (event) => {
    setUnitId(event.target.value);
    setQrImage('');
    setError('');
  };

  return (
    <div className="qr-page">
      <div className="qr-controls">
        <button
          type="button"
          className="back-button"
          onClick={() => navigate('/manager/dashboard')}
        >
          ← Back
        </button>

        <h1>QR Codes</h1>
        <p>Print a code and place it on the building or flat.</p>

        {error && <p className="error-message">{error}</p>}

        <label htmlFor="building">Building</label>
        <select id="building" value={buildingId} onChange={handleBuildingChange}>
          <option value="">Choose a building</option>
          {buildings.map((item) => (
            <option key={item.id} value={item.id}>{item.name}</option>
          ))}
        </select>

        {buildingId && (
          <>
            <label htmlFor="unit">Flat</label>
            <select id="unit" value={unitId} onChange={handleUnitChange}>
              <option value="">Whole building (common area)</option>
              {units.map((item) => (
                <option key={item.id} value={item.id}>Flat {item.label}</option>
              ))}
            </select>
          </>
        )}
      </div>

      {qrImage && (
        <>
          <div className="qr-card">
            <h2>Electrical fault? Scan to report</h2>
            <img src={qrImage} alt="QR code for reporting a fault" />
            <p>
              {estate.name} — {building.name}
              {unit ? `, Flat ${unit.label}` : ', Common area'}
            </p>
          </div>

          <button className="qr-print-button" onClick={() => window.print()}>
            Print
          </button>
        </>
      )}
    </div>
  );
}

export default QRCodes;
