/**
 * Ambient rose petals, golden dust sparkles & celebratory burst particles
 * Rendered on a lightweight GPU-friendly 2D canvas.
 */
(function () {
  const canvas = document.getElementById('particles-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  const ambientParticles = [];
  const burstParticles = [];

  const PETAL_COLORS = [
    'rgba(232, 148, 168, 0.58)',
    'rgba(244, 188, 198, 0.65)',
    'rgba(218, 120, 144, 0.52)',
    'rgba(246, 214, 198, 0.65)',
  ];

  const GOLD_COLORS = [
    'rgba(214, 172, 102, 0.72)',
    'rgba(242, 212, 152, 0.78)',
  ];

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function createAmbientParticle(randomY) {
    const isPetal = Math.random() > 0.45;
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -20,
      size: isPetal ? 5 + Math.random() * 6 : 1.5 + Math.random() * 2.5,
      speedY: isPetal ? 0.35 + Math.random() * 0.55 : 0.15 + Math.random() * 0.35,
      speedX: (Math.random() - 0.5) * 0.4,
      swayAmp: 0.4 + Math.random() * 0.8,
      swayPhase: Math.random() * Math.PI * 2,
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.02,
      isPetal,
      color: isPetal
        ? PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)]
        : GOLD_COLORS[Math.floor(Math.random() * GOLD_COLORS.length)],
    };
  }

  function initAmbient() {
    ambientParticles.length = 0;
    const count = prefersReducedMotion ? 10 : Math.min(34, Math.max(18, Math.floor(width / 42)));
    for (let i = 0; i < count; i++) {
      ambientParticles.push(createAmbientParticle(true));
    }
  }

  function drawPetal(p, alpha) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.moveTo(0, -p.size);
    ctx.bezierCurveTo(p.size * 0.9, -p.size * 0.4, p.size * 0.8, p.size * 0.8, 0, p.size);
    ctx.bezierCurveTo(-p.size * 0.8, p.size * 0.8, -p.size * 0.9, -p.size * 0.4, 0, -p.size);
    ctx.fill();
    ctx.restore();
  }

  function drawSparkle(p, alpha) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(0, 0, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /**
   * Celebratory burst of petals and golden sparkles
   * @param {number} originX
   * @param {number} originY
   * @param {number} count
   */
  function spawnBurst(originX, originY, count = 36) {
    if (prefersReducedMotion) return;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const velocity = 2.2 + Math.random() * 5.2;
      const isPetal = Math.random() > 0.35;
      burstParticles.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * velocity,
        vy: Math.sin(angle) * velocity - 1.6,
        gravity: isPetal ? 0.055 : 0.035,
        drag: 0.985,
        size: isPetal ? 5 + Math.random() * 6 : 2 + Math.random() * 2.5,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.12,
        life: 1,
        decay: 0.008 + Math.random() * 0.009,
        isPetal,
        color: isPetal
          ? PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)]
          : GOLD_COLORS[Math.floor(Math.random() * GOLD_COLORS.length)],
      });
    }
  }

  /**
   * Gentle shower of petals from top of viewport
   */
  function spawnShower(count = 42) {
    if (prefersReducedMotion) return;
    for (let i = 0; i < count; i++) {
      const isPetal = Math.random() > 0.25;
      burstParticles.push({
        x: Math.random() * width,
        y: -15 - Math.random() * 140,
        vx: (Math.random() - 0.5) * 1.8,
        vy: 1.5 + Math.random() * 2.4,
        gravity: 0.025,
        drag: 0.994,
        size: isPetal ? 6 + Math.random() * 6 : 2 + Math.random() * 2,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.08,
        life: 1,
        decay: 0.0045 + Math.random() * 0.004,
        isPetal,
        color: isPetal
          ? PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)]
          : GOLD_COLORS[Math.floor(Math.random() * GOLD_COLORS.length)],
      });
    }
  }

  let tick = 0;
  function animate() {
    ctx.clearRect(0, 0, width, height);
    tick += 0.015;

    // Ambient floating petals & golden dust
    for (let i = 0; i < ambientParticles.length; i++) {
      const p = ambientParticles[i];
      if (!prefersReducedMotion) {
        p.y += p.speedY;
        p.x += p.speedX + Math.sin(tick + p.swayPhase) * p.swayAmp * 0.35;
        p.rotation += p.rotSpeed;

        if (p.y > height + 20) {
          ambientParticles[i] = createAmbientParticle(false);
        }
        if (p.x < -20) p.x = width + 20;
        if (p.x > width + 20) p.x = -20;
      }

      if (p.isPetal) {
        drawPetal(p, 0.85);
      } else {
        drawSparkle(p, 0.65 + Math.sin(tick * 2 + p.swayPhase) * 0.25);
      }
    }

    // Burst / shower particles
    for (let i = burstParticles.length - 1; i >= 0; i--) {
      const p = burstParticles[i];
      p.vx *= p.drag;
      p.vy = p.vy * p.drag + p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.rotSpeed;
      p.life -= p.decay;

      if (p.life <= 0 || p.y > height + 40) {
        burstParticles.splice(i, 1);
        continue;
      }

      if (p.isPetal) {
        drawPetal(p, Math.min(1, p.life * 1.4));
      } else {
        drawSparkle(p, Math.min(1, p.life * 1.4));
      }
    }

    requestAnimationFrame(animate);
  }

  resize();
  initAmbient();
  animate();

  window.addEventListener('resize', () => {
    resize();
    initAmbient();
  });

  // Expose particle triggers for main.js
  window.LetterParticles = {
    spawnBurst,
    spawnShower,
  };
})();
