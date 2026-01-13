import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

function DonorManagement() {
  const { token } = useAuth();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [donors, setDonors] = useState([]);
  const [query, setQuery] = useState('');
  const [form, setForm] = useState({
    name: '',
    bloodGroup: 'O+',
    phone: '',
    email: '',
    lastDonationDate: '',
    location: ''
  });
  const bloodGroups = useMemo(() => ['A+','A-','B+','B-','AB+','AB-','O+','O-'], []);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        setLoading(true);
        setError('');
        const res = await fetch('http://localhost:5000/api/donors', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error(`Failed to load donors (${res.status})`);
        const data = await res.json();
        if (!cancelled) setDonors(data || []);
      } catch (e) {
        if (!cancelled) setError(String(e.message || e));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [token]);

  useEffect(() => {
    const q = (searchParams.get('search') || '').trim();
    setQuery(q);
  }, [searchParams]);

  function onChange(e) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  }

  async function onCreate(e) {
    e.preventDefault();
    setError('');
    if (!form.name || !form.bloodGroup || !form.phone || !form.email || !form.lastDonationDate || !form.location) {
      setError('Please fill all required fields.');
      return;
    }
    try {
      const res = await fetch('http://localhost:5000/api/donors', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...form,
          lastDonationDate: new Date(form.lastDonationDate).toISOString(),
        }),
      });
      const created = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(created?.message || `Failed to create donor (${res.status})`);
      // Prepend new donor and reset form
      setDonors((d) => [created, ...d]);
      setForm({ name: '', bloodGroup: 'O+', phone: '', email: '', lastDonationDate: '', location: '' });
    } catch (e) {
      setError(String(e.message || e));
    }
  }

  return (
    <div className="page" style={{ display: 'grid', gap: 16 }}>
      <div className="toolbar" style={{ justifyContent: 'space-between' }}>
        <h2 style={{ margin: 0 }}>Donor Management</h2>
      </div>

      <section className="card">
        <div className="section-header"><h3>Add New Donor</h3></div>
        <form onSubmit={onCreate} style={{ display: 'grid', gap: 10, gridTemplateColumns: 'repeat(3, minmax(0,1fr))' }}>
          <div style={{ gridColumn: 'span 1' }}>
            <label style={{ display: 'block', fontSize: 12, marginBottom: 6 }}>Full Name</label>
            <input name="name" value={form.name} onChange={onChange} placeholder="e.g. Nevin" style={inputStyle} />
          </div>
          <div style={{ gridColumn: 'span 1' }}>
            <label style={{ display: 'block', fontSize: 12, marginBottom: 6 }}>Blood Group</label>
            <select name="bloodGroup" value={form.bloodGroup} onChange={onChange} style={inputStyle}>
              {bloodGroups.map(bg => <option key={bg} value={bg}>{bg}</option>)}
            </select>
          </div>
          <div style={{ gridColumn: 'span 1' }}>
            <label style={{ display: 'block', fontSize: 12, marginBottom: 6 }}>Phone</label>
            <input name="phone" value={form.phone} onChange={onChange} placeholder="e.g. 9876543210" style={inputStyle} />
          </div>
          <div style={{ gridColumn: 'span 1' }}>
            <label style={{ display: 'block', fontSize: 12, marginBottom: 6 }}>Email</label>
            <input name="email" type="email" value={form.email} onChange={onChange} placeholder="name@example.com" style={inputStyle} />
          </div>
          <div style={{ gridColumn: 'span 1' }}>
            <label style={{ display: 'block', fontSize: 12, marginBottom: 6 }}>Last Donation Date</label>
            <input name="lastDonationDate" type="date" value={form.lastDonationDate} onChange={onChange} style={inputStyle} />
          </div>
          <div style={{ gridColumn: 'span 1' }}>
            <label style={{ display: 'block', fontSize: 12, marginBottom: 6 }}>Location</label>
            <input name="location" value={form.location} onChange={onChange} placeholder="City / Hospital" style={inputStyle} />
          </div>
          <div style={{ gridColumn: 'span 3', display: 'flex', gap: 10 }}>
            <button className="btn btn-green" type="submit">Add Donor</button>
            {error && <div className="muted" style={{ color: '#b91c1c', fontWeight: 600 }}>{error}</div>}
          </div>
        </form>
      </section>

      <section className="card">
        <div className="section-header"><h3>All Donors</h3></div>
        {loading ? (
          <div className="muted" style={{ fontSize: 12 }}>Loading donors…</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0 }}>
              <thead>
                <tr style={theadRow}>
                  <th style={th}>Name</th>
                  <th style={th}>Blood Group</th>
                  <th style={th}>Phone</th>
                  <th style={th}>Email</th>
                  <th style={th}>Last Donation</th>
                  <th style={th}>Location</th>
                </tr>
              </thead>
              <tbody>
                {(query ? donors.filter(d => {
                      const q = query.toLowerCase();
                      return (
                        (d.name || '').toLowerCase().includes(q) ||
                        (d.email || '').toLowerCase().includes(q) ||
                        (d.phone || '').toLowerCase().includes(q) ||
                        (d.location || '').toLowerCase().includes(q) ||
                        (d.bloodGroup || '').toLowerCase().includes(q)
                      );
                    }) : donors).map(d => (
                  <tr key={d._id} style={tr}>
                    <td style={td}>{d.name}</td>
                    <td style={td}>{d.bloodGroup}</td>
                    <td style={td}>{d.phone}</td>
                    <td style={td}>{d.email}</td>
                    <td style={td}>{formatDate(d.lastDonationDate)}</td>
                    <td style={td}>{d.location}</td>
                  </tr>
                ))}
                {!donors.length && (
                  <tr><td colSpan={6} style={{ ...td, textAlign: 'center' }} className="muted">No donors found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

const inputStyle = { width: '100%', padding: '10px 12px', borderRadius: 12, border: '1px solid #e5e7eb', outline: 'none', background: '#fff' };
const theadRow = { background: '#f3f4f6' };
const th = { textAlign: 'left', padding: 10, fontSize: 12, color: '#51607a' };
const tr = { background: '#fff' };
const td = { padding: 10, borderTop: '1px solid #eef0f4' };
function formatDate(d) { try { return new Date(d).toLocaleDateString(); } catch { return '-'; } }

export default DonorManagement;
