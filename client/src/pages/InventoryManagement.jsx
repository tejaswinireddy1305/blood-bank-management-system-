import React, { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';

function InventoryManagement() {
  const { token } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [units, setUnits] = useState([]);
  const [form, setForm] = useState({
    bloodGroup: 'O+',
    quantity: 1,
    expiryDate: '',
    source: ''
  });
  const bloodGroups = useMemo(() => ['A+','A-','B+','B-','AB+','AB-','O+','O-'], []);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        setLoading(true);
        setError('');
        const res = await fetch('http://localhost:5000/api/blood-units', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error(`Failed to load units (${res.status})`);
        const data = await res.json();
        if (!cancelled) setUnits(data || []);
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
    setForm((f) => ({ ...f, [name]: name === 'quantity' ? Number(value) : value }));
  }

  async function onCreate(e) {
    e.preventDefault();
    setError('');
    if (!form.bloodGroup || !form.quantity || !form.expiryDate || !form.source) {
      setError('Please fill all required fields.');
      return;
    }
    try {
      const res = await fetch('http://localhost:5000/api/blood-units', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...form,
          expiryDate: new Date(form.expiryDate).toISOString(),
        }),
      });
      const created = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(created?.message || `Failed to create unit (${res.status})`);
      setUnits((u) => [created, ...u]);
      setForm({ bloodGroup: 'O+', quantity: 1, expiryDate: '', source: '' });
    } catch (e) {
      setError(String(e.message || e));
    }
  }

  return (
    <div className="page" style={{ display: 'grid', gap: 16 }}>
      <div className="toolbar" style={{ justifyContent: 'space-between' }}>
        <h2 style={{ margin: 0 }}>Inventory Management</h2>
      </div>

      <section className="card">
        <div className="section-header"><h3>Add Blood Unit</h3></div>
        <form onSubmit={onCreate} style={{ display: 'grid', gap: 10, gridTemplateColumns: 'repeat(4, minmax(0,1fr))' }}>
          <div>
            <label style={{ display: 'block', fontSize: 12, marginBottom: 6 }}>Blood Group</label>
            <select name="bloodGroup" value={form.bloodGroup} onChange={onChange} style={inputStyle}>
              {bloodGroups.map(bg => <option key={bg} value={bg}>{bg}</option>)}
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 12, marginBottom: 6 }}>Quantity (units)</label>
            <input name="quantity" type="number" min={1} value={form.quantity} onChange={onChange} style={inputStyle} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 12, marginBottom: 6 }}>Expiry Date</label>
            <input name="expiryDate" type="date" value={form.expiryDate} onChange={onChange} style={inputStyle} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 12, marginBottom: 6 }}>Source</label>
            <input name="source" placeholder="Hospital / Camp" value={form.source} onChange={onChange} style={inputStyle} />
          </div>
          <div style={{ gridColumn: 'span 4', display: 'flex', gap: 10 }}>
            <button className="btn btn-green" type="submit">Add Unit</button>
            {error && <div className="muted" style={{ color: '#b91c1c', fontWeight: 600 }}>{error}</div>}
          </div>
        </form>
      </section>

      <section className="card">
        <div className="section-header"><h3>All Units</h3></div>
        {loading ? (
          <div className="muted" style={{ fontSize: 12 }}>Loading units…</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0 }}>
              <thead>
                <tr style={theadRow}>
                  <th style={th}>Blood Group</th>
                  <th style={th}>Quantity</th>
                  <th style={th}>Expiry</th>
                  <th style={th}>Source</th>
                </tr>
              </thead>
              <tbody>
                {units.map(u => (
                  <tr key={u._id} style={tr}>
                    <td style={td}>{u.bloodGroup}</td>
                    <td style={td}>{u.quantity}</td>
                    <td style={td}>{formatDate(u.expiryDate)}</td>
                    <td style={td}>{u.source}</td>
                  </tr>
                ))}
                {!units.length && (
                  <tr><td colSpan={4} style={{ ...td, textAlign: 'center' }} className="muted">No units found</td></tr>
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

export default InventoryManagement;
