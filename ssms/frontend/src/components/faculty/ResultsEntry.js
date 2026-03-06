// ============================================================
// RESULTS ENTRY (Faculty / Admin)
// Enter internal + external marks for any student
// ============================================================
import React, { useEffect, useState } from 'react';
import { getAllStudents, getSubjects, saveResult, getStudentResults } from '../../utils/api';

export default function ResultsEntry() {
  const [students, setStudents] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [form,     setForm]     = useState({
    student_id: '', subject_id: '', semester: 5,
    internal_marks: '', external_marks: '',
    max_internal: 40, max_external: 60,
  });
  const [calcPreview, setCalcPreview] = useState(null);
  const [msg,         setMsg]         = useState('');
  const [studentRes,  setStudentRes]  = useState(null);

  useEffect(() => {
    getAllStudents().then(r => setStudents(r.data || [])).catch(console.error);
    getSubjects().then(r => setSubjects(r.data || [])).catch(console.error);
  }, []);

  const set = (k, v) => {
    setForm(f => {
      const next = { ...f, [k]: v };
      // Live preview calculation
      if (next.internal_marks !== '' && next.external_marks !== '') {
        const total = Number(next.internal_marks) + Number(next.external_marks);
        const max   = Number(next.max_internal)   + Number(next.max_external);
        const gpa   = parseFloat(((total / max) * 10).toFixed(2));
        const grade = gpa >= 9 ? 'O' : gpa >= 8 ? 'A+' : gpa >= 7 ? 'A' : gpa >= 6 ? 'B+' : gpa >= 5 ? 'B' : 'F';
        setCalcPreview({ total, max, gpa, grade, pct: ((total / max) * 100).toFixed(1), status: total >= max * 0.5 ? 'Pass' : 'Fail' });
      } else {
        setCalcPreview(null);
      }
      return next;
    });
  };

  async function handleSave(e) {
    e.preventDefault();
    setMsg('');
    try {
      await saveResult({
        student_id:     form.student_id,
        subject_id:     form.subject_id,
        semester:       form.semester,
        internal_marks: form.internal_marks,
        external_marks: form.external_marks,
        max_internal:   form.max_internal,
        max_external:   form.max_external,
      });
      setMsg('✅ Result saved successfully!');
    } catch (err) {
      setMsg('❌ ' + (err.response?.data?.message || 'Error saving.'));
    }
  }

  async function loadResults() {
    if (!form.student_id) return;
    const r = await getStudentResults(form.student_id);
    setStudentRes(r.data);
  }

  return (
    <div>
      <div className="page-header">
        <h1>📝 Manage Results</h1>
        <p>Enter and update semester marks for students</p>
      </div>

      <div className="grid-2" style={{ gap: '1.5rem', alignItems: 'start' }}>
        <div className="card">
          <div className="card-title">Enter Marks</div>
          {msg && <div className={`alert ${msg.startsWith('✅') ? 'alert-success' : 'alert-danger'}`}>{msg}</div>}
          <form onSubmit={handleSave}>
            <div className="form-group">
              <label>Student *</label>
              <select className="form-control" value={form.student_id} onChange={e => { set('student_id', e.target.value); setStudentRes(null); }} required>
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
            <div className="form-group">
              <label>Semester</label>
              <select className="form-control" value={form.semester} onChange={e => set('semester', e.target.value)}>
                {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>Semester {s}</option>)}
              </select>
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label>Internal Marks (Max {form.max_internal})</label>
                <input className="form-control" type="number" min={0} max={form.max_internal}
                  value={form.internal_marks} onChange={e => set('internal_marks', e.target.value)} required />
              </div>
              <div className="form-group">
                <label>External Marks (Max {form.max_external})</label>
                <input className="form-control" type="number" min={0} max={form.max_external}
                  value={form.external_marks} onChange={e => set('external_marks', e.target.value)} required />
              </div>
            </div>

            {/* Live calculation preview */}
            {calcPreview && (
              <div className={`alert ${calcPreview.status === 'Pass' ? 'alert-success' : 'alert-danger'}`}>
                <div>
                  Total: <strong>{calcPreview.total}/{calcPreview.max}</strong> &nbsp;·&nbsp;
                  Percentage: <strong>{calcPreview.pct}%</strong> &nbsp;·&nbsp;
                  GPA: <strong>{calcPreview.gpa}</strong> &nbsp;·&nbsp;
                  Grade: <strong>{calcPreview.grade}</strong> &nbsp;·&nbsp;
                  <strong>{calcPreview.status}</strong>
                </div>
              </div>
            )}

            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button className="btn btn-primary" style={{ flex: 1 }}>Save Result</button>
              <button type="button" className="btn btn-outline" onClick={loadResults}>View Student</button>
            </div>
          </form>
        </div>

        <div>
          {studentRes ? (
            <div className="card">
              <div className="card-title">
                Results &nbsp;<span className="badge badge-primary">CGPA: {studentRes.cgpa}</span>
              </div>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr><th>Subject</th><th>Int</th><th>Ext</th><th>Total</th><th>GPA</th><th>Status</th></tr>
                  </thead>
                  <tbody>
                    {studentRes.results.map(r => (
                      <tr key={r.id}>
                        <td className="mono">{r.code}</td>
                        <td>{r.internal_marks}</td>
                        <td>{r.external_marks}</td>
                        <td style={{ fontWeight: 700 }}>{parseFloat(r.internal_marks) + parseFloat(r.external_marks)}</td>
                        <td style={{ color: '#4f46e5', fontWeight: 700 }}>{r.grade_points}</td>
                        <td><span className={`badge badge-${r.status === 'Pass' ? 'success' : 'danger'}`}>{r.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="card" style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>
              <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📝</div>
              Select a student and click "View Student" to see their results.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
