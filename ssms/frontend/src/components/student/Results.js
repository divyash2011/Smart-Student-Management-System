// ============================================================
// RESULTS MODULE - Student View
// Shows semester marks, GPA, Pass/Fail
// ============================================================
import React, { useEffect, useState } from 'react';
import { getMyResults } from '../../utils/api';
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  PolarRadiusAxis, ResponsiveContainer, Tooltip,
} from 'recharts';

export default function StudentResults() {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyResults()
      .then(r => setData(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;
  if (!data)   return <div className="card">No results found.</div>;

  const { results, cgpa } = data;

  const passed = results.filter(r => r.status === 'Pass').length;
  const failed = results.filter(r => r.status === 'Fail').length;
  const avgPct = results.length > 0
    ? (results.reduce((s, r) => s + (parseFloat(r.internal_marks) + parseFloat(r.external_marks)), 0) / results.length).toFixed(1)
    : 0;

  const radarData = results.map(r => ({
    subject: r.code,
    score: parseFloat(r.grade_points) * 10, // convert to 0-100
  }));

  return (
    <div>
      <div className="page-header">
        <h1>🎓 Semester Results</h1>
        <p>Internal marks, external marks, GPA, and pass/fail status</p>
      </div>

      {/* Summary Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#eef2ff', fontSize: '1.4rem' }}>🎯</div>
          <div>
            <div className="value" style={{ color: '#4f46e5' }}>{cgpa}</div>
            <div className="label">CGPA (10-point)</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#d1fae5' }}>✅</div>
          <div>
            <div className="value" style={{ color: '#10b981' }}>{passed}</div>
            <div className="label">Subjects Passed</div>
          </div>
        </div>
        {failed > 0 && (
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#fee2e2' }}>❌</div>
            <div>
              <div className="value" style={{ color: '#ef4444' }}>{failed}</div>
              <div className="label">Subjects Failed</div>
            </div>
          </div>
        )}
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fef3c7' }}>📊</div>
          <div>
            <div className="value">{avgPct}</div>
            <div className="label">Avg Total Marks</div>
          </div>
        </div>
      </div>

      {/* Radar chart for visual performance */}
      {radarData.length > 0 && (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <div className="card-title">Performance Radar</div>
          <ResponsiveContainer width="100%" height={280}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#e2e8f0" />
              <PolarAngleAxis dataKey="subject" tick={{ fontSize: 12 }} />
              <PolarRadiusAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
              <Radar dataKey="score" stroke="#4f46e5" fill="#4f46e5" fillOpacity={0.2} />
              <Tooltip formatter={v => [`${(v / 10).toFixed(1)} GPA`, 'Score']} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Results Table */}
      <div className="card">
        <div className="card-title">Detailed Results — Semester {results[0]?.semester}</div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Subject</th>
                <th>Internal (40)</th>
                <th>External (60)</th>
                <th>Total (100)</th>
                <th>Percentage</th>
                <th>GPA</th>
                <th>Grade</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {results.map(r => {
                const total = parseFloat(r.internal_marks) + parseFloat(r.external_marks);
                const pct   = ((total / (parseFloat(r.max_internal) + parseFloat(r.max_external))) * 100).toFixed(1);
                const gpa   = parseFloat(r.grade_points);
                const grade = gpa >= 9 ? 'O' : gpa >= 8 ? 'A+' : gpa >= 7 ? 'A' : gpa >= 6 ? 'B+' : gpa >= 5 ? 'B' : 'F';
                return (
                  <tr key={r.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{r.subject_name}</div>
                      <div className="mono text-muted">{r.code}</div>
                    </td>
                    <td>{r.internal_marks}</td>
                    <td>{r.external_marks}</td>
                    <td style={{ fontWeight: 700 }}>{total}</td>
                    <td>{pct}%</td>
                    <td>
                      <span style={{ fontWeight: 700, color: '#4f46e5', fontFamily: 'DM Mono' }}>
                        {r.grade_points}
                      </span>
                    </td>
                    <td>
                      <span className={`badge badge-${grade === 'F' ? 'danger' : grade === 'O' || grade === 'A+' ? 'teal' : 'primary'}`}>
                        {grade}
                      </span>
                    </td>
                    <td>
                      <span className={`badge badge-${r.status === 'Pass' ? 'success' : 'danger'}`}>
                        {r.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* GPA Scale Reference */}
        <div style={{ marginTop: '1rem', padding: '0.75rem', background: '#f8fafc', borderRadius: '8px', fontSize: '0.78rem', color: '#64748b' }}>
          <strong>GPA Scale (10-point):</strong> O ≥ 9.0 | A+ ≥ 8.0 | A ≥ 7.0 | B+ ≥ 6.0 | B ≥ 5.0 | F &lt; 5.0 &nbsp;·&nbsp;
          <strong>Formula:</strong> GPA = (Total Obtained / Total Max) × 10 &nbsp;·&nbsp;
          <strong>Pass condition:</strong> ≥ 50% of max marks
        </div>
      </div>
    </div>
  );
}
