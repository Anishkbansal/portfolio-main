import React, { useState, useEffect, useRef } from 'react';
import Scene3D from './components/Scene3D';
import VideoBackground from './components/VideoBackground';
import CanvasOverlay from './components/CanvasOverlay';
import ThemeNavigation from './components/ThemeNavigation';
import HeroSection from './components/HeroSection';
import FeatureSection from './components/FeatureSection';
import StatusSection from './components/StatusSection';
import { themes, defaultThemeId } from './themes/registry';
import './components/Sections.css';
import './App.css';

function App() {
  const [currentThemeId, setCurrentThemeId] = useState(() => {
    const saved = localStorage.getItem('portfolio-theme');
    if (saved && themes[saved]) return saved;
    
    if (typeof navigator !== 'undefined' && navigator.connection) {
      const conn = navigator.connection;
      if (conn.saveData || ['slow-2g', '2g', '3g'].includes(conn.effectiveType) || (conn.downlink && conn.downlink < 1.5)) {
        return 'space';
      }
    }
    const themeIds = Object.keys(themes);
    return themeIds[Math.floor(Math.random() * themeIds.length)];
  });

  const [isPortrait, setIsPortrait] = useState(window.innerWidth < 768);
  const [menuOpen, setMenuOpen] = useState(false);
  const [backendHealth, setBackendHealth] = useState({
    status: 'connecting',
    database: { status: 'Connecting...', readableState: 'Connecting' },
    uptime: 0
  });
  const [elements, setElements] = useState([]);
  
  // Connection Speed Check & Progressive Enhancement Fallback
  const [videoState, setVideoState] = useState(() => {
    if (typeof navigator !== 'undefined' && navigator.connection) {
      const conn = navigator.connection;
      // Triggers fallback if data saver is enabled, on 2G/3G, or bandwidth is below 1.5 Mbps
      if (conn.saveData || ['slow-2g', '2g', '3g'].includes(conn.effectiveType) || (conn.downlink && conn.downlink < 1.5)) {
        console.log('Slow network detected. Using high-end static background images.');
        return 'fallback';
      }
    }
    return 'loading'; // Fast network, preloads video silently in background
  });

  // Save selected theme to localStorage
  useEffect(() => {
    localStorage.setItem('portfolio-theme', currentThemeId);
  }, [currentThemeId]);

  // Override and default to Cosmic Glass (space) theme if slow network or fallback detected
  useEffect(() => {
    if (videoState === 'fallback') {
      setCurrentThemeId('space');
    }
  }, [videoState]);

  const touchStartXRef = useRef(0);
  const activeTheme = themes[currentThemeId] || themes.sakura;

  // Poll backend health status and active interactive elements metadata
  useEffect(() => {
    const fetchHealth = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/health');
        if (!response.ok) throw new Error('Server returned non-ok response');
        const data = await response.json();
        setBackendHealth({
          status: 'online',
          database: data.database,
          uptime: Math.round(data.uptime)
        });
      } catch (err) {
        setBackendHealth({
          status: 'offline',
          database: { status: 'Offline', readableState: 'Offline' },
          uptime: 0
        });
      }
    };

    const fetchElements = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/elements');
        if (response.ok) {
          const data = await response.json();
          setElements(data);
        }
      } catch (err) {
        console.error('Failed to load elements data from server', err);
      }
    };

    fetchHealth();
    fetchElements();
    const interval = setInterval(fetchHealth, 5000);
    return () => clearInterval(interval);
  }, []);

  // Set up responsive viewport aspect-ratio detection
  useEffect(() => {
    const mql = window.matchMedia('(max-width: 767px)');
    const handleViewportChange = (e) => {
      setIsPortrait(e.matches);
    };
    mql.addEventListener('change', handleViewportChange);
    return () => mql.removeEventListener('change', handleViewportChange);
  }, []);

  // Update dynamic CSS custom variables on the document element when theme toggles
  useEffect(() => {
    if (videoState !== 'fallback') {
      setVideoState('loading');
    }
    
    const root = document.documentElement;
    Object.entries(activeTheme.cssVariables).forEach(([key, val]) => {
      root.style.setProperty(key, val);
    });
    root.style.setProperty('--video-filter', activeTheme.videoFilter);
    
    const posterUrl = isPortrait 
      ? `/assets/${activeTheme.id} theme/thumbnail-portrait.png` 
      : `/assets/${activeTheme.id} theme/thumbnail.png`;
    root.style.setProperty('--poster-bg', `url("${posterUrl}")`);
  }, [currentThemeId, isPortrait, activeTheme]);

  // Touch handlers for responsive mobile finger swipes
  const handleTouchStart = (e) => {
    touchStartXRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    const touchEndX = e.changedTouches[0].clientX;
    const diffX = touchEndX - touchStartXRef.current;
    
    if (diffX > 70) {
      setMenuOpen(true);
    } else if (diffX < -70) {
      setMenuOpen(false);
    }
  };

  return (
    <div 
      className={`app-container theme-${activeTheme.id}`}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <VideoBackground
        activeTheme={activeTheme}
        isPortrait={isPortrait}
        videoState={videoState}
        setVideoState={setVideoState}
      />

      <div className="canvas-container">
        <Scene3D theme={activeTheme} />
      </div>

      <div className="glass-window-overlay" />

      <CanvasOverlay activeTheme={activeTheme} />

      <ThemeNavigation
        currentThemeId={currentThemeId}
        setCurrentThemeId={setCurrentThemeId}
        menuOpen={menuOpen}
        setMenuOpen={setMenuOpen}
        isPortrait={isPortrait}
      />

      <div className="content-container">
        <HeroSection activeTheme={activeTheme} videoState={videoState} />
        <FeatureSection activeTheme={activeTheme} />
        <StatusSection backendHealth={backendHealth} elements={elements} />
      </div>
    </div>
  );
}

export default App;
