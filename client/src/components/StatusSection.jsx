import React from 'react';

export default function StatusSection({ backendHealth, elements }) {
  return (
    <section className="scroll-section status-section">
      <div className="glass-card status-card">
        <span className="section-label">Database Monitor</span>
        <h2 className="section-title">Backend Status</h2>
        
        <div className="server-status-box">
          <span className={`status-dot ${backendHealth.status}`}></span>
          <span>Express API Status: <strong>{backendHealth.status.toUpperCase()}</strong></span>
        </div>
        
        <p className="section-desc">
          MongoDB Connection State: <code>{backendHealth.database.status}</code><br />
          Server Uptime Tracker: <code>{backendHealth.uptime}s</code>
        </p>

        <h3 style={{ fontSize: '1rem', color: '#fff', marginTop: '1rem' }}>Active API Entities:</h3>
        <ul className="spec-grid" style={{ marginTop: '0.5rem' }}>
          {elements.length > 0 ? (
            elements.map(el => (
              <li key={el.id} style={{ background: 'rgba(255,255,255,0.05)', padding: '0.5rem', borderRadius: '6px', fontSize: '0.85rem' }}>
                {el.name} - {el.description}
              </li>
            ))
          ) : (
            <li style={{ opacity: 0.5 }}>No entities loaded</li>
          )}
        </ul>
      </div>
    </section>
  );
}
