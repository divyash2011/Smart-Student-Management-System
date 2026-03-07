// ============================================================
// CERTIFICATE STORAGE MODULE - Student View
// Upload, view, delete academic certificates
// ============================================================
import React, { useEffect, useState } from 'react';
import { getMyCertificates, uploadCertificate, deleteCertificate } from '../../utils/api';

const CATEGORIES = ['Academic','Internship','Workshop','Innovation','Other'];
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const CATEGORY_ICONS = {
  Academic:    '🎓',
  Internship:  '💼',
  Workshop:    '🔧',
  Innovation:  '💡',
  Other:       '📄',
};

export default function Certificates() {
  const [certs,   setCerts]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [form,    setForm]    = useState({ title: '', category: 'Academic', issued_by: '', issued_date: '' });
  const [file,    setFile]    = useState(null);
  const [msg,     setMsg]     = useState('');
  const [uploading, setUploading] = useState(false);
  const [filter,  setFilter]  = useState('All');

  const loadCerts = () => {
    getMyCertificates()
      .then(r => setCerts(r.data))
      .finally(() => setLoading(false));
  };

  useEffect(loadCerts, []);

  async function handleUpload(e) {
    e.preventDefault();
    if (!file) { setMsg('⚠️ Please select a file.'); return; }
    setUploading(true);
    setMsg('');
    try {
      const fd = new FormData();
      fd.append('file',       file);
      fd.append('title',      form.title);
      fd.append('category',   form.category);
      fd.append('issued_by',  form.issued_by);
      fd.append('issued_date', form.issued_date);
      await uploadCertificate(fd);
      setMsg('✅ Certificate uploaded successfully!');
      setForm({ title: '', category: 'Academic', issued_by: '', issued_date: '' });
      setFile(null);
      loadCerts();
    } catch {
      setMsg('❌ Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this certificate?')) return;
    await deleteCertificate(id);
    setCerts(prev => prev.filter(c => c.id !== id));
  }

  const filtered = filter === 'All' ? certs : certs.filter(c => c.category === filter);

  return (
    <div>
      <div className="page-header">
        <h1>🏆 Digital Certificates</h1>
        <p>Upload and manage your academic achievements</p>
      </div>

      <div className="grid-2" style={{ gap: '1.5rem', alignItems: 'start' }}>

        {/* Upload Form */}
        <div className="card">
          <div className="card-title">Upload Certificate</div>
          {msg && (
            <div className={`alert ${msg.startsWith('✅') ? 'alert-success' : msg.startsWith('⚠️') ? 'alert-warn' : 'alert-danger'}`}>
              {msg}
            </div>
          )}
          <form onSubmit={handleUpload}>
            <div className="form-group">
              <label>Certificate Title *</label>
              <input
                className="form-control"
                placeholder="e.g. Python Certification"
                value={form.title}
                onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                required
              />
            </div>
            <div className="form-group">
              <label>Category *</label>
              <select
                className="form-control"
                value={form.category}
                onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
              >
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Issued By</label>
              <input
                className="form-control"
                placeholder="e.g. NPTEL, Coursera"
                value={form.issued_by}
                onChange={e => setForm(f => ({ ...f, issued_by: e.target.value }))}
              />
            </div>
            <div className="form-group">
              <label>Issue Date</label>
              <input
                className="form-control" type="date"
                value={form.issued_date}
                onChange={e => setForm(f => ({ ...f, issued_date: e.target.value }))}
              />
            </div>
            <div className="form-group">
              <label>File (PDF or Image, max 5MB) *</label>
              <input
                className="form-control" type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={e => setFile(e.target.files[0])}
                required
              />
            </div>
            <button className="btn btn-primary" disabled={uploading} style={{ width: '100%', justifyContent: 'center' }}>
              {uploading ? 'Uploading...' : '⬆️ Upload Certificate'}
            </button>
          </form>
        </div>

        {/* Certificate List */}
        <div>
          {/* Filter tabs */}
          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
            {['All', ...CATEGORIES].map(cat => (
              <button
                key={cat}
                className={`btn btn-sm ${filter === cat ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setFilter(cat)}
              >
                {cat !== 'All' && CATEGORY_ICONS[cat]} {cat} {cat === 'All' ? `(${certs.length})` : `(${certs.filter(c => c.category === cat).length})`}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="loading-center"><div className="spinner" /></div>
          ) : filtered.length === 0 ? (
            <div className="card text-center text-muted" style={{ padding: '2rem' }}>
              No certificates found for this category.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {filtered.map(cert => (
                <div key={cert.id} className="card" style={{ padding: '1rem 1.25rem' }}>
                  <div className="flex-between">
                    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                      <div style={{ fontSize: '1.5rem' }}>{CATEGORY_ICONS[cert.category] || '📄'}</div>
                      <div>
                        <div style={{ fontWeight: 700 }}>{cert.title}</div>
                        <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                          {cert.issued_by && <span>{cert.issued_by} · </span>}
                          {cert.issued_date && <span>{new Date(cert.issued_date).toLocaleDateString('en-IN')} · </span>}
                          <span className="badge badge-primary" style={{ marginLeft: 4 }}>{cert.category}</span>
                        </div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <a
                        href={`${API_BASE_URL}/${cert.file_path}`}
                        target="_blank" rel="noreferrer"
                        className="btn btn-outline btn-sm"
                      >
                        👁️ View
                      </a>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(cert.id)}>
                        🗑️
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
