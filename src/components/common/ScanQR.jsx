
import { useEffect } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { useNavigate } from 'react-router-dom';
import './ScanQR.css';

function ScanQR() {
  const navigate = useNavigate();

  useEffect(() => {
    const scanner = new Html5QrcodeScanner(
      'qr-reader',
      {
        fps: 10,
        qrbox: { width: 250, height: 250 },
        rememberLastUsedCamera: true,
      },
      false
    );

    scanner.render(
      (decodedText) => {
        try {
          const scannedUrl = new URL(decodedText);

          if (
            scannedUrl.origin === window.location.origin &&
            scannedUrl.pathname.startsWith('/report/')
          ) {
            scanner.clear();
            navigate(
              scannedUrl.pathname + scannedUrl.search + scannedUrl.hash
            );
          } else {
            alert('This is not a valid PowerCare facility QR code.');
          }
        } catch {
          alert('Invalid QR code. Please scan a valid facility QR code.');
        }
      },
      () => {}
    );

    return () => {
      scanner.clear().catch(() => {});
    };
  }, [navigate]);

  return (
    <div className="scan-screen">
      <div className="scan-container">
        <h1>Scan Facility QR Code</h1>
        <p>
          Point your camera at your estate or facility QR code
          to begin reporting an electrical fault.
        </p>

        <div id="qr-reader"></div>

        <button onClick={() => navigate('/home')}>
          Back to Home
        </button>
      </div>
    </div>
  );
}

export default ScanQR;
