export function initHeaven2D() {
  return {
    particles: [],
    spawnCooldown: 100,
    raySweep: 0
  };
}

const drawGoldenDrop = (ctx, x, y, size, opacity) => {
  ctx.save();
  ctx.translate(x, y);

  // Soft glowing golden halo
  const glowGrad = ctx.createRadialGradient(0, 0, 1, 0, 0, size);
  glowGrad.addColorStop(0, `rgba(255, 235, 170, ${opacity * 0.95})`);
  glowGrad.addColorStop(0.2, `rgba(255, 225, 123, ${opacity * 0.75})`);
  glowGrad.addColorStop(0.5, `rgba(255, 220, 100, ${opacity * 0.25})`);
  glowGrad.addColorStop(1, 'rgba(255, 220, 100, 0)');

  ctx.beginPath();
  ctx.arc(0, 0, size, 0, Math.PI * 2);
  ctx.fillStyle = glowGrad;
  ctx.fill();

  ctx.restore();
};

export function updateHeaven2D(canvas, ctx, state, time) {
  // 1. Draw Mirror Ray Reflection Sweeping Screen (Glass Window Reflexes)
  // We compute ray center position based on time and scroll ratio to animate reflection sweep
  const scrollRatio = parseFloat(document.documentElement.style.getPropertyValue('--scroll-ratio') || '0');
  const rayCenter = (0.5 + Math.sin(time * 0.2 + scrollRatio * Math.PI * 0.8) * 0.45) * canvas.width;
  const rayWidth = canvas.width * 0.35;

  ctx.save();
  const rayGrad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  rayGrad.addColorStop(0, 'rgba(255, 245, 220, 0)');
  
  // Safe boundaries for gradient stops
  const stop1 = Math.max(0, Math.min(1, (rayCenter - rayWidth) / canvas.width));
  const stop2 = Math.max(0, Math.min(1, rayCenter / canvas.width));
  const stop3 = Math.max(0, Math.min(1, (rayCenter + rayWidth) / canvas.width));

  rayGrad.addColorStop(stop1, 'rgba(255, 245, 220, 0)');
  rayGrad.addColorStop(stop2, 'rgba(255, 235, 170, 0.075)'); // Soft sunbeam reflection on the mirror/glass pane
  rayGrad.addColorStop(stop3, 'rgba(255, 245, 220, 0)');
  rayGrad.addColorStop(1, 'rgba(255, 245, 220, 0)');

  ctx.fillStyle = rayGrad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.restore();

  // 2. Spawn golden drops at lower frequency
  state.spawnCooldown--;
  if (state.particles.length < 15 && state.spawnCooldown <= 0) {
    state.particles.push({
      x: Math.random() * canvas.width,
      y: -20,
      vx: (Math.random() - 0.5) * 0.4,
      vy: 0.8 + Math.random() * 0.6, // Slow celestial descent speed
      size: 15 + Math.random() * 25,
      opacity: 0.8 + Math.random() * 0.2,
      swaySeed: Math.random() * 100
    });
    // Lower frequency spawn cooldown compared to Sakura or Jungle theme
    state.spawnCooldown = 200 + Math.random() * 240; 
  }

  // 3. Update and draw particles falling straight through (no mirror glazing/sticking)
  state.particles.forEach((p, index) => {
    p.y += p.vy;
    p.x += p.vx + Math.sin(p.y * 0.01 + p.swaySeed) * 0.25;

    // Fade out near bottom of screen
    if (p.y > canvas.height * 0.85) {
      p.opacity = Math.max(0, (canvas.height - p.y) / (canvas.height * 0.15));
    }

    if (p.y >= canvas.height || p.opacity <= 0) {
      state.particles.splice(index, 1);
      return;
    }

    drawGoldenDrop(ctx, p.x, p.y, p.size, p.opacity);
  });
}
