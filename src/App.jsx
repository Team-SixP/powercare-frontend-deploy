
import { Routes, Route, Link } from 'react-router-dom';
import Splash from './components/common/Splash';
import Home from './components/common/Home';
import ScanQR from './components/common/ScanQR';
import ReportFault from './pages/resident/ReportFault';
import Login from './pages/auth/Login';
import Activate from './pages/auth/Activate';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';
import TrackReport from './pages/resident/TrackReport';
import ManagerDashboard from './pages/manager/ManagerDashboard';
import Incidents from './pages/manager/Incidents';
import IncidentDetails from './pages/manager/IncidentDetails';
import Reports from './pages/manager/Reports';
import ReportDetails from './pages/manager/ReportDetails';
import Alerts from './pages/manager/Alerts';
import QRCodes from './pages/manager/QRCodes';
import AdminDashboard from './pages/admin/AdminDashboard';
import StaffAccounts from './pages/admin/StaffAccounts';
import AddStaff from './pages/admin/AddStaff';
import EstateStaff from './pages/admin/EstateStaff';
import TechnicianJobs from './pages/technician/TechnicianJobs';
import TechnicianDashboard from './pages/technician/TechnicianDashboard';
import TechnicianJobDetails from './pages/technician/TechnicianJobDetails';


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
      <Route path="/scan" element={<ScanQR />} />

      {/* Staff authentication */}
      <Route path="/login" element={<Login />} />
      <Route path="/activate" element={<Activate />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* Resident pages */}
      
      <Route path="/report/:qrToken" element={<ReportFault />} />
      <Route path="/track-report" element={<TrackReport />} />

      <Route
        path="/track-report"
        element={<PagePlaceholder title="Track Your Report" />}
      />

      {/* Staff dashboards */}
      <Route path="/admin/dashboard" element={<AdminDashboard />} />
      <Route path="/admin/staff" element={<StaffAccounts />} />
      <Route path="/admin/staff/new" element={<AddStaff />} />
      <Route path="/admin/estates/:estateId" element={<EstateStaff />} />

      <Route path="/manager/dashboard" element={<ManagerDashboard />} />
      <Route path="/manager/incidents" element={<Incidents />} />
      <Route path="/manager/incidents/:incidentId" element={<IncidentDetails />} />
      <Route path="/manager/reports" element={<Reports />} />
      <Route path="/manager/reports/:reportId" element={<ReportDetails />} />
      <Route path="/manager/alerts" element={<Alerts />} />
      <Route path="/manager/qr-codes" element={<QRCodes />} />

      <Route path="/technician/dashboard" element={<TechnicianDashboard />} />
      <Route path="/technician/jobs" element={<TechnicianJobs />} />
      <Route path="/technician/jobs/:assignmentId" element={<TechnicianJobDetails />} />

      {/* Unknown routes */}
      <Route
        path="*"
        element={<PagePlaceholder title="404 - Page Not Found" />}
      />
    </Routes>
  );
}

export default App;
