// ============================================================
// LOGIN PAGE
// ============================================================
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [error,    setError]    = useState('');
  const [loading,  setLoading]  = useState(false);

  const { login } = useAuth();
  const navigate  = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password);
      // Redirect based on role
      if (user.role === 'admin')   navigate('/admin');
      else if (user.role === 'faculty') navigate('/faculty');
      else navigate('/student');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  }

  // Quick-fill demo credentials
  const fillCreds = (role) => {
    const creds = {
      admin:   { email: 'admin@ssms.edu',      password: 'admin123' },
      faculty: { email: 'priya@ssms.edu',       password: 'faculty123' },
      student: { email: 'jaieshwer@ssms.edu',   password: 'student123' },
    };
    setEmail(creds[role].email);
    setPassword(creds[role].password);
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <h1>📚 SSMS</h1>
        <p className="subtitle">Smart Student Management System<br />H. Jaieshwer · Department of Mathematics</p>

        {error && <div className="error">⚠️ {error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email Address</label>
            <input
              className="form-control" type="email"
              placeholder="Enter your email"
              value={email} onChange={e => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              className="form-control" type="password"
              placeholder="Enter your password"
              value={password} onChange={e => setPassword(e.target.value)}
              required
            />
          </div>
          <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '0.7rem' }} disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In →'}
          </button>
        </form>

        {/* Demo credential buttons */}
        <div style={{ marginTop: '1.5rem', padding: '1rem', background: '#f8fafc', borderRadius: '8px' }}>
          <p style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '0.6rem', fontWeight: 600 }}>DEMO CREDENTIALS</p>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {['admin','faculty','student'].map(role => (
              <button key={role} className="btn btn-outline btn-sm" onClick={() => fillCreds(role)}>
                {role.charAt(0).toUpperCase() + role.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
