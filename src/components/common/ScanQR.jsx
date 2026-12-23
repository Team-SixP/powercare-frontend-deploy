
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './ScanQR.css';

function ScanQR() {
  const navigate = useNavigate();
  const [error, setError] = useState('');

  useEffect(() => {
    let finished = false;

    const handleScan = (decodedText) => {
      if (finished) return;

      // Our QR codes look like https://our-site/report/abc123
      const qrToken = decodedText.match(/\/report\/([\w-]+)$/)?.[1];

      if (!qrToken) {
        setError('This is not a PowerCare QR code. Please try another one.');
        return;
      }

      finished = true;
      navigate(`/report/${qrToken}`);
    };

    // The scanner library is large, so it is only loaded on this page.
    // "environment" means the back camera.
    const starting = import('html5-qrcode').then(({ Html5Qrcode }) => {
      if (finished) return null; // left the page before it loaded

      const scanner = new Html5Qrcode('qr-reader');
      return scanner
        .start(
          { facingMode: 'environment' },
          { fps: 10, qrbox: { width: 230, height: 230 } },
          handleScan,
          () => {}
        )
        .then(() => scanner);
    });

    starting.catch(() => {
      if (!finished) {
        setError(
          'We could not open your camera. Please allow camera access and refresh the page, or scan the code with your normal phone camera.'
        );
      }
    });

    // Turn the camera off when leaving the page
    return () => {
      finished = true;
      starting.then((scanner) => scanner?.stop()).catch(() => {});
    };
  }, [navigate]);

  return (
    <div className="scan-screen">
      <div className="scan-container">
        <h1>Scan QR Code</h1>
        <p>
          Point your camera at the QR code on your building or flat.
        </p>

        {error && <p className="error-message">{error}</p>}

        <div id="qr-reader"></div>

        <button onClick={() => navigate('/home')}>
          Back to Home
        </button>
      </div>
    </div>
  );
}

export default ScanQR;
