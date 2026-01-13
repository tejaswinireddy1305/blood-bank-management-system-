import AlertBanner from '../components/AlertBanner.jsx';
import KPICard from '../components/KPICard.jsx';
import { useNavigate } from 'react-router-dom';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';

function Dashboard() {
  const navigate = useNavigate();
  const { token } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [stats, setStats] = useState({ donors: 0, availableUnits: 0, pendingUnits: 0, activeUsers: 0, recentUnits: [], expiringUnits: [] });
  const animated = useRef(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        setLoading(true);
        setError('');
        if (!token) return; // wait until token is available
        const res = await fetch('http://localhost:5000/api/dashboard', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error(`API ${res.status}`);
        const data = await res.json();
        if (cancelled) return;
        const { totalDonors = 0, totalAvailableUnits = 0, pendingUnits = 0, activeUsers = 0, recentUnits = [], expiringUnits = [] } = data || {};
        setStats({ donors: totalDonors, availableUnits: totalAvailableUnits, pendingUnits, activeUsers, recentUnits, expiringUnits });
      } catch (e) {
        if (!cancelled) setError(String(e.message || e));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [token]);

  const animatedValues = useAnimatedKpis(stats, loading, animated);

  const alertMessage = 'URGENT NEED A(-): Stock Risk HIGH. Predicted net stock < 40 days in 15 days';
  const alertExplanation = (
    <div>
      <p style={{ margin: 0 }}>Think of it like a "Low Fuel" warning light in your car, but for a business's products or supplies:</p>
      <ul style={{ margin: '6px 0 0 18px' }}>
        <li><strong>What it's warning about:</strong> Stock Risk HIGH — risk of running out of A(-) is very high.</li>
        <li><strong>When the problem will happen:</strong> Predicted net stock &lt; 40 days in 15 days — the supply will drop below a safe 40‑day level soon.</li>
        <li><strong>What to do about it:</strong> Press <em>Initiate Smart Outreach</em> to start an automated process to contact donors/suppliers and take steps to prevent the shortage.</li>
      </ul>
    </div>
  );
  async function initiateOutreach() {
    try {
      setError('');
      if (!token) throw new Error('Please log in');
      const res = await fetch('http://localhost:5000/api/dashboard/urgent-need', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || `API ${res.status}`);
      const actions = Array.isArray(data?.actions) ? data.actions : [];
      if (actions.length) {
        window.alert(`Outreach suggestions:\n- ${actions.map(a => a.title || a).join('\n- ')}`);
      } else {
        window.alert('No urgent outreach required right now.');
      }
    } catch (e) {
      setError(String(e.message || e));
    }
  }
  return (
    <div className="page" style={{ display: 'grid', gap: 16 }}>
      <div className="toolbar" style={{ justifyContent: 'space-between', gap: 12 }}>
        <div className="pill">BBMS</div>
        <div style={{ display: 'flex', gap: 8 }}>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search everything..."
            style={{ padding: '8px 10px', borderRadius: 12, border: '1px solid #e5e7eb', outline: 'none', background: '#fff' }}
          />
          <button
            type="button"
            className="btn btn-green"
            onClick={() => navigate(`/search?q=${encodeURIComponent(search.trim())}`)}
          >
            Search
          </button>
        </div>
      </div>

      <AlertBanner
        message={alertMessage}
        onAction={initiateOutreach}
        explanation={alertExplanation}
      />

      <div className="kpi-grid">
        <KPICard title="Total Registered Donors" value={animatedValues.donors} />
        <KPICard title="Total Available Units" value={animatedValues.availableUnits} />
        <KPICard title="Pending Units" value={animatedValues.pendingUnits} />
        <KPICard title="Active System Users" value={animatedValues.activeUsers} />
      </div>

      <div className="grid-3">
        <section className="card">
          <div className="section-header">
            <h3>Recently Added Units</h3>
            <button type="button" className="btn btn-ghost" onClick={() => navigate('/inventory')}>
              View All Requests
            </button>
          </div>
          <ul className="item-list">
            {stats.recentUnits && stats.recentUnits.length ? (
              stats.recentUnits.map(u => (
                <li key={u._id} className="item">
                  <span className="badge">{u.source || 'Source'} ({u.bloodGroup})</span>
                </li>
              ))
            ) : (
              <li className="item"><span className="muted">No recent units</span></li>
            )}
          </ul>
          <div className="section-actions">
            <button type="button" className="btn btn-green" onClick={() => navigate('/inventory')}>
              Add New Unit
            </button>
          </div>
        </section>

        <section className="muted-card">
          <div className="section-header">
            <h3>Expiring Blood Units (Next 30 Days)</h3>
          </div>
          <ul className="item-list">
            {stats.expiringUnits && stats.expiringUnits.length ? (
              stats.expiringUnits.map(u => (
                <li key={u._id} className="item"><span className="badge yellow">{u.label} / Expires {u.daysLeft} days</span></li>
              ))
            ) : (
              <li className="item"><span className="muted">No expiring units in next 30 days</span></li>
            )}
          </ul>
        </section>
      </div>
      {loading && <div className="muted" style={{ fontSize: 12 }}>Loading dashboard…</div>}
      {error && <div className="muted" style={{ color: '#b91c1c', fontWeight: 600 }}>Failed to load: {error}</div>}
    </div>
  );
}

export default Dashboard;

// Hook to animate KPI values from 0 to target on first load
function useAnimatedKpis(targets, loading, animatedRef) {
  const [values, setValues] = useState({ donors: 0, availableUnits: 0, pendingUnits: 0, activeUsers: 0 });

  useEffect(() => {
    if (loading) return;
    if (animatedRef.current) {
      setValues(targets);
      return;
    }
    animatedRef.current = true;
    const duration = 700;
    const start = performance.now();
    const startVals = { donors: 0, availableUnits: 0, pendingUnits: 0, activeUsers: 0 };
    let rafId;
    const tick = (t) => {
      const p = Math.min(1, (t - start) / duration);
      const ease = 1 - Math.pow(1 - p, 3);
      setValues({
        donors: Math.round(startVals.donors + (targets.donors - startVals.donors) * ease),
        availableUnits: Math.round(startVals.availableUnits + (targets.availableUnits - startVals.availableUnits) * ease),
        pendingUnits: Math.round(startVals.pendingUnits + (targets.pendingUnits - startVals.pendingUnits) * ease),
        activeUsers: Math.round(startVals.activeUsers + (targets.activeUsers - startVals.activeUsers) * ease),
      });
      if (p < 1) rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [targets, loading]);

  return values;
}
