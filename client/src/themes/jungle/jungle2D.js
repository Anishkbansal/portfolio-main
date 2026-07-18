export function initJungle2D() {
  return {
    leaf: null,
    fadingTrails: [],
    spawnCooldown: 120
  };
}

const drawLeafShape = (c, x, y, size, rotation, opacity, shadowOffset) => {
  c.save();
  c.translate(x, y);
  c.rotate(rotation);
  
  if (shadowOffset > 2) {
    c.shadowColor = 'rgba(6, 12, 8, 0.35)';
    c.shadowBlur = 12;
    c.shadowOffsetY = shadowOffset;
    c.shadowOffsetX = shadowOffset * 0.3;
  } else {
    c.shadowColor = 'rgba(6, 12, 8, 0.15)';
    c.shadowBlur = 4;
    c.shadowOffsetY = 2;
  }

  // Draw leaf silhouette
  c.beginPath();
  c.moveTo(0, size * 0.8);
  // Curve left
  c.bezierCurveTo(-size * 0.6, size * 0.3, -size * 0.5, -size * 0.3, 0, -size * 0.8);
  // Curve right
  c.bezierCurveTo(size * 0.5, -size * 0.3, size * 0.6, size * 0.3, 0, size * 0.8);

  // Fill with rich leafy green
  c.fillStyle = `rgba(130, 190, 110, ${opacity * 0.95})`;
  c.fill();
  
  c.strokeStyle = `rgba(80, 140, 60, ${opacity * 0.5})`;
  c.lineWidth = 1.2;
  c.stroke();

  // Draw main vein
  c.beginPath();
  c.moveTo(0, size * 0.8);
  c.lineTo(0, -size * 0.8);
  c.strokeStyle = `rgba(180, 240, 160, ${opacity * 0.6})`;
  c.lineWidth = 1.0;
  c.stroke();

  c.restore();
};

export function updateJungle2D(canvas, ctx, state, time) {
  // 1. Draw & Update Drying Trails
  state.fadingTrails.forEach((t, tIndex) => {
    t.opacity -= 0.004;
    if (t.opacity <= 0) {
      state.fadingTrails.splice(tIndex, 1);
      return;
    }

    if (t.points.length > 1) {
      ctx.beginPath();
      ctx.moveTo(t.points[0].x, t.points[0].y);
      for (let i = 1; i < t.points.length; i++) {
        ctx.lineTo(t.points[i].x, t.points[i].y);
      }
      ctx.strokeStyle = `rgba(255, 255, 255, ${t.opacity * 0.09})`;
      ctx.lineWidth = t.size * 0.45;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
    }
  });

  // 2. Spawn leaf
  if (!state.leaf) {
    state.spawnCooldown--;
    if (state.spawnCooldown <= 0) {
      state.leaf = {
        x: Math.random() * canvas.width,
        y: -30,
        vx: (Math.random() - 0.5) * 1.5,
        vy: 1.2 + Math.random() * 0.8,
        size: 32 + Math.random() * 10,
        rotation: Math.random() * Math.PI * 2,
        vRotation: (Math.random() - 0.5) * 0.03,
        state: 'falling', // 'falling', 'stuck', 'glazing', 'detached'
        stickY: canvas.height * (0.2 + Math.random() * 0.4),
        stuckFrames: 0,
        maxStuckFrames: 120 + Math.floor(Math.random() * 60),
        slideDist: 0,
        maxSlideDist: 80 + Math.random() * 70,
        trail: [],
        opacity: 1.0,
        swingTime: Math.random() * 100,
        shadowOffset: 2
      };
    }
  } else {
    const p = state.leaf;
    
    // Draw active trail if glazing
    if (p.trail.length > 1) {
      ctx.beginPath();
      ctx.moveTo(p.trail[0].x, p.trail[0].y);
      for (let i = 1; i < p.trail.length; i++) {
        ctx.lineTo(p.trail[i].x, p.trail[i].y);
      }
      ctx.strokeStyle = `rgba(255, 255, 255, ${p.opacity * 0.12})`;
      ctx.lineWidth = p.size * 0.45;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
    }

    if (p.state === 'falling') {
      p.y += p.vy;
      p.x += p.vx + Math.sin(p.y * 0.02) * 0.3;
      p.rotation += p.vRotation;

      if (p.y >= p.stickY) {
        p.y = p.stickY;
        p.state = 'stuck';
        p.stuckFrames = 0;
        p.trail.push({ x: p.x, y: p.y });
      }
    } 
    else if (p.state === 'stuck') {
      p.stuckFrames++;
      p.x += Math.sin(p.stuckFrames * 0.1) * 0.05;
      p.y += 0.01;
      
      if (p.stuckFrames >= p.maxStuckFrames) {
        p.state = 'glazing';
      }
    } 
    else if (p.state === 'glazing') {
      const slideSpeed = 0.7;
      p.y += slideSpeed;
      p.slideDist += slideSpeed;
      p.x += Math.sin(p.y * 0.02) * 0.1;
      p.trail.push({ x: p.x, y: p.y });

      if (p.slideDist >= p.maxSlideDist) {
        p.state = 'detached';
        if (p.trail.length > 0) {
          state.fadingTrails.push({
            points: [...p.trail],
            size: p.size,
            opacity: p.opacity
          });
        }
        p.trail = [];
        p.vy = 0.8 + Math.random() * 0.4;
        p.vx = (Math.random() - 0.5) * 0.5;
      }
    } 
    else if (p.state === 'detached') {
      p.swingTime += 0.035;
      const swingX = Math.sin(p.swingTime * 2.2) * 1.6;
      p.x += p.vx + swingX;
      p.y += p.vy;
      p.rotation += Math.cos(p.swingTime * 1.5) * 0.035;
      p.shadowOffset = Math.min(p.shadowOffset + 0.35, 14);

      if (p.y > canvas.height * 0.8) {
        p.opacity = Math.max(0, (canvas.height - p.y) / (canvas.height * 0.2));
      }

      if (p.y >= canvas.height || p.opacity <= 0) {
        state.leaf = null;
        state.spawnCooldown = 180 + Math.random() * 240;
      }
    }

    if (state.leaf) {
      drawLeafShape(ctx, p.x, p.y, p.size, p.rotation, p.opacity, p.shadowOffset);
    }
  }
}
