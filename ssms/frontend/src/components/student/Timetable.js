// ============================================================
// TIMETABLE MODULE
// Daily and weekly views with hour-wise subject display
// ============================================================
import React, { useEffect, useState } from 'react';
import { getTimetable } from '../../utils/api';

const DAYS  = ['Monday','Tuesday','Wednesday','Thursday','Friday'];
const HOURS = [
  { num: 1, time: '9:00 – 10:00' },
  { num: 2, time: '10:00 – 11:00' },
  { num: 3, time: '11:00 – 12:00' },
  { num: 4, time: '1:00 – 2:00' },
  { num: 5, time: '2:00 – 3:00' },
];

// Distinct color per subject code
const COLORS = ['#4f46e5','#0d9488','#f59e0b','#ef4444','#8b5cf6','#06b6d4'];
const subjectColor = (code) => {
  let hash = 0;
  for (const c of code) hash = c.charCodeAt(0) + hash * 31;
  return COLORS[Math.abs(hash) % COLORS.length];
};

export default function Timetable() {
  const [byDay,  setByDay]  = useState({});
  const [view,   setView]   = useState('weekly');  // 'weekly' | 'daily'
  const [today,  setToday]  = useState('Monday');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
    const d    = days[new Date().getDay()];
    if (DAYS.includes(d)) setToday(d);

    getTimetable()
      .then(r => setByDay(r.data.byDay || {}))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  // Look up a cell in the timetable
  const getCell = (day, hour) => {
    const entries = byDay[day] || [];
    return entries.find(e => e.hour_number === hour) || null;
  };

  const displayDays = view === 'daily' ? [today] : DAYS;

  return (
    <div>
      <div className="page-header">
        <div className="flex-between">
          <div>
            <h1>📅 Timetable</h1>
            <p>Hour-wise class schedule with subject and faculty details</p>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              className={`btn ${view === 'weekly' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setView('weekly')}
            >
              Weekly View
            </button>
            <button
              className={`btn ${view === 'daily' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setView('daily')}
            >
              Today
            </button>
          </div>
        </div>
      </div>

      {view === 'daily' && (
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
          {DAYS.map(d => (
            <button key={d}
              className={`btn btn-sm ${today === d ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setToday(d)}
            >
              {d}
            </button>
          ))}
        </div>
      )}

      <div className="card">
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem', minWidth: 600 }}>
            <thead>
              <tr>
                <th style={{ width: 110, background: '#3730a3', color: '#fff', padding: '0.75rem', textAlign: 'center' }}>Hour / Time</th>
                {displayDays.map(d => (
                  <th key={d} style={{ background: '#3730a3', color: '#fff', padding: '0.75rem', textAlign: 'center', minWidth: 130 }}>
                    {d}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {HOURS.map((h, hi) => (
                <tr key={h.num} style={{ background: hi % 2 === 0 ? '#fff' : '#f8fafc' }}>
                  <td style={{ padding: '0.5rem 0.75rem', textAlign: 'center', borderRight: '1px solid #e2e8f0' }}>
                    <div style={{ fontWeight: 700, fontSize: '0.78rem', color: '#4f46e5' }}>H{h.num}</div>
                    <div style={{ fontSize: '0.68rem', color: '#64748b' }}>{h.time}</div>
                  </td>
                  {displayDays.map(d => {
                    const cell = getCell(d, h.num);
                    return (
                      <td key={d} style={{ padding: '0.5rem', borderRight: '1px solid #e2e8f0', verticalAlign: 'top', minHeight: 60 }}>
                        {cell ? (
                          <div style={{
                            background: subjectColor(cell.code) + '18',
                            borderLeft: `3px solid ${subjectColor(cell.code)}`,
                            padding: '0.4rem 0.6rem',
                            borderRadius: '6px',
                          }}>
                            <div style={{ fontWeight: 700, color: subjectColor(cell.code), fontSize: '0.75rem' }}>
                              {cell.code}
                            </div>
                            <div style={{ fontSize: '0.72rem', color: '#334155', lineHeight: 1.4 }}>
                              {cell.subject_name}
                            </div>
                            {cell.faculty_name && (
                              <div style={{ fontSize: '0.67rem', color: '#64748b', marginTop: 2 }}>
                                {cell.faculty_name}
                              </div>
                            )}
                            {cell.room && (
                              <div style={{ fontSize: '0.65rem', color: '#94a3b8' }}>{cell.room}</div>
                            )}
                          </div>
                        ) : (
                          <div style={{ color: '#cbd5e1', fontSize: '0.72rem', textAlign: 'center', padding: '0.5rem' }}>—</div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Legend */}
      <div style={{ marginTop: '1rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
        {Object.values(
          Object.values(byDay).flat().reduce((acc, e) => {
            acc[e.code] = e; return acc;
          }, {})
        ).map(e => (
          <div key={e.code} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.78rem' }}>
            <div style={{ width: 10, height: 10, borderRadius: 2, background: subjectColor(e.code) }} />
            <span style={{ fontWeight: 600 }}>{e.code}</span>
            <span style={{ color: '#64748b' }}>{e.subject_name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
