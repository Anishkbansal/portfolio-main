import React, { useEffect, useRef } from 'react';
import './VideoBackground.css';

export default function VideoBackground({ activeTheme, isPortrait, videoState, setVideoState }) {
  const videoRef = useRef(null);
  const lastScrollYRef = useRef(0);
  const scrollVelocityRef = useRef(0);
  const isScrollingUpRef = useRef(false);

  const activeVideoSrc = isPortrait ? activeTheme.videoPortrait : activeTheme.videoLandscape;

  useEffect(() => {
    if (videoState === 'fallback') return;

    if (!activeVideoSrc) {
      if (videoState !== 'ready') {
        setVideoState('ready');
      }
      return;
    }
    
    const video = videoRef.current;
    if (!video) return;

    let animId;
    lastScrollYRef.current = window.scrollY || document.documentElement.scrollTop;
    scrollVelocityRef.current = 0;
    isScrollingUpRef.current = false;

    const handleScroll = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const scrollHeight = document.documentElement.scrollHeight;
      const clientHeight = document.documentElement.clientHeight;
      const scrollRatio = scrollTop / (scrollHeight - clientHeight || 1);

      document.documentElement.style.setProperty('--scroll-ratio', scrollRatio.toString());

      // Measure scroll speed (instant delta scroll frame offset)
      const delta = Math.abs(scrollTop - lastScrollYRef.current);
      
      // Detect scroll direction (up vs down)
      if (scrollTop < lastScrollYRef.current) {
        isScrollingUpRef.current = true;
      } else if (scrollTop > lastScrollYRef.current) {
        isScrollingUpRef.current = false;
      }
      
      lastScrollYRef.current = scrollTop;
      
      // Inject scroll speed to velocity accumulator
      scrollVelocityRef.current = Math.min(scrollVelocityRef.current + delta, 60);
    };

    // 60fps render loop to adjust playbackRate or step currentTime backwards
    const updateVideoPlayback = () => {
      // Exponentially decay scroll velocity
      scrollVelocityRef.current *= 0.93;
      if (scrollVelocityRef.current < 0.1) {
        scrollVelocityRef.current = 0;
        isScrollingUpRef.current = false; // Reset to forward play when scroll stops
      }

      // If scrolling up, pause the video and step currentTime backwards to simulate reverse playback
      if (isScrollingUpRef.current && scrollVelocityRef.current > 0) {
        if (!video.paused) {
          video.pause();
        }
        
        // Seek step proportional to scroll speed
        const step = Math.min(scrollVelocityRef.current * 0.0055, 0.22);
        let nextTime = video.currentTime - step;
        
        // Loop backward wrap-around logic
        if (nextTime <= 0.1) {
          nextTime = video.duration ? video.duration - 0.2 : 0.1;
        }
        video.currentTime = nextTime;
      } 
      else {
        // Forward looping:
        // 0.45x ambient playback speed when static, speeding up to 2.2x speed during active scrolling
        const targetRate = 0.45 + Math.min(scrollVelocityRef.current * 0.04, 1.75);
        
        // Smoothly interpolate (lerp) playbackRate to avoid harsh frame jumps
        const currentRate = video.playbackRate;
        const nextRate = currentRate + (targetRate - currentRate) * 0.12;
        
        // Prevent browser warnings/errors by clamping playbackRate
        video.playbackRate = Math.min(Math.max(nextRate, 0.15), 3.0);

        // Force video play state (never paused)
        if (video.paused && videoState === 'ready') {
          video.play().catch(() => {});
        }
      }

      animId = requestAnimationFrame(updateVideoPlayback);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    
    // Play video
    if (videoState === 'ready') {
      video.play().catch(() => {});
    }

    animId = requestAnimationFrame(updateVideoPlayback);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      cancelAnimationFrame(animId);
    };
  }, [activeVideoSrc, videoState]);

  if (videoState === 'fallback' || !activeVideoSrc) return null;

  return (
    <video
      ref={videoRef}
      key={activeVideoSrc}
      className={`bg-video ${videoState === 'ready' ? 'visible' : ''}`}
      src={activeVideoSrc}
      muted
      playsInline
      loop
      preload="auto"
      onCanPlayThrough={() => setVideoState('ready')}
      onLoadedData={() => {
        // Secondary load trigger just in case
        if (videoState !== 'ready') setVideoState('ready');
      }}
    />
  );
}
