/**
 * Ambient rose petals, golden dust, evening twinkling stars,
 * celebratory bursts, and floating hug hearts on a lightweight 2D canvas.
 */
(function () {
  const canvas = document.getElementById('particles-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let isEvening = false;

  const ambientParticles = [];
  const eveningStars = [];
  const burstParticles = [];

  const PETAL_COLORS = [
    'rgba(232, 148, 168, 0.58)',
    'rgba(244, 188, 198, 0.65)',
    'rgba(218, 120, 144, 0.52)',
    'rgba(246, 214, 198, 0.65)',
  ];

  const GOLD_COLORS = [
    'rgba(224, 182, 108, 0.78)',
    'rgba(250, 218, 152, 0.85)',
  ];

  const HEART_COLORS = [
    'rgba(232, 114, 142, 0.82)',
    'rgba(246, 152, 168, 0.85)',
    'rgba(244, 178, 138, 0.82)',
    'rgba(255, 224, 218, 0.88)',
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

    eveningStars.length = 0;
    const starCount = Math.min(55, Math.max(26, Math.floor((width * height) / 18000)));
    for (let i = 0; i < starCount; i++) {
      eveningStars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: 0.8 + Math.random() * 1.7,
        phase: Math.random() * Math.PI * 2,
        speed: 0.8 + Math.random() * 1.8,
      });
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

  function drawHeart(p, alpha) {
    const s = p.size;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.35);
    ctx.bezierCurveTo(0, 0, -s, 0, -s, s * 0.55);
    ctx.bezierCurveTo(-s, s * 1.05, 0, s * 1.35, 0, s * 1.65);
    ctx.bezierCurveTo(0, s * 1.35, s, s * 1.05, s, s * 0.55);
    ctx.bezierCurveTo(s, 0, 0, 0, 0, s * 0.35);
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

  function spawnBurst(originX, originY, count = 42) {
    if (prefersReducedMotion) return;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const velocity = 2.4 + Math.random() * 5.6;
      const isPetal = Math.random() > 0.42;
      burstParticles.push({
        kind: isPetal ? 'petal' : 'sparkle',
        x: originX,
        y: originY,
        vx: Math.cos(angle) * velocity,
        vy: Math.sin(angle) * velocity - 1.7,
        gravity: isPetal ? 0.055 : 0.03,
        drag: 0.985,
        size: isPetal ? 5 + Math.random() * 6 : 2 + Math.random() * 2.8,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.12,
        life: 1,
        decay: 0.008 + Math.random() * 0.009,
        color: isPetal
          ? PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)]
          : GOLD_COLORS[Math.floor(Math.random() * GOLD_COLORS.length)],
      });
    }
  }

  function spawnShower(count = 46) {
    if (prefersReducedMotion) return;
    for (let i = 0; i < count; i++) {
      const isPetal = Math.random() > 0.25;
      burstParticles.push({
        kind: isPetal ? 'petal' : 'sparkle',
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
        color: isPetal
          ? PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)]
          : GOLD_COLORS[Math.floor(Math.random() * GOLD_COLORS.length)],
      });
    }
  }

  function spawnHearts(originX, originY, count = 24) {
    if (prefersReducedMotion) return;
    for (let i = 0; i < count; i++) {
      const spreadX = (Math.random() - 0.5) * 6.4;
      const liftY = -2.8 - Math.random() * 4.4;
      burstParticles.push({
        kind: 'heart',
        x: originX + (Math.random() - 0.5) * 80,
        y: originY + (Math.random() - 0.5) * 24,
        vx: spreadX,
        vy: liftY,
        gravity: 0.028,
        drag: 0.986,
        size: 5 + Math.random() * 5.5,
        rotation: (Math.random() - 0.5) * 0.45,
        rotSpeed: (Math.random() - 0.5) * 0.03,
        life: 1,
        decay: 0.0085 + Math.random() * 0.006,
        color: HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)],
      });
    }
  }

  function setEveningMode(enabled) {
    isEvening = Boolean(enabled);
  }

  let tick = 0;
  function animate() {
    ctx.clearRect(0, 0, width, height);
    tick += 0.015;

    // Evening twinkling stars
    if (isEvening) {
      for (let i = 0; i < eveningStars.length; i++) {
        const s = eveningStars[i];
        const alpha = 0.22 + (Math.sin(tick * s.speed + s.phase) * 0.5 + 0.5) * 0.65;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = '#ffe5b4';
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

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
        drawPetal(p, isEvening ? 0.65 : 0.85);
      } else {
        drawSparkle(p, 0.65 + Math.sin(tick * 2 + p.swayPhase) * 0.25);
      }
    }

    // Burst, shower, and hug heart particles
    for (let i = burstParticles.length - 1; i >= 0; i--) {
      const p = burstParticles[i];
      p.vx *= p.drag;
      p.vy = p.vy * p.drag + p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.rotSpeed;
      p.life -= p.decay;

      if (p.life <= 0 || p.y > height + 50) {
        burstParticles.splice(i, 1);
        continue;
      }

      const alpha = Math.min(1, p.life * 1.4);
      if (p.kind === 'petal') {
        drawPetal(p, alpha);
      } else if (p.kind === 'heart') {
        drawHeart(p, alpha);
      } else {
        drawSparkle(p, alpha);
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

  window.LetterParticles = {
    spawnBurst,
    spawnShower,
    spawnHearts,
    setEveningMode,
  };
})();
