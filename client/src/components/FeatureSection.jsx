import React from 'react';

export default function FeatureSection({ activeTheme }) {
  return (
    <section className="scroll-section feature-section">
      <div className="glass-card feature-card">
        <span className="section-label">Interactive System</span>
        <h2 className="section-title">Visual Technology</h2>
        <p className="section-desc">
          Move your mouse to the left screen boundary to open the floating circular theme portal, or swipe right if testing on mobile viewports.
        </p>
        <ul className="spec-grid">
          {activeTheme.copy.cards.map((card, i) => (
            <li key={i}>
              <strong>{card.icon} {card.title}:</strong> {card.desc}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
