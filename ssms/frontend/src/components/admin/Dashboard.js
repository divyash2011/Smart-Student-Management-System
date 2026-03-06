// ============================================================
// ADMIN DASHBOARD
// System overview: students, attendance, results
// ============================================================
import React, { useEffect, useState } from 'react';
import {
  getAdminStats, getAllStudents, getAllAttendance
} from '../../utils/api';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  Cell, ResponsiveContainer, PieChart, Pie, Legend,
} from 'recharts';
import { Link } from 'react-router-dom';

export default function AdminDashboard() {
  const [stats,    setStats]    = useState(null);
  const [students, setStudents] = useState([]);
  const [attSum,   setAttSum]   = useState([]);

  useEffect(() => {
    getAdminStats().then(r => setStats(r.data)).catch(console.error);
    getAllStudents().then(r => setStudents(r.data || [])).catch(console.error);
    getAllAttendance().then(r => setAttSum(r.data || [])).catch(console.error);
  }, []);

  const safeCount    = attSum.filter(s => s.overall_percent >= 75).length;
  const shortageCount = attSum.filter(s => s.overall_percent < 75 && s.overall_percent > 0).length;

  const pieData = [
    { name: 'Above 75%', value: safeCount,     fill: '#10b981' },
    { name: 'Below 75%', value: shortageCount, fill: '#ef4444' },
  ];

  const barData = attSum.slice(0, 10).map(s => ({
    name: s.register_number,
    percent: s.overall_percent,
  }));

  return (
    <div>
      <div className="page-header">
        <h1>🏠 Admin Dashboard</h1>
        <p>System overview and academic monitoring</p>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#eef2ff' }}>👥</div>
          <div>
            <div className="value">{stats?.totalStudents ?? '...'}</div>
            <div className="label">Total Students</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#d1fae5' }}>👩‍🏫</div>
          <div>
            <div className="value">{stats?.totalFaculty ?? '...'}</div>
            <div className="label">Faculty Members</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fef3c7' }}>📚</div>
          <div>
            <div className="value">{stats?.totalSubjects ?? '...'}</div>
            <div className="label">Subjects</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fee2e2' }}>⚠️</div>
          <div>
            <div className="value" style={{ color: '#ef4444' }}>{stats?.studentsLowAttendance ?? '...'}</div>
            <div className="label">Students with Low Attendance</div>
          </div>
        </div>
      </div>

      <div className="grid-2" style={{ gap: '1.5rem' }}>
        {/* Attendance Distribution Pie */}
        <div className="card">
          <div className="card-title">Attendance Distribution</div>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, value }) => `${name}: ${value}`}>
                {pieData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Attendance Bar */}
        <div className="card">
          <div className="card-title">Student Attendance % (Top 10)</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={barData} margin={{ left: -15 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 10 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
              <Tooltip formatter={v => [`${v}%`, 'Attendance']} />
              <Bar dataKey="percent" radius={[4, 4, 0, 0]}>
                {barData.map((d, i) => (
                  <Cell key={i} fill={d.percent >= 75 ? '#10b981' : '#ef4444'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Students Table */}
      <div className="card" style={{ marginTop: '1.5rem' }}>
        <div className="flex-between mb-2">
          <div className="card-title" style={{ margin: 0 }}>All Students</div>
          <Link to="/admin/register" className="btn btn-primary btn-sm">+ Add Student</Link>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Register No.</th>
                <th>Name</th>
                <th>Department</th>
                <th>Year / Sem</th>
                <th>Attendance</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {students.map(s => {
                const att = attSum.find(a => a.student_id === s.id);
                const pct = att?.overall_percent || 0;
                return (
                  <tr key={s.id}>
                    <td className="mono">{s.register_number}</td>
                    <td style={{ fontWeight: 600 }}>{s.name}</td>
                    <td className="text-muted">{s.department}</td>
                    <td>Y{s.year} S{s.semester}</td>
                    <td>
                      <span style={{ fontWeight: 700, color: pct >= 75 ? '#10b981' : '#ef4444' }}>
                        {pct}%
                      </span>
                    </td>
                    <td>
                      <Link to={`/admin/students/${s.id}`} className="btn btn-outline btn-sm">View</Link>
                    </td>
                  </tr>
                );
              })}
              {students.length === 0 && (
                <tr><td colSpan={6} className="text-center text-muted">No students found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
