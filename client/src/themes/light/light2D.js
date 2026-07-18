export function initLight2D() {
  return {
    particles: [],
    spawnCooldown: 0
  };
}

export function updateLight2D(canvas, ctx, state, time) {
  // 1. Render Soft Shifting Sun Gradients
  const sunX = canvas.width * 0.2 + Math.sin(time * 0.07) * 100;
  const sunY = canvas.height * 0.25 + Math.cos(time * 0.09) * 80;

  ctx.save();
  const sunGrad = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 320);
  sunGrad.addColorStop(0, 'rgba(226, 135, 67, 0.08)'); // Warm amber sun flare
  sunGrad.addColorStop(0.5, 'rgba(59, 130, 246, 0.03)'); // Ocean blue halo
  sunGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = sunGrad;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 320, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 2. Spawn upward drifting amber solar dust
  if (state.particles.length < 40 && state.spawnCooldown-- <= 0) {
    state.particles.push({
      x: Math.random() * canvas.width,
      y: canvas.height + 20,
      vy: 0.6 + Math.random() * 1.2, // Float upward
      vx: (Math.random() - 0.5) * 0.5,
      size: 1.5 + Math.random() * 3.5,
      opacity: 0.4 + Math.random() * 0.4,
      color: Math.random() > 0.5 ? 'rgba(226, 135, 67, ' : 'rgba(217, 119, 6, ' // amber gold colors
    });
    state.spawnCooldown = 15 + Math.random() * 25;
  }

  // 3. Update and draw solar dust
  state.particles.forEach((p, index) => {
    p.y -= p.vy;
    p.x += p.vx + Math.sin(time * 0.5 + p.y * 0.01) * 0.2;

    // Remove if floats off top
    if (p.y < -20) {
      state.particles.splice(index, 1);
      return;
    }

    ctx.save();
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fillStyle = p.color + p.opacity + ')';
    ctx.shadowBlur = 4;
    ctx.shadowColor = 'rgba(226, 135, 67, 0.4)';
    ctx.fill();
    ctx.restore();
  });
}
