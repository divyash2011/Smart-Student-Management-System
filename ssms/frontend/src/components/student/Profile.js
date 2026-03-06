// ============================================================
// STUDENT PROFILE PAGE
// ============================================================
import React, { useEffect, useState } from 'react';
import { getMyProfile } from '../../utils/api';

export default function StudentProfile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyProfile().then(r => setProfile(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;
  if (!profile) return <div className="card">Profile not found.</div>;

  const initials = profile.name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();

  const FIELDS = [
    ['Register Number', profile.register_number, 'mono'],
    ['Department',      profile.department_name],
    ['Year',            `Year ${profile.year}`],
    ['Semester',        `Semester ${profile.semester}`],
    ['Phone',           profile.phone || '—'],
    ['Parent Name',     profile.parent_name || '—'],
  ];

  return (
    <div>
      <div className="page-header">
        <h1>👤 My Academic Profile</h1>
      </div>

      <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', alignItems: 'flex-start' }}>
        {/* Avatar card */}
        <div className="card" style={{ width: 220, textAlign: 'center' }}>
          <div style={{
            width: 80, height: 80, borderRadius: '50%',
            background: 'linear-gradient(135deg, #4f46e5, #0d9488)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 1rem',
            fontSize: '1.6rem', fontWeight: 700, color: '#fff',
          }}>{initials}</div>
          <div style={{ fontWeight: 700, fontSize: '1rem' }}>{profile.name}</div>
          <div style={{ color: '#64748b', fontSize: '0.82rem', marginTop: 4 }}>{profile.email}</div>
          <div style={{ marginTop: '0.75rem' }}>
            <span className="badge badge-primary">Student</span>
          </div>
        </div>

        {/* Details */}
        <div className="card" style={{ flex: 1, minWidth: 280 }}>
          <div className="card-title">Academic Details</div>
          <table style={{ width: '100%', fontSize: '0.9rem', borderCollapse: 'collapse' }}>
            <tbody>
              {FIELDS.map(([label, value, cls]) => (
                <tr key={label} style={{ borderBottom: '1px solid #f0f4f8' }}>
                  <td style={{ padding: '0.65rem 0', color: '#64748b', width: '45%', fontWeight: 500 }}>{label}</td>
                  <td style={{ padding: '0.65rem 0', fontWeight: 600 }} className={cls || ''}>{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
