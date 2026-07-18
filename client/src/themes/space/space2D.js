export function initSpace2D() {
  return {
    shootingStars: [],
    spawnCooldown: 50,
    mouseTrail: [],
    ripples: [],
    isMouseDown: false,
    mouseX: -1000,
    mouseY: -1000
  };
}

export function updateSpace2D(canvas, ctx, state, time) {
  // 1. Register mouse listeners & handle cleanups between themes
  if (canvas._activeThemeId !== 'space') {
    if (canvas._cleanupSpaceListeners) {
      canvas._cleanupSpaceListeners();
    }

    const handleMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      if (Math.random() > 0.25) {
        state.mouseTrail.push({
          x: x,
          y: y,
          vx: (Math.random() - 0.5) * 1.5,
          vy: (Math.random() - 0.5) * 1.5,
          size: 1.5 + Math.random() * 3.5,
          opacity: 1.0,
          color: Math.random() > 0.5 ? '#FFFFFF' : '#9CA3AF' /* Monochrome Silver/Gray */
        });
      }
    };

    const handleMouseDown = (e) => {
      state.isMouseDown = true;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      // Trigger 2D expanding shockwave ripple (Silver-white)
      state.ripples.push({
        x: x,
        y: y,
        radius: 4,
        maxRadius: 180,
        opacity: 1.0,
        color: '#E5E7EB'
      });

      // Spawn click-triggered shooting star (Pure White)
      state.shootingStars.push({
        x: x,
        y: y,
        vx: 12 + Math.random() * 6,
        vy: 5 + Math.random() * 3,
        color: '#FFFFFF',
        opacity: 1.0
      });

      // Spawn supernova burst (Silver-white dust)
      for (let i = 0; i < 25; i++) {
        state.mouseTrail.push({
          x: x,
          y: y,
          vx: (Math.random() - 0.5) * 5.5,
          vy: (Math.random() - 0.5) * 5.5,
          size: 2.0 + Math.random() * 5.0,
          opacity: 1.0,
          color: Math.random() > 0.5 ? '#FFFFFF' : '#9CA3AF'
        });
      }
    };

    const handleMouseUp = () => {
      state.isMouseDown = false;
    };

    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mousedown', handleMouseDown);
    canvas.addEventListener('mouseup', handleMouseUp);
    canvas.addEventListener('mouseleave', handleMouseUp);

    canvas._cleanupSpaceListeners = () => {
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('mousedown', handleMouseDown);
      canvas.removeEventListener('mouseup', handleMouseUp);
      canvas.removeEventListener('mouseleave', handleMouseUp);
    };
    canvas._activeThemeId = 'space';
  }

  // 2. Render Shifting Silver-Gray Mists (Simulating Nebula)
  const scrollRatio = parseFloat(document.documentElement.style.getPropertyValue('--scroll-ratio') || '0');
  
  const purpleNebulaX = canvas.width * 0.25 + Math.sin(time * 0.08) * 120;
  const purpleNebulaY = canvas.height * 0.35 + Math.cos(time * 0.06 + scrollRatio * Math.PI) * 80;

  const cyanNebulaX = canvas.width * 0.75 + Math.cos(time * 0.07) * 150;
  const cyanNebulaY = canvas.height * 0.65 + Math.sin(time * 0.09 + scrollRatio * Math.PI) * 100;

  ctx.save();
  // Draw Silver Mist 1
  const purpleGrad = ctx.createRadialGradient(purpleNebulaX, purpleNebulaY, 10, purpleNebulaX, purpleNebulaY, 320);
  purpleGrad.addColorStop(0, 'rgba(229, 231, 235, 0.05)');
  purpleGrad.addColorStop(0.5, 'rgba(229, 231, 235, 0.01)');
  purpleGrad.addColorStop(1, 'rgba(229, 231, 235, 0)');
  ctx.fillStyle = purpleGrad;
  ctx.beginPath();
  ctx.arc(purpleNebulaX, purpleNebulaY, 320, 0, Math.PI * 2);
  ctx.fill();

  // Draw Slate Mist 2
  const cyanGrad = ctx.createRadialGradient(cyanNebulaX, cyanNebulaY, 10, cyanNebulaX, cyanNebulaY, 380);
  cyanGrad.addColorStop(0, 'rgba(156, 163, 175, 0.04)');
  cyanGrad.addColorStop(0.5, 'rgba(156, 163, 175, 0.01)');
  cyanGrad.addColorStop(1, 'rgba(156, 163, 175, 0)');
  ctx.fillStyle = cyanGrad;
  ctx.beginPath();
  ctx.arc(cyanNebulaX, cyanNebulaY, 380, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 3. Spawn shooting stars
  state.spawnCooldown--;
  if (state.shootingStars.length < 3 && state.spawnCooldown <= 0) {
    state.shootingStars.push({
      x: -120,
      y: Math.random() * canvas.height * 0.55,
      vx: 10 + Math.random() * 8,
      vy: 4 + Math.random() * 3,
      color: '#FFFFFF',
      opacity: 0.9 + Math.random() * 0.1
    });
    state.spawnCooldown = 90 + Math.random() * 150;
  }

  // 4. Update and draw shooting stars
  state.shootingStars.forEach((star, index) => {
    star.x += star.vx;
    star.y += star.vy;

    if (star.x > canvas.width + 150 || star.y > canvas.height + 150) {
      state.shootingStars.splice(index, 1);
      return;
    }

    ctx.save();
    const starGrad = ctx.createLinearGradient(star.x - star.vx * 3, star.y - star.vy * 3, star.x, star.y);
    starGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
    starGrad.addColorStop(0.7, 'rgba(229, 231, 235, 0.35)');
    starGrad.addColorStop(1, '#FFFFFF');

    ctx.beginPath();
    ctx.moveTo(star.x - star.vx * 3, star.y - star.vy * 3);
    ctx.lineTo(star.x, star.y);
    ctx.strokeStyle = starGrad;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.restore();
  });

  // 5. Black Hole Gravity Well
  if (state.isMouseDown && state.mouseX > -500) {
    state.mouseTrail.forEach((p) => {
      const dx = state.mouseX - p.x;
      const dy = state.mouseY - p.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > 5) {
        const pull = 0.45;
        p.vx += (dx / dist) * pull;
        p.vy += (dy / dist) * pull;
      }
    });
  }

  // 6. Draw Constellation lines
  ctx.save();
  ctx.lineWidth = 0.5;
  for (let i = 0; i < state.mouseTrail.length; i++) {
    for (let j = i + 1; j < state.mouseTrail.length; j++) {
      const p1 = state.mouseTrail[i];
      const p2 = state.mouseTrail[j];
      const dx = p1.x - p2.x;
      const dy = p1.y - p2.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < 85) {
        const opacity = (1 - dist / 85) * Math.min(p1.opacity, p2.opacity) * 0.28;
        ctx.strokeStyle = p1.color;
        ctx.globalAlpha = opacity;
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      }
    }
  }
  ctx.restore();

  // 7. Update and draw stardust particles
  state.mouseTrail.forEach((p, index) => {
    p.x += p.vx;
    p.y += p.vy;

    if (!state.isMouseDown) {
      p.vx *= 0.98;
      p.vy *= 0.98;
    }
    p.opacity -= 0.015;

    if (p.opacity <= 0) {
      state.mouseTrail.splice(index, 1);
      return;
    }

    ctx.save();
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.globalAlpha = p.opacity;
    ctx.shadowBlur = 8;
    ctx.shadowColor = p.color;
    ctx.fill();
    ctx.restore();
  });

  // 8. Update and draw 2D expanding shockwave ripples
  state.ripples.forEach((r, index) => {
    r.radius += 4.5;
    r.opacity = Math.max(0, 1 - r.radius / r.maxRadius);
    if (r.opacity <= 0) {
      state.ripples.splice(index, 1);
      return;
    }

    ctx.save();
    ctx.beginPath();
    ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
    ctx.strokeStyle = r.color;
    ctx.globalAlpha = r.opacity * 0.38;
    ctx.lineWidth = 3.0;
    ctx.stroke();
    ctx.restore();
  });
}
