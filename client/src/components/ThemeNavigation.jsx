import React from 'react';
import { themeList } from '../themes/registry';
import './ThemeNavigation.css';

export default function ThemeNavigation({ currentThemeId, setCurrentThemeId, menuOpen, setMenuOpen, isPortrait }) {
  return (
    <>
      {/* Hover Trigger Zone on Left Side */}
      <div 
        className="left-hover-detector"
        onMouseEnter={() => setMenuOpen(true)}
      />

      {/* Left-Side Glassmorphic Spatial UI Theme Navigation Capsule */}
      <nav 
        className={`spatial-nav interactive ${menuOpen ? 'open' : ''}`}
        onMouseLeave={() => setMenuOpen(false)}
      >
        {/* Circular Theme Buttons inside Capsule */}
        <div className="theme-circles-container">
          {themeList.map((t) => (
            <div key={t.id} className="circle-btn-wrapper">
              <button
                type="button"
                className={`theme-circle-btn ${currentThemeId === t.id ? 'active' : ''}`}
                style={{ backgroundImage: `url('${t.logoImage}')` }}
                onClick={() => setCurrentThemeId(t.id)}
              />
              <span className="theme-tooltip">{t.name}</span>
            </div>
          ))}
        </div>
      </nav>

      {/* Floating Bouncing Theme Indicator (Visible guide at all times) */}
      <div className={`theme-floating-indicator ${menuOpen ? 'hidden' : ''}`}>
        {isPortrait ? 'Swipe right for themes ➔' : '➔ Hover left for themes'}
      </div>
    </>
  );
}
