// ============================================================
// REGISTER USER (Admin only)
// Create new student or faculty accounts
// ============================================================
import React, { useEffect, useState } from 'react';
import { registerUser, getDepartments } from '../../utils/api';

export default function RegisterUser() {
  const [form,    setForm]    = useState({
    name: '', email: '', password: '', role: 'student',
    register_number: '', department_id: '', year: 3, semester: 5,
    designation: '',
  });
  const [depts,   setDepts]   = useState([]);
  const [msg,     setMsg]     = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getDepartments().then(r => setDepts(r.data)).catch(console.error);
  }, []);

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));

  async function handleSubmit(e) {
    e.preventDefault();
    setMsg('');
    setLoading(true);
    try {
      await registerUser(form);
      setMsg('✅ Account created successfully!');
      setForm({ name:'',email:'',password:'',role:'student',register_number:'',department_id:'',year:3,semester:5,designation:'' });
    } catch (err) {
      setMsg('❌ ' + (err.response?.data?.message || 'Error creating account.'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1>➕ Add New User</h1>
        <p>Create student or faculty accounts</p>
      </div>

      <div className="card" style={{ maxWidth: 560 }}>
        {msg && (
          <div className={`alert ${msg.startsWith('✅') ? 'alert-success' : 'alert-danger'}`}>{msg}</div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Role *</label>
            <select className="form-control" value={form.role} onChange={e => set('role', e.target.value)}>
              <option value="student">Student</option>
              <option value="faculty">Faculty</option>
            </select>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label>Full Name *</label>
              <input className="form-control" placeholder="H. Jaieshwer"
                value={form.name} onChange={e => set('name', e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Email *</label>
              <input className="form-control" type="email" placeholder="user@ssms.edu"
                value={form.email} onChange={e => set('email', e.target.value)} required />
            </div>
          </div>

          <div className="form-group">
            <label>Password *</label>
            <input className="form-control" type="password" placeholder="Minimum 6 characters"
              value={form.password} onChange={e => set('password', e.target.value)} required minLength={6} />
          </div>

          <div className="form-group">
            <label>Department</label>
            <select className="form-control" value={form.department_id} onChange={e => set('department_id', e.target.value)}>
              <option value="">Select Department</option>
              {depts.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>

          {form.role === 'student' && (
            <>
              <div className="form-group">
                <label>Register Number *</label>
                <input className="form-control" placeholder="21MA1001"
                  value={form.register_number} onChange={e => set('register_number', e.target.value)} required />
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label>Year</label>
                  <select className="form-control" value={form.year} onChange={e => set('year', e.target.value)}>
                    {[1,2,3,4].map(y => <option key={y} value={y}>Year {y}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Semester</label>
                  <select className="form-control" value={form.semester} onChange={e => set('semester', e.target.value)}>
                    {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>Semester {s}</option>)}
                  </select>
                </div>
              </div>
            </>
          )}

          {form.role === 'faculty' && (
            <div className="form-group">
              <label>Designation</label>
              <input className="form-control" placeholder="e.g. Associate Professor"
                value={form.designation} onChange={e => set('designation', e.target.value)} />
            </div>
          )}

          <button className="btn btn-primary" disabled={loading} style={{ width: '100%', justifyContent: 'center' }}>
            {loading ? 'Creating...' : '✅ Create Account'}
          </button>
        </form>
      </div>
    </div>
  );
}
