// ============================================================
// ATTENDANCE MODULE - Student View
// Shows subject-wise attendance with shortage predictions
// ============================================================
import React, { useEffect, useState } from 'react';
import { getMyAttendance } from '../../utils/api';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ReferenceLine, ResponsiveContainer, Cell,
} from 'recharts';

export default function StudentAttendance() {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyAttendance()
      .then(r => setData(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;
  if (!data)   return <div className="card">No attendance data found.</div>;

  const { subjects, overall } = data;
  const chartData = subjects.map(s => ({
    name: s.subject_code,
    percent: s.analysis.percent,
  }));

  const shortageSubjects = subjects.filter(s => s.analysis.shortage);

  return (
    <div>
      <div className="page-header">
        <h1>📊 Attendance Tracker</h1>
        <p>Subject-wise attendance with 75% threshold monitoring</p>
      </div>

      {/* Overall Summary */}
      <div className="stats-grid" style={{ marginBottom: '1.5rem' }}>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#eef2ff' }}>📊</div>
          <div>
            <div className="value" style={{ color: overall.percent >= 75 ? '#10b981' : '#ef4444' }}>
              {overall.percent}%
            </div>
            <div className="label">Overall Attendance</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#d1fae5' }}>✅</div>
          <div>
            <div className="value">{overall.totalPresent}</div>
            <div className="label">Total Present</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#f8fafc' }}>📚</div>
          <div>
            <div className="value">{overall.totalClasses}</div>
            <div className="label">Total Classes</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fee2e2' }}>⚠️</div>
          <div>
            <div className="value" style={{ color: shortageSubjects.length > 0 ? '#ef4444' : '#10b981' }}>
              {shortageSubjects.length}
            </div>
            <div className="label">Shortage Subjects</div>
          </div>
        </div>
      </div>

      {/* Shortage Alerts */}
      {shortageSubjects.length > 0 && (
        <div style={{ marginBottom: '1.5rem' }}>
          {shortageSubjects.map(s => (
            <div key={s.subject_id} className="alert alert-warn">
              <span>⚠️</span>
              <div>
                <strong>{s.subject_name}</strong> ({s.subject_code}) — {s.analysis.message}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Bar Chart */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div className="card-title">Attendance Chart (75% Threshold)</div>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} tickFormatter={v => `${v}%`} />
            <Tooltip formatter={val => [`${val}%`, 'Attendance']} />
            <ReferenceLine y={75} stroke="#ef4444" strokeDasharray="4 4" label={{ value: '75%', fill: '#ef4444', fontSize: 11 }} />
            <Bar dataKey="percent" radius={[4, 4, 0, 0]}>
              {chartData.map((entry, i) => (
                <Cell key={i} fill={entry.percent >= 75 ? '#10b981' : '#ef4444'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Subject-wise Table */}
      <div className="card">
        <div className="card-title">Subject-wise Attendance</div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Subject</th>
                <th>Faculty</th>
                <th>Present</th>
                <th>Total</th>
                <th>Percentage</th>
                <th>Status / Action</th>
              </tr>
            </thead>
            <tbody>
              {subjects.map(s => (
                <tr key={s.subject_id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{s.subject_name}</div>
                    <div className="mono text-muted">{s.subject_code}</div>
                  </td>
                  <td className="text-muted">{s.faculty_name || '—'}</td>
                  <td>{s.present_classes}</td>
                  <td>{s.total_classes}</td>
                  <td>
                    <div style={{ fontWeight: 700, color: s.analysis.percent >= 75 ? '#10b981' : '#ef4444' }}>
                      {s.analysis.percent}%
                    </div>
                    <div className={`att-bar ${s.analysis.shortage ? 'att-shortage' : 'att-safe'}`}>
                      <div className="att-fill" style={{ width: `${Math.min(s.analysis.percent, 100)}%` }} />
                    </div>
                  </td>
                  <td>
                    {s.analysis.shortage ? (
                      <span className="badge badge-danger">
                        Need {s.analysis.classesNeeded} more classes
                      </span>
                    ) : (
                      <span className="badge badge-success">
                        Can miss {s.analysis.safeLeaveDays} class{s.analysis.safeLeaveDays !== 1 ? 'es' : ''}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
