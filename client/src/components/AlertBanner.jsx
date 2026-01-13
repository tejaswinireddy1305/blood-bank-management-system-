import React, { useState } from 'react';

export default function AlertBanner({ message, onAction, explanation }) {
  if (!message) return null;
  const [showInfo, setShowInfo] = useState(false);
  return (
    <div className="alert-banner">
      <div className="alert-text">{message}</div>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        {explanation ? (
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => setShowInfo((v) => !v)}
            title="What this means"
          >
            {showInfo ? 'Hide Info' : 'What this means'}
          </button>
        ) : null}
        <button type="button" className="btn btn-green" onClick={onAction}>
          Initiate Smart Outreach
        </button>
      </div>
      {showInfo && explanation ? (
        <div style={{ marginTop: 8, background: 'rgba(255,255,255,0.15)', padding: 10, borderRadius: 8, lineHeight: 1.4 }}>
          {explanation}
        </div>
      ) : null}
    </div>
  );
}
