import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';

function Requests() {
  const { token } = useAuth();
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ requester: '', bloodGroup: 'O+', units: 1, urgency: 'Normal', notes: '' });
  const bloodGroups = ['A+','A-','B+','B-','AB+','AB-','O+','O-'];
  const urgencies = ['Normal', 'High', 'Critical'];
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        setLoading(true);
        setError('');
        if (!token) return;
        const res = await fetch('http://localhost:5000/api/request-logs', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error(`Failed to load (${res.status})`);
        const data = await res.json();
        if (!cancelled) setItems(Array.isArray(data) ? data : []);
      } catch (e) {
        if (!cancelled) setError(String(e.message || e));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [token]);

  function onChange(e) {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: name === 'units' ? Number(value) : value }));
  }

  async function onAdd(e) {
    e.preventDefault();
    setError('');
    if (!form.requester || !form.bloodGroup || !form.units) return;
    try {
      const res = await fetch('http://localhost:5000/api/request-logs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          requester: form.requester,
          bloodGroup: form.bloodGroup,
          units: Number(form.units),
          urgency: form.urgency,
          notes: form.notes,
        }),
      });
      const created = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(created?.message || `Failed to create (${res.status})`);
      setItems((arr) => [created, ...arr]);
      setForm({ requester: '', bloodGroup: 'O+', units: 1, urgency: 'Normal', notes: '' });
    } catch (e) {
      setError(String(e.message || e));
    }
  }

  return (
    <div className="page" style={{ display: 'grid', gap: 16 }}>
      <div className="toolbar" style={{ justifyContent: 'space-between' }}>
        <h2 style={{ margin: 0 }}>Blood Requests</h2>
      </div>

      <section className="card">
        <div className="section-header"><h3>Create Request</h3></div>
        <form onSubmit={onAdd} style={{ display: 'grid', gap: 10, gridTemplateColumns: 'repeat(5, minmax(0,1fr))' }}>
          <div>
            <label style={{ display: 'block', fontSize: 12, marginBottom: 6 }}>Requester</label>
            <input name="requester" value={form.requester} onChange={onChange} placeholder="Hospital / Doctor" style={inputStyle} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 12, marginBottom: 6 }}>Blood Group</label>
            <select name="bloodGroup" value={form.bloodGroup} onChange={onChange} style={inputStyle}>
              {bloodGroups.map(bg => <option key={bg} value={bg}>{bg}</option>)}
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 12, marginBottom: 6 }}>Units</label>
            <input name="units" type="number" min={1} value={form.units} onChange={onChange} style={inputStyle} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 12, marginBottom: 6 }}>Urgency</label>
            <select name="urgency" value={form.urgency} onChange={onChange} style={inputStyle}>
              {urgencies.map(u => <option key={u} value={u}>{u}</option>)}
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 12, marginBottom: 6 }}>Notes</label>
            <input name="notes" value={form.notes} onChange={onChange} placeholder="Optional" style={inputStyle} />
          </div>
          <div style={{ gridColumn: 'span 5' }}>
            <button className="btn btn-green" type="submit">Add Request</button>
            {error && <span className="muted" style={{ marginLeft: 10, color: '#b91c1c', fontWeight: 600 }}>{error}</span>}
          </div>
        </form>
      </section>

      <section className="card">
        <div className="section-header"><h3>Recent Requests</h3></div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0 }}>
            <thead>
              <tr style={theadRow}>
                <th style={th}>Requester</th>
                <th style={th}>Blood Group</th>
                <th style={th}>Units</th>
                <th style={th}>Urgency</th>
                <th style={th}>Notes</th>
                <th style={th}>Created</th>
              </tr>
            </thead>
            <tbody>
              {(loading ? [] : items).map(it => (
                <tr key={it._id || it.id} style={tr}>
                  <td style={td}>{it.requester}</td>
                  <td style={td}>{it.bloodGroup}</td>
                  <td style={td}>{it.units}</td>
                  <td style={td}>{it.urgency}</td>
                  <td style={td}>{it.notes || '-'}</td>
                  <td style={td}>{new Date(it.createdAt).toLocaleString()}</td>
                </tr>
              ))}
              {!items.length && (
                <tr><td colSpan={6} style={{ ...td, textAlign: 'center' }} className="muted">No requests yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

const inputStyle = { width: '100%', padding: '10px 12px', borderRadius: 12, border: '1px solid #e5e7eb', outline: 'none', background: '#fff' };
const theadRow = { background: '#f3f4f6' };
const th = { textAlign: 'left', padding: 10, fontSize: 12, color: '#51607a' };
const tr = { background: '#fff' };
const td = { padding: 10, borderTop: '1px solid #eef0f4' };

export default Requests;
