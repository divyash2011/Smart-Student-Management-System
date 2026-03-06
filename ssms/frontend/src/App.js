// ============================================================
// APP.JS - Main routing and layout
// ============================================================
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import './styles/global.css';

import { AuthProvider, useAuth } from './context/AuthContext';
import Sidebar from './components/shared/Sidebar';

// Pages
import LoginPage from './pages/LoginPage';

// Student
import StudentDashboard  from './components/student/Dashboard';
import StudentProfile    from './components/student/Profile';
import StudentAttendance from './components/student/Attendance';
import StudentResults    from './components/student/Results';
import Timetable         from './components/student/Timetable';
import Certificates      from './components/student/Certificates';

// Admin
import AdminDashboard    from './components/admin/Dashboard';
import RegisterUser      from './components/admin/RegisterUser';

// Faculty
import FacultyDashboard  from './components/faculty/Dashboard';
import AttendanceUpdate  from './components/faculty/AttendanceUpdate';
import ResultsEntry      from './components/faculty/ResultsEntry';

// ---- Protected Route Wrapper ----
function ProtectedLayout({ allowedRoles }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-center"><div className="spinner" /></div>;
  if (!user)   return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to="/login" replace />;
  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <Routes>
          {allowedRoles.includes('student') && <>
            <Route index                element={<StudentDashboard />} />
            <Route path="profile"       element={<StudentProfile />} />
            <Route path="attendance"    element={<StudentAttendance />} />
            <Route path="results"       element={<StudentResults />} />
            <Route path="timetable"     element={<Timetable />} />
            <Route path="certificates"  element={<Certificates />} />
          </>}
          {allowedRoles.includes('admin') && <>
            <Route index                element={<AdminDashboard />} />
            <Route path="students"      element={<div><div className="page-header"><h1>All Students</h1></div><AdminDashboard /></div>} />
            <Route path="attendance"    element={<AttendanceUpdate />} />
            <Route path="results"       element={<ResultsEntry />} />
            <Route path="timetable"     element={<Timetable />} />
            <Route path="register"      element={<RegisterUser />} />
          </>}
          {allowedRoles.includes('faculty') && <>
            <Route index                element={<FacultyDashboard />} />
            <Route path="students"      element={<div className="card">Student list loading...</div>} />
            <Route path="attendance"    element={<AttendanceUpdate />} />
            <Route path="results"       element={<ResultsEntry />} />
            <Route path="timetable"     element={<Timetable />} />
          </>}
        </Routes>
      </main>
    </div>
  );
}

// ---- Auto-redirect if logged in ----
function HomeRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'admin')   return <Navigate to="/admin"   replace />;
  if (user.role === 'faculty') return <Navigate to="/faculty" replace />;
  return <Navigate to="/student" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/"        element={<HomeRedirect />} />
          <Route path="/login"   element={<LoginPage />} />
          <Route path="/student/*" element={<ProtectedLayout allowedRoles={['student']} />} />
          <Route path="/admin/*"   element={<ProtectedLayout allowedRoles={['admin']} />} />
          <Route path="/faculty/*" element={<ProtectedLayout allowedRoles={['faculty']} />} />
          <Route path="*"        element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
