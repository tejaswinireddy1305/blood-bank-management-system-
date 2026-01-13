import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

function Search() {
  const { token } = useAuth();
  const [searchParams] = useSearchParams();
  const q = (searchParams.get('q') || '').trim();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [results, setResults] = useState({ donors: [], recipients: [], bloodUnits: [], requests: [], transfusions: [] });

  useEffect(() => {
    let cancelled = false;
    async function run() {
      if (!q) { setResults({ donors: [], recipients: [], bloodUnits: [], requests: [], transfusions: [] }); return; }
      try {
        setLoading(true);
        setError('');
        const res = await fetch(`http://localhost:5000/api/search?q=${encodeURIComponent(q)}` , {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data?.message || `Search failed (${res.status})`);
        if (!cancelled) setResults({
          donors: data.donors || [],
          recipients: data.recipients || [],
          bloodUnits: data.bloodUnits || [],
          requests: data.requests || [],
          transfusions: data.transfusions || [],
        });
      } catch (e) {
        if (!cancelled) setError(String(e.message || e));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    run();
    return () => { cancelled = true; };
  }, [q, token]);

  return (
    <div className="page" style={{ display: 'grid', gap: 16 }}>
      <div className="toolbar" style={{ justifyContent: 'space-between' }}>
        <h2 style={{ margin: 0 }}>Search results for: {q || '—'}</h2>
      </div>
      {loading && <div className="muted" style={{ fontSize: 12 }}>Searching…</div>}
      {error && <div className="muted" style={{ color: '#b91c1c', fontWeight: 600 }}>{error}</div>}

      <Section title={`Donors (${results.donors.length})`}>
        <ul className="item-list">
          {results.donors.length ? results.donors.map(d => (
            <li key={d._id} className="item">
              <span>{d.name} — {d.bloodGroup} — {d.phone} — {d.email} — {d.location}</span>
            </li>
          )) : <li className="item"><span className="muted">No matches</span></li>}
        </ul>
        <div className="section-actions">
          <Link to={`/donors?search=${encodeURIComponent(q)}`} className="btn btn-ghost">View all donors</Link>
        </div>
      </Section>

      <Section title={`Recipients (${results.recipients.length})`}>
        <ul className="item-list">
          {results.recipients.length ? results.recipients.map(r => (
            <li key={r._id} className="item">
              <span>{r.name} — {r.patientId} — {r.bloodGroup} — {r.hospital || '-'} {r.ward ? `(${r.ward})` : ''}</span>
            </li>
          )) : <li className="item"><span className="muted">No matches</span></li>}
        </ul>
      </Section>

      <Section title={`Blood Units (${results.bloodUnits.length})`}>
        <ul className="item-list">
          {results.bloodUnits.length ? results.bloodUnits.map(u => (
            <li key={u._id} className="item">
              <span>{u.bloodGroup} — {u.source} — Qty {u.quantity}</span>
            </li>
          )) : <li className="item"><span className="muted">No matches</span></li>}
        </ul>
        <div className="section-actions">
          <Link to="/inventory" className="btn btn-ghost">Go to Inventory</Link>
        </div>
      </Section>

      <Section title={`Requests (${results.requests.length})`}>
        <ul className="item-list">
          {results.requests.length ? results.requests.map(req => (
            <li key={req._id} className="item">
              <span>{req.bloodGroup} — {req.unitsRequested}u — {req.priority} — {req.status} — {(req.recipient && req.recipient.name) || '-'}</span>
            </li>
          )) : <li className="item"><span className="muted">No matches</span></li>}
        </ul>
        <div className="section-actions">
          <Link to="/requests" className="btn btn-ghost">Go to Requests</Link>
        </div>
      </Section>

      <Section title={`Transfusions (${results.transfusions.length})`}>
        <ul className="item-list">
          {results.transfusions.length ? results.transfusions.map(t => (
            <li key={t._id} className="item">
              <span>{(t.recipient && t.recipient.name) || '-'} — {t.indication || '-'} — {t.outcome || '-'}</span>
            </li>
          )) : <li className="item"><span className="muted">No matches</span></li>}
        </ul>
        <div className="section-actions">
          <Link to="/transfusion" className="btn btn-ghost">Go to Transfusions</Link>
        </div>
      </Section>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <section className="card">
      <div className="section-header"><h3>{title}</h3></div>
      {children}
    </section>
  );
}

export default Search;
