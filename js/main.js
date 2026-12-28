/**
 * Main interactive logic for the unfolding paper letter:
 * - 3D trifold open / close state machine
 * - Subtle 3D tilt parallax on folded letter
 * - Gentle synthesized paper rustle & warm chime (Web Audio API)
 * - Rotating bonus compliments for the best friend
 */
(function () {
  const scene = document.getElementById('letter-scene');
  const tiltEl = document.getElementById('letter-tilt');
  const panelTop = document.querySelector('.panel--top');
  const panelBottom = document.querySelector('.panel--bottom');
  const waxSeal = document.getElementById('wax-seal');

  /* Keep folded letter perfectly centered by matching exact flap heights */
  function syncFoldOffsets() {
    if (!panelTop || !panelBottom) return;
    scene.style.setProperty('--fold-top-offset', `${panelTop.offsetHeight}px`);
    scene.style.setProperty('--fold-bottom-offset', `${panelBottom.offsetHeight}px`);
  }

  syncFoldOffsets();
  window.addEventListener('resize', syncFoldOffsets);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(syncFoldOffsets);
  }
  const stageHint = document.getElementById('stage-hint');
  const actionsBar = document.getElementById('letter-actions');
  const foldBtn = document.getElementById('fold-btn');
  const petalsBtn = document.getElementById('petals-btn');
  const bonusText = document.getElementById('bonus-compliment');
  const nextComplimentBtn = document.getElementById('next-compliment-btn');
  const soundToggle = document.getElementById('sound-toggle');

  const BONUS_COMPLIMENTS = [
    'С тобой даже самый обычный день превращается в маленькое чудо.',
    'Твоя доброта — настоящая суперсила, которая согревает всех вокруг.',
    'У тебя самый заразительный и светлый смех на свете.',
    'Ты умеешь найти нужные слова именно тогда, когда они больше всего нужны.',
    'Твоей красотой и нежностью можно любоваться бесконечно.',
    'Рядом с тобой всегда легко быть собой — это бесценный подарок.',
    'Ты делаешь этот мир красивее просто тем, что ты в нём есть.',
    'Твоё большое сердце заслуживает только самого светлого счастья.',
    'Ты — та самая подружка, о которой можно только мечтать.',
    'Пусть твои прекрасные глаза всегда сияют от радости!',
  ];

  let isOpen = false;
  let isTransitioning = false;
  let soundEnabled = true;
  let complimentIndex = 0;
  let audioCtx = null;
  let revealTimer = null;

  /* --------------------------------------------------------------------------
     Gentle Web Audio Sound Effects (No external audio files required)
     -------------------------------------------------------------------------- */
  function getAudioContext() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        audioCtx = new AudioContextClass();
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    return audioCtx;
  }

  function playPaperUnfoldSound() {
    if (!soundEnabled) return;
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // 1. Soft filtered noise (paper rustle)
    const bufferSize = Math.floor(ctx.sampleRate * 0.45);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1100, now);
    filter.frequency.exponentialRampToValueAtTime(520, now + 0.42);
    filter.Q.value = 1.4;

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.001, now);
    noiseGain.gain.linearRampToValueAtTime(0.055, now + 0.12);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.44);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start(now);

    // 2. Warm delicate arpeggio chime (Fmaj7)
    const notes = [523.25, 659.25, 783.99, 987.77];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;

      const start = now + 0.18 + idx * 0.11;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.032, start + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.15);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 1.2);
    });
  }

  function playSoftClickChime() {
    if (!soundEnabled) return;
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(698.46, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.14);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.025, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.48);
  }

  /* --------------------------------------------------------------------------
     Unfold & Fold Letter
     -------------------------------------------------------------------------- */
  function openLetter(event) {
    if (isOpen || isTransitioning) return;
    isTransitioning = true;
    isOpen = true;

    // Reset any hover tilt
    tiltEl.style.transform = 'rotateX(0deg) rotateY(0deg)';

    // Break wax seal & spawn celebratory particle burst
    waxSeal.classList.add('is-breaking');
    stageHint.classList.add('is-hidden');

    const rect = waxSeal.getBoundingClientRect();
    const burstX = event && event.clientX ? event.clientX : rect.left + rect.width / 2;
    const burstY = event && event.clientY ? event.clientY : rect.top + rect.height / 2;
    if (window.LetterParticles) {
      window.LetterParticles.spawnBurst(burstX, burstY, 40);
    }

    playPaperUnfoldSound();

    // Begin 3D unfolding
    scene.classList.add('is-unfolding');
    requestAnimationFrame(() => {
      scene.classList.remove('is-folded');
      scene.classList.add('is-open');
    });

    // Reveal inner compliments smoothly once paper is flattening
    clearTimeout(revealTimer);
    revealTimer = setTimeout(() => {
      scene.classList.remove('is-unfolding');
      scene.classList.add('is-revealed');
      actionsBar.classList.add('is-visible');
      actionsBar.setAttribute('aria-hidden', 'false');
      isTransitioning = false;
    }, 950);
  }

  function closeLetter() {
    if (!isOpen || isTransitioning) return;
    isTransitioning = true;
    isOpen = false;

    clearTimeout(revealTimer);
    actionsBar.classList.remove('is-visible');
    actionsBar.setAttribute('aria-hidden', 'true');
    scene.classList.remove('is-revealed');

    playSoftClickChime();

    setTimeout(() => {
      scene.classList.remove('is-open');
      scene.classList.add('is-folded');

      setTimeout(() => {
        waxSeal.classList.remove('is-breaking');
        stageHint.classList.remove('is-hidden');
        isTransitioning = false;
      }, 950);
    }, 220);
  }

  /* --------------------------------------------------------------------------
     Event Listeners
     -------------------------------------------------------------------------- */
  waxSeal.addEventListener('click', (e) => {
    e.stopPropagation();
    openLetter(e);
  });

  // Also allow clicking anywhere on the folded packet to open
  scene.addEventListener('click', (e) => {
    if (!isOpen) {
      openLetter(e);
    }
  });

  foldBtn.addEventListener('click', closeLetter);

  petalsBtn.addEventListener('click', () => {
    playSoftClickChime();
    if (window.LetterParticles) {
      window.LetterParticles.spawnShower(48);
    }
  });

  nextComplimentBtn.addEventListener('click', () => {
    playSoftClickChime();
    bonusText.classList.add('is-switching');

    setTimeout(() => {
      complimentIndex = (complimentIndex + 1) % BONUS_COMPLIMENTS.length;
      bonusText.textContent = BONUS_COMPLIMENTS[complimentIndex];
      bonusText.classList.remove('is-switching');
    }, 230);
  });

  soundToggle.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    soundToggle.setAttribute('aria-pressed', String(soundEnabled));
    if (soundEnabled) {
      playSoftClickChime();
    }
  });

  // Subtle 3D tilt parallax when hovering over the folded letter (desktop)
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (canHover && !prefersReducedMotion) {
    scene.addEventListener('mousemove', (e) => {
      if (isOpen) return;
      const rect = scene.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / rect.width - 0.5;
      const relY = (e.clientY - rect.top) / rect.height - 0.5;
      const rotateY = relX * 12;
      const rotateX = -relY * 10;
      tiltEl.style.transform = `rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
    });

    scene.addEventListener('mouseleave', () => {
      tiltEl.style.transform = 'rotateX(0deg) rotateY(0deg)';
    });
  }
})();
