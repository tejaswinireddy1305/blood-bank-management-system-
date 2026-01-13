import React from 'react';

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

function AuthPage() {
  const navigate = useNavigate();
  const { login: setAuthToken } = useAuth();
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    setError('');
    setMessage('');
  }, [mode]);

  function onChange(e) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    if (!form.email || !form.password || (mode === 'register' && !form.name)) {
      setError('Please fill all required fields.');
      return;
    }
    try {
      setLoading(true);
      const endpoint = mode === 'login' ? 'login' : 'register';
      const res = await fetch(`http://localhost:5000/api/auth/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          password: form.password,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || `Request failed (${res.status})`);

      if (mode === 'login') {
        // Expecting token and user info
        const { token } = data || {};
        if (!token) throw new Error('No token returned by server');
        // Update context so RequireAuth sees authenticated state immediately
        setAuthToken(token);
        setMessage('Login successful. Redirecting…');
        setTimeout(() => navigate('/'), 200);
      } else {
        setMessage('Registration successful. You can now log in.');
        setMode('login');
      }
    } catch (e) {
      setError(String(e.message || e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page" style={{ minHeight: 'calc(100vh - 40px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div
        className="card"
        style={{
          width: 600,
          height: 600,
          borderRadius: 16,
          overflow: 'auto',
        }}
      >
        <div style={{ display: 'flex', gap: 8, marginBottom: 12, justifyContent: 'center' }}>
          <button
            type="button"
            className={`btn ${mode === 'login' ? 'btn-green' : 'btn-ghost'}`}
            onClick={() => setMode('login')}
          >
            Staff Login
          </button>
          <button
            type="button"
            className={`btn ${mode === 'register' ? 'btn-green' : 'btn-ghost'}`}
            onClick={() => setMode('register')}
          >
            Create Admin
          </button>
        </div>

        <form onSubmit={onSubmit} style={{ display: 'grid', gap: 12, justifyItems: 'center' }}>
          {mode === 'register' && (
            <div>
              <label style={{ display: 'block', fontSize: 12, marginBottom: 6, textAlign: 'center' }}>Full Name</label>
              <input
                name="name"
                type="text"
                className="input"
                placeholder="Enter your name"
                value={form.name}
                onChange={onChange}
                style={inputStyle}
              />
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, width: '100%' }}>
            <div>
              <label style={{ display: 'block', fontSize: 12, marginBottom: 6, textAlign: 'center' }}>Email</label>
              <input
                name="email"
                type="email"
                className="input"
                placeholder="name@example.com"
                value={form.email}
                onChange={onChange}
                style={inputStyle}
              />
            </div>
            <div></div>
          </div>

          <div style={{ width: '100%' }}>
            <label style={{ display: 'block', fontSize: 12, marginBottom: 6, textAlign: 'center' }}>Password</label>
            <input
              name="password"
              type="password"
              className="input"
              placeholder="••••••••"
              value={form.password}
              onChange={onChange}
              style={inputStyle}
            />
          </div>

          <button disabled={loading} className="btn btn-green" type="submit" style={{ width: 140, justifySelf: 'center', padding: '8px 12px', fontSize: 14 }}>
            {loading ? 'Please wait…' : mode === 'login' ? 'Login' : 'Register'}
          </button>

          {error && (
            <div className="muted" style={{ color: '#b91c1c', fontWeight: 600 }}>{error}</div>
          )}
          {message && (
            <div className="muted" style={{ color: '#166534', fontWeight: 700 }}>{message}</div>
          )}
        </form>
      </div>
    </div>
  );
}

const inputStyle = {
  width: '100%',
  padding: '10px 12px',
  borderRadius: 12,
  border: '1px solid #e5e7eb',
  outline: 'none',
  background: '#fff',
};

export default AuthPage;
