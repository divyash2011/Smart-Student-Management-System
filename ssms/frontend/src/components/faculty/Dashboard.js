// ============================================================
// FACULTY DASHBOARD
// ============================================================
import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getAllStudents, getAllAttendance } from '../../utils/api';
import { Link } from 'react-router-dom';

export default function FacultyDashboard() {
  const { user }              = useAuth();
  const [students, setStudents] = useState([]);
  const [attSummary, setAtt]  = useState([]);

  useEffect(() => {
    getAllStudents().then(r => setStudents(r.data || [])).catch(console.error);
    getAllAttendance().then(r => setAtt(r.data || [])).catch(console.error);
  }, []);

  const lowAtt = attSummary.filter(s => s.overall_percent < 75 && s.overall_percent > 0);

  return (
    <div>
      <div className="page-header">
        <h1>Welcome, {user?.name} 👋</h1>
        <p>Faculty Portal — Student academic monitoring</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#eef2ff' }}>👥</div>
          <div><div className="value">{students.length}</div><div className="label">Total Students</div></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fee2e2' }}>⚠️</div>
          <div>
            <div className="value" style={{ color: '#ef4444' }}>{lowAtt.length}</div>
            <div className="label">Low Attendance Students</div>
          </div>
        </div>
      </div>

      {lowAtt.length > 0 && (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <div className="card-title" style={{ color: '#ef4444' }}>⚠️ Attendance Shortage Students</div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Register No.</th><th>Name</th><th>Attendance</th></tr>
              </thead>
              <tbody>
                {lowAtt.map(s => (
                  <tr key={s.student_id}>
                    <td className="mono">{s.register_number}</td>
                    <td style={{ fontWeight: 600 }}>{s.student_name}</td>
                    <td style={{ color: '#ef4444', fontWeight: 700 }}>{s.overall_percent}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="grid-2">
        <Link to="/faculty/attendance" style={{ textDecoration: 'none' }}>
          <div className="card" style={{ cursor: 'pointer' }}>
            <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📊</div>
            <div style={{ fontWeight: 700 }}>Update Attendance</div>
            <div className="text-muted mt-1">Manage subject-wise attendance</div>
          </div>
        </Link>
        <Link to="/faculty/results" style={{ textDecoration: 'none' }}>
          <div className="card" style={{ cursor: 'pointer' }}>
            <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📝</div>
            <div style={{ fontWeight: 700 }}>Enter Results</div>
            <div className="text-muted mt-1">Add internal and external marks</div>
          </div>
        </Link>
      </div>
    </div>
  );
}
