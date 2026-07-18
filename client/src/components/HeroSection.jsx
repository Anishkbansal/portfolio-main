import React from 'react';

export default function HeroSection({ activeTheme, videoState }) {
  return (
    <section className="scroll-section hero-section">
      <div className="glass-card main-hero-card">
        <span className="section-label">{activeTheme.copy.label}</span>
        <h1 className="main-title">{activeTheme.copy.title}</h1>
        <p className="main-subtitle">{activeTheme.copy.subtitle}</p>
        {videoState === 'fallback' && (
          <div style={{ fontSize: '0.85rem', color: '#ffb7c5', opacity: 0.8, marginTop: '0.5rem' }}>
            ℹ️ Slow connection detected. Loading static graphics to save bandwidth.
          </div>
        )}
        <div className="scroll-arrow">↓ Scroll to advance video timeline</div>
      </div>
    </section>
  );
}
