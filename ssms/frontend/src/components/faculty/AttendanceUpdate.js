// ============================================================
// ATTENDANCE UPDATE (Faculty / Admin)
// Update attendance for any student-subject combination
// ============================================================
import React, { useEffect, useState } from 'react';
import { getAllStudents, getSubjects, updateAttendance, getStudentAttendance } from '../../utils/api';

export default function AttendanceUpdate() {
  const [students, setStudents] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [form,     setForm]     = useState({ student_id: '', subject_id: '', total_classes: '', present_classes: '' });
  const [result,   setResult]   = useState(null);
  const [msg,      setMsg]      = useState('');
  const [attView,  setAttView]  = useState(null);  // Student attendance view

  useEffect(() => {
    getAllStudents().then(r => setStudents(r.data || [])).catch(console.error);
    getSubjects().then(r => setSubjects(r.data || [])).catch(console.error);
  }, []);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  async function handleUpdate(e) {
    e.preventDefault();
    setMsg(''); setResult(null);
    try {
      const r = await updateAttendance({
        student_id:      form.student_id,
        subject_id:      form.subject_id,
        total_classes:   Number(form.total_classes),
        present_classes: Number(form.present_classes),
      });
      setResult(r.data.analysis);
      setMsg('✅ Attendance updated!');
    } catch (err) {
      setMsg('❌ ' + (err.response?.data?.message || 'Error updating.'));
    }
  }

  async function loadStudentAttendance() {
    if (!form.student_id) return;
    try {
      const r = await getStudentAttendance(form.student_id);
      setAttView(r.data);
    } catch { setMsg('Failed to load attendance.'); }
  }

  return (
    <div>
      <div className="page-header">
        <h1>📊 Manage Attendance</h1>
        <p>Update and view student attendance records</p>
      </div>

      <div className="grid-2" style={{ gap: '1.5rem', alignItems: 'start' }}>

        {/* Update Form */}
        <div className="card">
          <div className="card-title">Update Attendance</div>
          {msg && <div className={`alert ${msg.startsWith('✅') ? 'alert-success' : 'alert-danger'}`}>{msg}</div>}
          <form onSubmit={handleUpdate}>
            <div className="form-group">
              <label>Student *</label>
              <select className="form-control" value={form.student_id} onChange={e => { set('student_id', e.target.value); setAttView(null); }} required>
                <option value="">Select Student</option>
                {students.map(s => <option key={s.id} value={s.id}>{s.register_number} — {s.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Subject *</label>
              <select className="form-control" value={form.subject_id} onChange={e => set('subject_id', e.target.value)} required>
                <option value="">Select Subject</option>
                {subjects.map(s => <option key={s.id} value={s.id}>{s.code} — {s.name}</option>)}
              </select>
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label>Total Classes *</label>
                <input className="form-control" type="number" min={0}
                  value={form.total_classes} onChange={e => set('total_classes', e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Present Classes *</label>
                <input className="form-control" type="number" min={0}
                  value={form.present_classes} onChange={e => set('present_classes', e.target.value)} required />
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button className="btn btn-primary" style={{ flex: 1 }}>Save</button>
              <button type="button" className="btn btn-outline" onClick={loadStudentAttendance}>View Student</button>
            </div>
          </form>

          {/* Math Result */}
          {result && (
            <div className={`alert ${result.shortage ? 'alert-warn' : 'alert-success'} mt-2`}>
              <div>
                <strong>{result.percent}% attendance</strong><br />
                {result.message}
              </div>
            </div>
          )}
        </div>

        {/* Student attendance table */}
        <div>
          {attView ? (
            <div className="card">
              <div className="card-title">Student Attendance Summary</div>
              <div style={{ marginBottom: '0.75rem', color: '#64748b', fontSize: '0.85rem' }}>
                Overall: <strong style={{ color: attView.overall.percent >= 75 ? '#10b981' : '#ef4444' }}>
                  {attView.overall.percent}%
                </strong> ({attView.overall.totalPresent} / {attView.overall.totalClasses})
              </div>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr><th>Subject</th><th>Present</th><th>Total</th><th>%</th><th>Status</th></tr>
                  </thead>
                  <tbody>
                    {attView.subjects.map(s => (
                      <tr key={s.subject_id}>
                        <td><span className="mono">{s.subject_code}</span></td>
                        <td>{s.present_classes}</td>
                        <td>{s.total_classes}</td>
                        <td style={{ color: s.analysis.percent >= 75 ? '#10b981' : '#ef4444', fontWeight: 700 }}>
                          {s.analysis.percent}%
                        </td>
                        <td>
                          <span className={`badge badge-${s.analysis.shortage ? 'danger' : 'success'}`}>
                            {s.analysis.shortage ? `Need ${s.analysis.classesNeeded}` : 'Safe'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="card" style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>
              <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>👤</div>
              Select a student and click "View Student" to see their attendance summary.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
