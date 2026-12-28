/**
 * Main interactive logic for the unfolding paper letter:
 * - 3D trifold open / close with realistic two-half wax seal crack
 * - Dynamic specular light sheen tracking mouse / device tilt
 * - 25-compliment Jar with progress counter & golden finale surprise
 * - Warm "Hug" button with fullscreen ripple, floating hearts & counter
 * - Day / Candlelight Evening theme switcher
 * - Gentle looping Web Audio Music Box + paper rustle sound effects
 */
(function () {
  const htmlEl = document.documentElement;
  const scene = document.getElementById('letter-scene');
  const tiltEl = document.getElementById('letter-tilt');
  const panelTop = document.querySelector('.panel--top');
  const panelBottom = document.querySelector('.panel--bottom');
  const waxSeal = document.getElementById('wax-seal');
  const stageHint = document.getElementById('stage-hint');
  const actionsBar = document.getElementById('letter-actions');
  const foldBtn = document.getElementById('fold-btn');
  const petalsBtn = document.getElementById('petals-btn');
  const hugBtn = document.getElementById('hug-btn');
  const hugCountEl = document.getElementById('hug-count');
  const hugRipple = document.getElementById('hug-ripple');
  const hugToast = document.getElementById('hug-toast');
  const bonusNoteEl = document.getElementById('bonus-note');
  const bonusText = document.getElementById('bonus-compliment');
  const counterEl = document.getElementById('compliment-counter');
  const progressBarEl = document.getElementById('compliment-progress-bar');
  const jarFinaleEl = document.getElementById('jar-finale');
  const nextComplimentBtn = document.getElementById('next-compliment-btn');
  const soundToggle = document.getElementById('sound-toggle');
  const musicToggle = document.getElementById('music-toggle');
  const themeToggle = document.getElementById('theme-toggle');

  const COMPLIMENT_JAR = [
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
    'У тебя потрясающее чувство юмора — ты умеешь рассмешить в любой момент.',
    'Твоя искренность и открытость — редчайшее сокровище в этом мире.',
    'Ты невероятно чуткая: ты замечаешь то, мимо чего проходят другие.',
    'С тобой даже тишина кажется уютной и тёплой.',
    'Ты вдохновляешь становиться добрее и светлее каждый день.',
    'У тебя безупречный вкус и совершенно особенное очарование.',
    'Ты умеешь поддержать так, что сразу вырастают крылья.',
    'В тебе удивительно сочетаются нежность и внутренняя сила.',
    'Каждая встреча и каждый разговор с тобой заряжают теплом надолго.',
    'Ты — живое доказательство того, что самые красивые люди красивы душой.',
    'Твоя улыбка способна разогнать даже самые хмурые тучи.',
    'Спасибо, что ты всегда остаёшься такой настоящей и светлой.',
    'Ты заслуживаешь самых красивых цветов, самых тёплых слов и самых счастливых дней.',
    'С тобой хочется делиться и большими радостями, и маленькими секретами.',
    'Ты — самая милая, самая красивая и самая добрая подружка на всей планете!',
  ];

  const HUG_MESSAGES = [
    'Крепко-крепко обнимаю тебя! 🤍',
    'Самые тёплые обнимашки в мире — только для тебя ✨',
    'Посылаю тебе огромную порцию уюта и тепла 🤍',
    'Обнимаю так сильно, чтобы все тревоги исчезли!',
    'Ты чудо — вот тебе ещё одна тёплая обнимашка 🌸',
    'Всегда рядом, даже на расстоянии 🤍',
  ];

  let isOpen = false;
  let isTransitioning = false;
  let soundEnabled = true;
  let musicPlaying = false;
  let isEvening = false;
  let complimentIndex = 0;
  let maxOpened = 1;
  let finaleUnlocked = false;
  let hugCount = 0;
  let audioCtx = null;
  let revealTimer = null;
  let toastTimer = null;
  let musicTimer = null;
  let musicStep = 0;

  /* --------------------------------------------------------------------------
     Exact Fold Offsets (keeps folded letter centered on every viewport)
     -------------------------------------------------------------------------- */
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

  /* --------------------------------------------------------------------------
     Web Audio: Paper Rustle, Wax Crack, Chimes & Gentle Music Box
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

  function playWaxCrackAndUnfold() {
    if (!soundEnabled) return;
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // 1. Crisp tiny wax crack pop
    const crackOsc = ctx.createOscillator();
    const crackGain = ctx.createGain();
    crackOsc.type = 'triangle';
    crackOsc.frequency.setValueAtTime(340, now);
    crackOsc.frequency.exponentialRampToValueAtTime(95, now + 0.06);
    crackGain.gain.setValueAtTime(0.08, now);
    crackGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);
    crackOsc.connect(crackGain);
    crackGain.connect(ctx.destination);
    crackOsc.start(now);
    crackOsc.stop(now + 0.08);

    // 2. Soft filtered paper rustle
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
    filter.frequency.setValueAtTime(1100, now + 0.14);
    filter.frequency.exponentialRampToValueAtTime(520, now + 0.56);
    filter.Q.value = 1.4;

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.001, now + 0.14);
    noiseGain.gain.linearRampToValueAtTime(0.052, now + 0.24);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.58);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start(now + 0.14);

    // 3. Warm Fmaj7 arpeggio chime
    const notes = [523.25, 659.25, 783.99, 987.77];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;

      const start = now + 0.24 + idx * 0.11;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.03, start + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.15);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 1.2);
    });
  }

  function playSoftClickChime(freqStart = 698.46, freqEnd = 880) {
    if (!soundEnabled) return;
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(freqEnd, now + 0.14);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.025, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.48);
  }

  // Gentle Music Box Lullaby (Dreamy waltz in F major)
  const MUSIC_BOX_NOTES = [
    523.25, 659.25, 783.99, 659.25, // C5 E5 G5 E5
    587.33, 698.46, 880.00, 698.46, // D5 F5 A5 F5
    523.25, 659.25, 783.99, 1046.5, // C5 E5 G5 C6
    880.00, 783.99, 659.25, 0,      // A5 G5 E5 rest
    440.00, 523.25, 659.25, 523.25, // A4 C5 E5 C5
    466.16, 587.33, 698.46, 587.33, // Bb4 D5 F5 D5
    523.25, 659.25, 783.99, 659.25, // C5 E5 G5 E5
    698.46, 0, 523.25, 0,           // F5 rest C5 rest
  ];

  function playMusicBoxNote(freq) {
    if (!freq) return;
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // Fundamental bell tone
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.028, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.45);

    // Subtle music-box tine harmonic (2x octave shimmer)
    const harm = ctx.createOscillator();
    const harmGain = ctx.createGain();
    harm.type = 'triangle';
    harm.frequency.value = freq * 2;
    harmGain.gain.setValueAtTime(0.0001, now);
    harmGain.gain.linearRampToValueAtTime(0.007, now + 0.01);
    harmGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);

    osc.connect(gain);
    gain.connect(ctx.destination);
    harm.connect(harmGain);
    harmGain.connect(ctx.destination);

    osc.start(now);
    harm.start(now);
    osc.stop(now + 1.5);
    harm.stop(now + 0.5);
  }

  function startMusicBox() {
    if (musicPlaying) return;
    musicPlaying = true;
    musicToggle.setAttribute('aria-pressed', 'true');
    musicToggle.classList.add('is-active');

    playMusicBoxNote(MUSIC_BOX_NOTES[musicStep % MUSIC_BOX_NOTES.length]);
    musicStep++;

    musicTimer = setInterval(() => {
      if (!musicPlaying) return;
      playMusicBoxNote(MUSIC_BOX_NOTES[musicStep % MUSIC_BOX_NOTES.length]);
      musicStep++;
    }, 540);
  }

  function stopMusicBox() {
    musicPlaying = false;
    musicToggle.setAttribute('aria-pressed', 'false');
    musicToggle.classList.remove('is-active');
    clearInterval(musicTimer);
    musicTimer = null;
  }

  /* --------------------------------------------------------------------------
     Unfold & Fold Letter
     -------------------------------------------------------------------------- */
  function openLetter(event) {
    if (isOpen || isTransitioning) return;
    isTransitioning = true;
    isOpen = true;

    tiltEl.style.transform = 'rotateX(0deg) rotateY(0deg)';
    waxSeal.classList.add('is-breaking');
    stageHint.classList.add('is-hidden');

    const rect = waxSeal.getBoundingClientRect();
    const burstX = event && event.clientX ? event.clientX : rect.left + rect.width / 2;
    const burstY = event && event.clientY ? event.clientY : rect.top + rect.height / 2;
    if (window.LetterParticles) {
      window.LetterParticles.spawnBurst(burstX, burstY, 44);
    }

    playWaxCrackAndUnfold();

    scene.classList.add('is-unfolding');
    requestAnimationFrame(() => {
      scene.classList.remove('is-folded');
      scene.classList.add('is-open');
    });

    clearTimeout(revealTimer);
    revealTimer = setTimeout(() => {
      scene.classList.remove('is-unfolding');
      scene.classList.add('is-revealed');
      actionsBar.classList.add('is-visible');
      actionsBar.setAttribute('aria-hidden', 'false');
      isTransitioning = false;
    }, 1050);
  }

  function closeLetter() {
    if (!isOpen || isTransitioning) return;
    isTransitioning = true;
    isOpen = false;

    clearTimeout(revealTimer);
    actionsBar.classList.remove('is-visible');
    actionsBar.setAttribute('aria-hidden', 'true');
    scene.classList.remove('is-revealed');

    playSoftClickChime(659.25, 523.25);

    setTimeout(() => {
      syncFoldOffsets();
      scene.classList.remove('is-open');
      scene.classList.add('is-folded');

      setTimeout(() => {
        waxSeal.classList.remove('is-breaking');
        stageHint.classList.remove('is-hidden');
        isTransitioning = false;
      }, 960);
    }, 220);
  }

  /* --------------------------------------------------------------------------
     Compliment Jar (25 notes + progress + finale surprise)
     -------------------------------------------------------------------------- */
  function updateComplimentJarUI() {
    const total = COMPLIMENT_JAR.length;
    const currentDisplay = complimentIndex + 1;
    counterEl.textContent = `${currentDisplay} из ${total}`;
    const pct = Math.min(100, Math.round((maxOpened / total) * 100));
    progressBarEl.style.width = `${pct}%`;

    if (maxOpened >= total && !finaleUnlocked) {
      finaleUnlocked = true;
      bonusNoteEl.classList.add('is-complete');
      jarFinaleEl.hidden = false;
      nextComplimentBtn.querySelector('span').textContent = 'Читать ещё раз';

      if (window.LetterParticles) {
        window.LetterParticles.spawnShower(55);
      }
      playSoftClickChime(587.33, 1046.5);
    }
  }

  nextComplimentBtn.addEventListener('click', () => {
    playSoftClickChime();
    bonusText.classList.add('is-switching');

    setTimeout(() => {
      complimentIndex = (complimentIndex + 1) % COMPLIMENT_JAR.length;
      if (complimentIndex + 1 > maxOpened) {
        maxOpened = complimentIndex + 1;
      }
      bonusText.textContent = COMPLIMENT_JAR[complimentIndex];
      bonusText.classList.remove('is-switching');
      updateComplimentJarUI();
    }, 220);
  });

  /* --------------------------------------------------------------------------
     Warm Hug Interaction
     -------------------------------------------------------------------------- */
  hugBtn.addEventListener('click', (e) => {
    hugCount++;
    hugCountEl.textContent = String(hugCount);
    hugCountEl.hidden = false;

    playSoftClickChime(523.25, 783.99);

    // Fullscreen warm glow pulse
    hugRipple.classList.remove('is-pulsing');
    void hugRipple.offsetWidth;
    hugRipple.classList.add('is-pulsing');

    // Floating hearts from button
    const rect = hugBtn.getBoundingClientRect();
    const x = e.clientX || rect.left + rect.width / 2;
    const y = e.clientY || rect.top;
    if (window.LetterParticles) {
      window.LetterParticles.spawnHearts(x, y, 24);
    }

    // Sweet toast message
    const msg = HUG_MESSAGES[(hugCount - 1) % HUG_MESSAGES.length];
    hugToast.textContent = msg;
    hugToast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      hugToast.classList.remove('is-visible');
    }, 2800);
  });

  /* --------------------------------------------------------------------------
     Top Controls & Other Listeners
     -------------------------------------------------------------------------- */
  waxSeal.addEventListener('click', (e) => {
    e.stopPropagation();
    openLetter(e);
  });

  scene.addEventListener('click', (e) => {
    if (!isOpen) {
      openLetter(e);
    }
  });

  foldBtn.addEventListener('click', closeLetter);

  petalsBtn.addEventListener('click', () => {
    playSoftClickChime();
    if (window.LetterParticles) {
      window.LetterParticles.spawnShower(50);
    }
  });

  soundToggle.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    soundToggle.setAttribute('aria-pressed', String(soundEnabled));
    if (soundEnabled) {
      playSoftClickChime();
    }
  });

  musicToggle.addEventListener('click', () => {
    if (musicPlaying) {
      stopMusicBox();
    } else {
      startMusicBox();
    }
  });

  themeToggle.addEventListener('click', () => {
    isEvening = !isEvening;
    htmlEl.setAttribute('data-theme', isEvening ? 'evening' : 'day');
    themeToggle.setAttribute('aria-pressed', String(isEvening));
    themeToggle.title = isEvening ? 'Светлый день' : 'Вечер при свечах';
    if (window.LetterParticles) {
      window.LetterParticles.setEveningMode(isEvening);
    }
    playSoftClickChime(isEvening ? 587.33 : 698.46, isEvening ? 440 : 880);
  });

  /* --------------------------------------------------------------------------
     Dynamic Paper Light Sheen & Subtle 3D Tilt (Desktop + Mobile Orientation)
     -------------------------------------------------------------------------- */
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (canHover && !prefersReducedMotion) {
    scene.addEventListener('mousemove', (e) => {
      const rect = scene.getBoundingClientRect();
      const px = ((e.clientX - rect.left) / rect.width) * 100;
      const py = ((e.clientY - rect.top) / rect.height) * 100;

      scene.style.setProperty('--sheen-x', `${px.toFixed(1)}%`);
      scene.style.setProperty('--sheen-y', `${py.toFixed(1)}%`);
      scene.style.setProperty('--sheen-opacity', '1');

      if (!isOpen) {
        const relX = (e.clientX - rect.left) / rect.width - 0.5;
        const relY = (e.clientY - rect.top) / rect.height - 0.5;
        tiltEl.style.transform = `rotateX(${(-relY * 10).toFixed(2)}deg) rotateY(${(relX * 12).toFixed(2)}deg)`;
      }
    });

    scene.addEventListener('mouseleave', () => {
      scene.style.setProperty('--sheen-opacity', '0');
      tiltEl.style.transform = 'rotateX(0deg) rotateY(0deg)';
    });
  } else if (!prefersReducedMotion && window.DeviceOrientationEvent) {
    window.addEventListener('deviceorientation', (e) => {
      if (e.gamma === null || e.beta === null) return;
      const clampedX = Math.max(-30, Math.min(30, e.gamma));
      const clampedY = Math.max(-30, Math.min(30, e.beta - 45));
      const px = 50 + (clampedX / 30) * 35;
      const py = 50 + (clampedY / 30) * 35;
      scene.style.setProperty('--sheen-x', `${px.toFixed(1)}%`);
      scene.style.setProperty('--sheen-y', `${py.toFixed(1)}%`);
      scene.style.setProperty('--sheen-opacity', '0.85');
    });
  }

  updateComplimentJarUI();
})();
