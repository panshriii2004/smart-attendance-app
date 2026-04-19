import { useContext, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import { StudentProvider } from './context/StudentContext';
import { AuthProvider, AuthContext } from './context/AuthContext';

import ProfessorDashboard from './components/ProfessorDashboard';
import AdminDashboard from './components/AdminDashboard';
import AttendanceDashboard from './components/AttendanceDashboard';
import StudentForm from './components/StudentForm';
import AcademicDirectory from './components/AcademicDirectory';
import DailyRecord from './components/DailyRecord'; 
import { FolderOpen, LayoutDashboard, ShieldAlert, Link as LinkIcon, Check } from 'lucide-react';
import ManageMarks from './components/ManageMarks';
import AttendanceReport from './components/AttendanceReport';
import ProfessorRegistration from './components/ProfessorRegistration';
import StudentProfile from './components/StudentProfile';

// ✅ NEW: We are using the unified Login and Student Portal now!
import Login from './components/Login';
import StudentPortal from './components/StudentPortal';

// Standard protection (Must be logged in)
const ProtectedRoute = ({ children }) => {
  const { currentUser } = useContext(AuthContext);
  if (!currentUser) return <Navigate to="/login" replace />;
  return children;
};

// Admin-Only Protection (Must be logged in AND be an Admin)
const AdminRoute = ({ children }) => {
  const { currentUser } = useContext(AuthContext);
  if (!currentUser) return <Navigate to="/login" replace />;
  if (currentUser.role !== 'Admin') return <Navigate to="/" replace />; 
  return children;
};

const SmartHome = () => {
  const { currentUser } = useContext(AuthContext);
  if (currentUser?.role === 'Admin') {
    return <AdminDashboard />;
  }
  return <ProfessorDashboard />;
};

function NavigationBar() {
  const location = useLocation();
  const { currentUser } = useContext(AuthContext);
  
  const [copied, setCopied] = useState(false);
  
  // Hide the nav bar on the login page OR the public registration form OR the student portal
  if (!currentUser || location.pathname === '/login' || location.pathname.startsWith('/register') || location.pathname === '/student-portal') return null;

  const isActive = (path) => location.pathname === path ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600';

  const handleGenerateLink = () => {
    const now = Date.now();
    const expiryTime = now + 3600000; // 1 hour
    const baseUrl = window.location.origin;
    const shareableLink = `${baseUrl}/register/${expiryTime}`;

    navigator.clipboard.writeText(shareableLink).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 3000); 
    });
  };

  return (
    <nav className="fixed bottom-0 w-full bg-white border-t border-gray-200 flex justify-around items-center p-4 z-50 shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
      
      <Link to="/" className={`flex flex-col items-center font-semibold text-xs ${isActive('/')}`}>
        {currentUser.role === 'Admin' ? (
           <ShieldAlert size={24} className="mb-1" />
        ) : (
           <LayoutDashboard size={24} className="mb-1" />
        )}
        {currentUser.role === 'Admin' ? 'Admin' : 'Classes'}
      </Link>

      <button 
        onClick={handleGenerateLink} 
        className={`flex flex-col items-center font-semibold text-xs transition-colors ${copied ? 'text-green-500' : 'text-gray-400 hover:text-blue-600'}`}
      >
        {copied ? <Check size={24} className="mb-1" /> : <LinkIcon size={24} className="mb-1" />}
        {copied ? 'Copied!' : 'Share Link'}
      </button>

      {currentUser.role === 'Admin' && (
        <Link to="/directory" className={`flex flex-col items-center font-semibold text-xs ${isActive('/directory')}`}>
          <FolderOpen size={24} className="mb-1" />
          Directory
        </Link>
      )}
    </nav>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <StudentProvider>
        <Router>
         <div className="h-screen overflow-y-auto bg-gray-50 pb-20 font-sans">
            <Routes>
              
              {/* ✅ FIXED: Only one unified Login route! */}
              <Route path="/login" element={<Login />} />

              {/* ✅ FIXED: Exactly matches the navigate('/student-portal') link */}
              <Route path="/student-portal" element={<StudentPortal />} />

              <Route path="/" element={
                <ProtectedRoute><SmartHome /></ProtectedRoute>
              } />
              
              <Route path="/attendance/:branch/:semester/:subject" element={<AttendanceDashboard />} />
              
              <Route path="/history/:date" element={
                <ProtectedRoute><DailyRecord /></ProtectedRoute>
              } />
              
              <Route path="/directory/*" element={
                <AdminRoute><AcademicDirectory /></AdminRoute>
              } />
              
              <Route path="/marks/:branch/:semester/:subject" element={
                <ProtectedRoute><ManageMarks /></ProtectedRoute>
              } />

              <Route path="/register/:expiry" element={<StudentForm />} />
              <Route path="/register" element={<StudentForm />} />
              
              <Route path="/report/:branch/:semester/:subject" element={
                <ProtectedRoute><AttendanceReport /></ProtectedRoute>
              } />
              <Route path="/register-professor" element={<ProfessorRegistration />} />
              
              {/* Note: This is the profile that the Student Portal redirects to! */}
              <Route path="/student/:id" element={<StudentProfile />} />
              
            </Routes>
            <NavigationBar />
          </div>
        </Router>
      </StudentProvider>
    </AuthProvider>
  );
}