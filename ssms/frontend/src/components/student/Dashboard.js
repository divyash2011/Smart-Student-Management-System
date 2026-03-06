// ============================================================
// STUDENT DASHBOARD
// Summary cards + attendance + quick stats
// ============================================================
import React, { useEffect, useState } from 'react';
import { useAuth }            from '../../context/AuthContext';
import { getMyProfile, getMyAttendance, getMyResults } from '../../utils/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, Cell, ResponsiveContainer } from 'recharts';
import { Link } from 'react-router-dom';

export default function StudentDashboard() {
  const { user }              = useAuth();
  const [profile, setProfile] = useState(null);
  const [attData, setAttData] = useState(null);
  const [results, setResults] = useState([]);

  useEffect(() => {
    getMyProfile().then(r => setProfile(r.data)).catch(console.error);
    getMyAttendance().then(r => setAttData(r.data)).catch(console.error);
    getMyResults().then(r => setResults(r.data.results || [])).catch(console.error);
  }, []);

  const shortages = attData?.subjects?.filter(s => s.analysis.shortage) || [];
  const cgpa = results.length > 0
    ? (results.reduce((s, r) => s + parseFloat(r.grade_points) * (r.credits || 3), 0) /
       results.reduce((s, r) => s + (r.credits || 3), 0)).toFixed(2)
    : '—';

  const chartData = attData?.subjects?.map(s => ({
    name: s.subject_code,
    percent: s.analysis.percent,
  })) || [];

  return (
    <div>
      <div className="page-header">
        <h1>Welcome, {user?.name?.split(' ')[1] || user?.name} 👋</h1>
        {profile && (
          <p>{profile.register_number} · {profile.department_name} · Year {profile.year}, Semester {profile.semester}</p>
        )}
      </div>

      {/* Shortage alerts */}
      {shortages.length > 0 && (
        <div className="alert alert-warn" style={{ marginBottom: '1.5rem' }}>
          <span>⚠️</span>
          <div>
            <strong>Attendance Shortage Alert!</strong> You have shortage in {shortages.length} subject(s): {shortages.map(s => s.subject_code).join(', ')}
            <Link to="/student/attendance" style={{ color: '#92400e', marginLeft: '0.5rem', fontWeight: 700 }}>View details →</Link>
          </div>
        </div>
      )}

      {/* Summary cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#eef2ff' }}>📊</div>
          <div>
            <div className="value" style={{ color: (attData?.overall?.percent || 0) >= 75 ? '#10b981' : '#ef4444' }}>
              {attData?.overall?.percent || '—'}%
            </div>
            <div className="label">Overall Attendance</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#d1fae5' }}>🎯</div>
          <div>
            <div className="value" style={{ color: '#4f46e5' }}>{cgpa}</div>
            <div className="label">Current CGPA</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: shortages.length > 0 ? '#fee2e2' : '#d1fae5' }}>
            {shortages.length > 0 ? '⚠️' : '✅'}
          </div>
          <div>
            <div className="value" style={{ color: shortages.length > 0 ? '#ef4444' : '#10b981' }}>
              {shortages.length}
            </div>
            <div className="label">Shortage Subjects</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fef3c7' }}>📚</div>
          <div>
            <div className="value">{attData?.subjects?.length || 0}</div>
            <div className="label">Enrolled Subjects</div>
          </div>
        </div>
      </div>

      {/* Attendance Chart */}
      {chartData.length > 0 && (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <div className="flex-between mb-2">
            <div className="card-title" style={{ margin: 0 }}>Attendance Overview</div>
            <Link to="/student/attendance" className="btn btn-outline btn-sm">View All →</Link>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData} margin={{ top: 5, right: 20, left: -10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} tickFormatter={v => `${v}%`} />
              <Tooltip formatter={v => [`${v}%`, 'Attendance']} />
              <ReferenceLine y={75} stroke="#ef4444" strokeDasharray="4 4" />
              <Bar dataKey="percent" radius={[4, 4, 0, 0]}>
                {chartData.map((d, i) => (
                  <Cell key={i} fill={d.percent >= 75 ? '#10b981' : '#ef4444'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Quick links */}
      <div className="grid-2">
        <Link to="/student/results" style={{ textDecoration: 'none' }}>
          <div className="card" style={{ cursor: 'pointer', transition: 'box-shadow 0.2s' }}
            onMouseOver={e => e.currentTarget.style.boxShadow = '0 4px 20px rgba(79,70,229,0.15)'}
            onMouseOut={e  => e.currentTarget.style.boxShadow = ''}
          >
            <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🎓</div>
            <div style={{ fontWeight: 700, fontSize: '1rem' }}>Semester Results</div>
            <div className="text-muted mt-1">View marks, GPA, and pass/fail status</div>
          </div>
        </Link>
        <Link to="/student/certificates" style={{ textDecoration: 'none' }}>
          <div className="card" style={{ cursor: 'pointer', transition: 'box-shadow 0.2s' }}
            onMouseOver={e => e.currentTarget.style.boxShadow = '0 4px 20px rgba(79,70,229,0.15)'}
            onMouseOut={e  => e.currentTarget.style.boxShadow = ''}
          >
            <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🏆</div>
            <div style={{ fontWeight: 700, fontSize: '1rem' }}>Certificates</div>
            <div className="text-muted mt-1">Upload and store your achievements</div>
          </div>
        </Link>
      </div>
    </div>
  );
}
