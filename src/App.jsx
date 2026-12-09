
import { Routes, Route, Link } from 'react-router-dom';
import Splash from './components/common/Splash';
import Home from './components/common/Home';
import ScanQR from './components/common/ScanQR';
import ReportFault from './pages/resident/ReportFault';

// Temporary component for screens we haven't built yet
function PagePlaceholder({ title, description }) {
  return (
    <div>
      <h1>{title}</h1>
      <p>{description}</p>
      <Link to="/">Back to Home</Link>
    </div>
  );
}

function App() {
  return (
    <Routes>
      {/* Normal website entry */}
      <Route path="/" element={<Splash />} />
      <Route path="/home" element={<Home />} />

      {/* Staff authentication */}
      <Route
        path="/login"
        element={<PagePlaceholder title="Staff Login" />}
      />

      <Route
        path="/activate"
        element={<PagePlaceholder title="Activate Account" />}
      />

      <Route
        path="/forgot-password"
        element={<PagePlaceholder title="Forgot Password" />}
      />

      <Route
        path="/reset-password"
        element={<PagePlaceholder title="Reset Password" />}
      />

      {/* Resident pages */}
      <Route path="/scan-qr" element={<ScanQR />} />
      <Route path="/report/:qrToken" element={<ReportFault />} />

      <Route
        path="/track-report"
        element={<PagePlaceholder title="Track Your Report" />}
      />

      {/* Staff dashboards */}
      <Route
        path="/admin"
        element={<PagePlaceholder title="Admin Dashboard" />}
      />

      <Route
        path="/manager"
        element={<PagePlaceholder title="Manager Dashboard" />}
      />

      <Route
        path="/technician"
        element={<PagePlaceholder title="Technician Dashboard" />}
      />

      {/* Unknown routes */}
      <Route
        path="*"
        element={<PagePlaceholder title="404 - Page Not Found" />}
      />
    </Routes>
  );
}

export default App;
