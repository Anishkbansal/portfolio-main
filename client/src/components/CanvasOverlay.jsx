import React, { useEffect, useRef } from 'react';

export default function CanvasOverlay({ activeTheme }) {
  const canvasRef = useRef(null);
  const physicsStateRef = useRef(null);

  // Re-initialize the active theme's 2D canvas physics state when theme changes
  useEffect(() => {
    if (activeTheme.init2D) {
      physicsStateRef.current = activeTheme.init2D();
    } else {
      physicsStateRef.current = null;
    }
  }, [activeTheme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationId;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    const runLoop = (time) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      if (activeTheme.update2D && physicsStateRef.current) {
        activeTheme.update2D(canvas, ctx, physicsStateRef.current, time);
      }

      animationId = requestAnimationFrame(runLoop);
    };

    animationId = requestAnimationFrame(runLoop);

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationId);
    };
  }, [activeTheme]);

  return <canvas ref={canvasRef} className="glass-canvas" />;
}
