(() => {
  // =========================================================================
  // 1. COUNTDOWN GATE (01.01.2027) + 'vedant' SECRET UNLOCK
  // =========================================================================
  const TARGET_TIME = new Date('2027-01-01T00:00:00').getTime();
  const countdownGate = document.getElementById('countdownGate');
  const gateTimerEl = document.getElementById('gateCountdownTimer');
  const nyCountdownEl = document.getElementById('nyCountdown');
  let gateUnlocked = false;
  let secretBuffer = '';

  function unlockGate() {
    if (gateUnlocked) return;
    gateUnlocked = true;
    if (countdownGate) countdownGate.classList.add('ended');
  }

  function updateCountdowns() {
    const diff = TARGET_TIME - Date.now();
    if (diff <= 0) {
      if (gateTimerEl) gateTimerEl.textContent = '00D : 00H : 00M : 00S';
      if (nyCountdownEl) nyCountdownEl.textContent = 'HAPPY NEW YEAR 2027 ✦';
      unlockGate();
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);
    const pad = (n) => String(n).padStart(2, '0');
    const formatted = `${pad(days)}D : ${pad(hours)}H : ${pad(mins)}M : ${pad(secs)}S`;

    if (gateTimerEl) gateTimerEl.textContent = formatted;
    if (nyCountdownEl) nyCountdownEl.textContent = formatted;
  }

  updateCountdowns();
  setInterval(updateCountdowns, 1000);

  window.addEventListener('keydown', (e) => {
    if (gateUnlocked) return;
    if (e.key.length === 1) {
      secretBuffer = (secretBuffer + e.key.toLowerCase()).slice(-6);
      if (secretBuffer === 'vedant') {
        unlockGate();
      }
    }
  });

  // =========================================================================
  // 2. AUDIO ENGINE (MAIN ZINE SONG + JULY 19 NOTE SONG)
  // =========================================================================
  const siteSong = document.getElementById('siteSong');
  const bgSong = document.getElementById('bgSong');
  const toggleAudioBtn = document.getElementById('toggleAudioBtn');
  let siteSongWanted = true;

  function playSiteSong() {
    if (!siteSong || !siteSongWanted) return;
    siteSong.volume = 0.65;
    siteSong.play().catch(() => {});
  }

  // =========================================================================
  // 3. CONFETTI ENGINE
  // =========================================================================
  const confettiCanvas = document.getElementById('confettiCanvas');
  const cCtx = confettiCanvas ? confettiCanvas.getContext('2d') : null;
  let confettiPieces = [];
  let confettiRaf = 0;

  function resizeConfetti() {
    if (!confettiCanvas) return;
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }
  resizeConfetti();
  window.addEventListener('resize', resizeConfetti);

  function burstConfetti(count = 95) {
    if (!confettiCanvas || !cCtx) return;
    const colors = ['#d94e28', '#e6c280', '#181818', '#f7f5f0', '#b83d1c'];
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.4;
      const speed = 6 + Math.random() * 11;
      confettiPieces.push({
        x: window.innerWidth * (0.2 + Math.random() * 0.6),
        y: window.innerHeight * 0.65,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3,
        size: 5 + Math.random() * 6,
        color: colors[Math.floor(Math.random() * colors.length)],
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.25,
        life: 1
      });
    }
    if (!confettiRaf) animateConfetti();
  }

  function animateConfetti() {
    if (!cCtx || !confettiCanvas) return;
    cCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    for (let i = confettiPieces.length - 1; i >= 0; i--) {
      const p = confettiPieces[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.28;
      p.vx *= 0.99;
      p.rot += p.vRot;
      p.life -= 0.008;
      if (p.life <= 0 || p.y > confettiCanvas.height + 30) {
        confettiPieces.splice(i, 1);
        continue;
      }
      cCtx.save();
      cCtx.globalAlpha = Math.max(0, p.life);
      cCtx.translate(p.x, p.y);
      cCtx.rotate(p.rot);
      cCtx.fillStyle = p.color;
      cCtx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      cCtx.restore();
    }
    if (confettiPieces.length > 0) {
      confettiRaf = requestAnimationFrame(animateConfetti);
    } else {
      confettiRaf = 0;
    }
  }

  const celebrateBtn = document.getElementById('celebrateBtn');
  if (celebrateBtn) {
    celebrateBtn.addEventListener('click', () => burstConfetti(120));
  }

  // =========================================================================
  // 4. FLOWER BLOOM & PARTING CURTAIN
  // =========================================================================
  const flowerOverlay = document.getElementById('flowerBloomOverlay');
  const flowerCanvas = document.getElementById('flowerBloomCanvas');
  const fCtx = flowerCanvas ? flowerCanvas.getContext('2d') : null;

  function playFlowerBloom() {
    if (!flowerOverlay || !flowerCanvas || !fCtx) return;
    flowerCanvas.width = window.innerWidth;
    flowerCanvas.height = window.innerHeight;
    flowerOverlay.classList.remove('fading');
    flowerOverlay.classList.add('active');

    const petals = Array.from({ length: 42 }, (_, i) => ({
      angle: (i / 42) * Math.PI * 2 + Math.random() * 0.2,
      dist: 0,
      speed: 2.2 + Math.random() * 4.5,
      size: 10 + Math.random() * 18,
      color: i % 3 === 0 ? '#d94e28' : i % 3 === 1 ? '#e8c49a' : '#f4e4d4',
      rot: Math.random() * Math.PI * 2
    }));

    const start = performance.now();
    const duration = 1300;

    function tick(now) {
      const t = Math.min(1, (now - start) / duration);
      fCtx.clearRect(0, 0, flowerCanvas.width, flowerCanvas.height);
      const cx = flowerCanvas.width / 2;
      const cy = flowerCanvas.height / 2;

      petals.forEach((p) => {
        p.dist += p.speed * (1 + t * 2.4);
        const x = cx + Math.cos(p.angle) * p.dist;
        const y = cy + Math.sin(p.angle) * p.dist;
        fCtx.save();
        fCtx.translate(x, y);
        fCtx.rotate(p.angle + p.rot + t * 2);
        fCtx.globalAlpha = 1 - t * 0.85;
        fCtx.fillStyle = p.color;
        fCtx.beginPath();
        fCtx.ellipse(0, 0, p.size, p.size * 0.52, 0, 0, Math.PI * 2);
        fCtx.fill();
        fCtx.restore();
      });

      if (t < 1) {
        requestAnimationFrame(tick);
      } else {
        flowerOverlay.classList.add('fading');
        setTimeout(() => {
          flowerOverlay.classList.remove('active', 'fading');
        }, 550);
      }
    }
    requestAnimationFrame(tick);
  }

  const replayBloomBtn = document.getElementById('replayBloomBtn');
  if (replayBloomBtn) {
    replayBloomBtn.addEventListener('click', playFlowerBloom);
  }

  // =========================================================================
  // 5. INTRO SCREEN
  // =========================================================================
  const introScreen = document.getElementById('introScreen');
  const enterIssueBtn = document.getElementById('enterIssueBtn');
  if (enterIssueBtn && introScreen) {
    enterIssueBtn.addEventListener('click', () => {
      introScreen.classList.add('dismissed');
      playSiteSong();
      playFlowerBloom();
      setTimeout(() => burstConfetti(90), 350);
    });
  }

  // =========================================================================
  // 6. KISSY SPAM
  // =========================================================================
  const kissySpamBtn = document.getElementById('kissySpamBtn');
  if (kissySpamBtn) {
    kissySpamBtn.addEventListener('click', () => {
      const emojis = ['😘', '💋', '❤️', '🥰', '💕'];
      for (let i = 0; i < 24; i++) {
        const el = document.createElement('span');
        el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
        el.style.cssText = `
          position: fixed;
          left: ${8 + Math.random() * 84}vw;
          bottom: -40px;
          font-size: ${22 + Math.random() * 24}px;
          pointer-events: none;
          z-index: 9998;
          transition: transform ${1.2 + Math.random() * 1.1}s cubic-bezier(0.22, 1, 0.36, 1), opacity 1.6s ease;
        `;
        document.body.appendChild(el);
        requestAnimationFrame(() => {
          el.style.transform = `translate3d(${(Math.random() - 0.5) * 140}px, -${65 + Math.random() * 45}vh, 0) rotate(${(Math.random() - 0.5) * 40}deg)`;
          el.style.opacity = '0';
        });
        setTimeout(() => el.remove(), 2400);
      }
    });
  }

  // =========================================================================
  // 7. SILK FABRIC TRANSITION OVERLAY
  // =========================================================================
  const silkOverlay = document.getElementById('silkOverlay');
  const silkCanvas = document.getElementById('silkCanvas');
  const sCtx = silkCanvas ? silkCanvas.getContext('2d') : null;

  const SILK_SHADES = {
    champagneGold: ['#d9c29c', '#f2e4c8', '#b89b6a'],
    midnightNavy: ['#161b2e', '#263052', '#0e111f'],
    burgundy: ['#3d131a', '#6b202c', '#24090e']
  };

  function runSilkSweep(shadeName = 'champagneGold', onMidpoint) {
    if (!silkOverlay || !silkCanvas || !sCtx) {
      if (onMidpoint) onMidpoint();
      return;
    }
    const palette = SILK_SHADES[shadeName] || SILK_SHADES.champagneGold;
    silkCanvas.width = window.innerWidth;
    silkCanvas.height = window.innerHeight;
    silkOverlay.classList.add('is-active');

    const start = performance.now();
    const total = 760;
    let swapped = false;

    function draw(now) {
      const t = Math.min(1, (now - start) / total);
      const w = silkCanvas.width;
      const h = silkCanvas.height;
      sCtx.clearRect(0, 0, w, h);

      if (t >= 0.48 && !swapped) {
        swapped = true;
        if (onMidpoint) onMidpoint();
      }

      const cover = t < 0.5 ? t * 2 : (1 - t) * 2;
      const grad = sCtx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, palette[0]);
      grad.addColorStop(0.5, palette[1]);
      grad.addColorStop(1, palette[2]);

      sCtx.save();
      sCtx.globalAlpha = Math.min(1, cover * 1.15);
      sCtx.fillStyle = grad;
      sCtx.fillRect(0, 0, w, h);
      sCtx.restore();

      if (t < 1) {
        requestAnimationFrame(draw);
      } else {
        silkOverlay.classList.remove('is-active');
      }
    }
    requestAnimationFrame(draw);
  }

  document.querySelectorAll('.silk-jump-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.dataset.target;
      const shade = btn.dataset.shade || 'champagneGold';
      runSilkSweep(shade, () => {
        const el = document.getElementById(targetId);
        if (el) el.scrollIntoView({ behavior: 'auto', block: 'start' });
      });
    });
  });

  // =========================================================================
  // 8. HOLD-TO-PRINT HEARTFELT DISPATCH
  // =========================================================================
  const dispatchText =
    "To my favorite person going into 2027:\n\nThank you for staying through the chaos, the quiet overthinking, and every unpredictable turn this year threw at us. You made the hard months lighter and the good days unforgettable.\n\nNo matter what 2027 brings, I want to walk through every single chapter of it with you.";
  const dispatchPaper = document.getElementById('dispatchPaper');
  const dispatchFill = document.getElementById('dispatchFill');
  const dispatchPct = document.getElementById('dispatchPct');
  const dispatchStamp = document.getElementById('dispatchStamp');
  const holdPrintBtn = document.getElementById('holdPrintBtn');
  const instantPrintBtn = document.getElementById('instantPrintBtn');
  const reprintBtn = document.getElementById('reprintBtn');

  let printIndex = 0;
  let printTimer = null;

  function renderDispatch() {
    if (!dispatchPaper) return;
    if (printIndex === 0) {
      dispatchPaper.innerHTML = '<span class="dispatch-placeholder">Press and hold below to print your letter...</span>';
    } else {
      const shown = dispatchText.slice(0, printIndex);
      const cursor = printIndex < dispatchText.length ? '<span class="dispatch-cursor"></span>' : '';
      dispatchPaper.innerHTML = shown.replace(/\n/g, '<br>') + cursor;
    }
    const pct = Math.round((printIndex / dispatchText.length) * 100);
    if (dispatchFill) dispatchFill.style.width = `${pct}%`;
    if (dispatchPct) dispatchPct.textContent = `${pct}% PRINTED`;
    if (dispatchStamp) dispatchStamp.classList.toggle('visible', printIndex >= dispatchText.length);
  }

  function startPrinting() {
    if (printTimer || printIndex >= dispatchText.length) return;
    printTimer = setInterval(() => {
      printIndex = Math.min(dispatchText.length, printIndex + 3);
      renderDispatch();
      if (printIndex >= dispatchText.length) stopPrinting();
    }, 32);
  }

  function stopPrinting() {
    if (printTimer) {
      clearInterval(printTimer);
      printTimer = null;
    }
  }

  if (holdPrintBtn) {
    holdPrintBtn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      startPrinting();
    });
    window.addEventListener('pointerup', stopPrinting);
    window.addEventListener('pointercancel', stopPrinting);
  }

  if (instantPrintBtn) {
    instantPrintBtn.addEventListener('click', () => {
      stopPrinting();
      printIndex = dispatchText.length;
      renderDispatch();
    });
  }

  if (reprintBtn) {
    reprintBtn.addEventListener('click', () => {
      stopPrinting();
      printIndex = 0;
      renderDispatch();
    });
  }

  // =========================================================================
  // 9. OPEN WHEN ENVELOPES
  // =========================================================================
  const envBtns = document.querySelectorAll('.env');
  const noteDisplay = document.getElementById('noteDisplay');
  envBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      envBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      if (noteDisplay) noteDisplay.textContent = btn.dataset.note || '';
    });
  });

  // =========================================================================
  // 10. INTERACTIVE 2027 BUCKET LIST
  // =========================================================================
  const bucketListEl = document.getElementById('bucketList');
  const wishInput = document.getElementById('wishInput');
  const addWishBtn = document.getElementById('addWishBtn');
  const BUCKET_KEY = 'ny2027_bucket_list';

  const defaultWishes = [
    { text: 'Late-night sneaky drive with our playlist', done: false },
    { text: 'Take a whole roll of Polaroids together', done: false },
    { text: 'Watch a sunset with street food & zero rush', done: false },
    { text: 'Celebrate every big win we get in 2027', done: false }
  ];

  let wishes = defaultWishes;
  try {
    const saved = JSON.parse(localStorage.getItem(BUCKET_KEY));
    if (Array.isArray(saved) && saved.length) wishes = saved;
  } catch {}

  function saveWishes() {
    try { localStorage.setItem(BUCKET_KEY, JSON.stringify(wishes)); } catch {}
  }

  function renderBucket() {
    if (!bucketListEl) return;
    bucketListEl.innerHTML = '';
    wishes.forEach((item, idx) => {
      const li = document.createElement('li');
      if (item.done) li.classList.add('done');

      const span = document.createElement('span');
      span.className = 'checklist-item-text';
      span.textContent = `${item.done ? '✓ ' : '○ '}${item.text}`;
      span.addEventListener('click', () => {
        wishes[idx].done = !wishes[idx].done;
        saveWishes();
        renderBucket();
      });

      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'delete-wish-btn';
      del.textContent = '×';
      del.addEventListener('click', () => {
        wishes.splice(idx, 1);
        saveWishes();
        renderBucket();
      });

      li.append(span, del);
      bucketListEl.appendChild(li);
    });
  }

  function addWish() {
    if (!wishInput) return;
    const text = wishInput.value.trim();
    if (!text) return;
    wishes.push({ text, done: false });
    wishInput.value = '';
    saveWishes();
    renderBucket();
  }

  if (addWishBtn) addWishBtn.addEventListener('click', addWish);
  if (wishInput) {
    wishInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') addWish();
    });
  }
  renderBucket();

  // =========================================================================
  // 11. 2027 REFLECTION & VIBE TAGS
  // =========================================================================
  const vibeBtns = document.querySelectorAll('.vibe-tag');
  const reflectionInput = document.getElementById('reflectionInput');
  const saveReflectionBtn = document.getElementById('saveReflectionBtn');
  const reflectionStatus = document.getElementById('reflectionStatus');
  const REFLECTION_KEY = 'ny2027_reflection';
  let selectedVibe = '';

  try {
    const saved = JSON.parse(localStorage.getItem(REFLECTION_KEY));
    if (saved) {
      selectedVibe = saved.vibe || '';
      if (reflectionInput && saved.note) reflectionInput.value = saved.note;
      if (reflectionStatus && (saved.vibe || saved.note)) {
        reflectionStatus.textContent = `Saved for 2027${saved.vibe ? ` • Vibe: ${saved.vibe}` : ''}${saved.note ? ` — "${saved.note}"` : ''}`;
      }
      vibeBtns.forEach((b) => b.classList.toggle('selected', b.dataset.vibe === selectedVibe));
    }
  } catch {}

  vibeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedVibe = btn.dataset.vibe || '';
      vibeBtns.forEach((b) => b.classList.toggle('selected', b === btn));
    });
  });

  if (saveReflectionBtn) {
    saveReflectionBtn.addEventListener('click', () => {
      const note = reflectionInput ? reflectionInput.value.trim() : '';
      try {
        localStorage.setItem(REFLECTION_KEY, JSON.stringify({ vibe: selectedVibe, note }));
      } catch {}
      if (reflectionStatus) {
        reflectionStatus.textContent =
          selectedVibe || note
            ? `Saved for 2027${selectedVibe ? ` • Vibe: ${selectedVibe}` : ''}${note ? ` — "${note}"` : ''}`
            : 'Pick a vibe or write a note first.';
      }
    });
  }

  // =========================================================================
  // 12. MEMORY MATCH MINI-GAME (6 PAIRS)
  // =========================================================================
  const memoryGrid = document.getElementById('memoryGrid');
  const moveCounter = document.getElementById('moveCounter');
  const resetGameBtn = document.getElementById('resetGameBtn');
  const voucherBox = document.getElementById('voucherBox');
  const photoPool = [
    'photos/1.jpg',
    'photos/2.jpg',
    'photos/3.jpg',
    'photos/4.jpg',
    'photos/5.jpg',
    'photos/6.jpg'
  ];

  let flippedCards = [];
  let matchedPairs = 0;
  let moves = 0;
  let lockBoard = false;

  function initMemoryGame() {
    if (!memoryGrid) return;
    const deck = [...photoPool, ...photoPool].sort(() => Math.random() - 0.5);
    memoryGrid.innerHTML = '';
    flippedCards = [];
    matchedPairs = 0;
    moves = 0;
    lockBoard = false;

    if (moveCounter) moveCounter.textContent = 'MOVES: 0 • PAIRS: 0 / 6';
    if (voucherBox) {
      voucherBox.classList.remove('unlocked');
      voucherBox.textContent = 'Match all 6 photo pairs to unlock your secret 2027 voucher...';
    }

    deck.forEach((src) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'mem-card';
      card.dataset.src = src;
      card.textContent = '✦';

      card.addEventListener('click', () => {
        if (lockBoard || card.classList.contains('flipped') || card.classList.contains('matched')) return;
        card.classList.add('flipped');
        card.innerHTML = `<img src="${src}" alt="Memory photo" />`;
        flippedCards.push(card);

        if (flippedCards.length === 2) {
          moves += 1;
          lockBoard = true;
          const [first, second] = flippedCards;
          if (first.dataset.src === second.dataset.src) {
            first.classList.add('matched');
            second.classList.add('matched');
            matchedPairs += 1;
            flippedCards = [];
            lockBoard = false;
            if (matchedPairs === 6 && voucherBox) {
              voucherBox.classList.add('unlocked');
              voucherBox.textContent = '✦ UNLOCKED: ONE FREE SNEAKY DATE + DESSERT OF YOUR CHOICE (NO EXPIRY) ✦';
              burstConfetti(100);
            }
          } else {
            setTimeout(() => {
              first.classList.remove('flipped');
              second.classList.remove('flipped');
              first.textContent = '✦';
              second.textContent = '✦';
              flippedCards = [];
              lockBoard = false;
            }, 680);
          }
          if (moveCounter) moveCounter.textContent = `MOVES: ${moves} • PAIRS: ${matchedPairs} / 6`;
        }
      });

      memoryGrid.appendChild(card);
    });
  }

  if (resetGameBtn) resetGameBtn.addEventListener('click', initMemoryGame);
  initMemoryGame();

  // =========================================================================
  // 13. 2027 DATE ROULETTE
  // =========================================================================
  const pickDateBtn = document.getElementById('pickDateBtn');
  const dateResult = document.getElementById('dateResult');
  const dateIdeas = [
    'Late-night coffee + aimless drive with your playlist',
    'Sunset hangout + street food tour',
    'Dessert-first date + Polaroid walk',
    'Movie night + way too many snacks',
    'Unexpected afternoon escape + iced coffee',
    'Quiet rooftop talk under the stars'
  ];

  if (pickDateBtn && dateResult) {
    pickDateBtn.addEventListener('click', () => {
      let spins = 0;
      const spinTimer = setInterval(() => {
        dateResult.textContent = dateIdeas[Math.floor(Math.random() * dateIdeas.length)];
        spins += 1;
        if (spins >= 10) {
          clearInterval(spinTimer);
          const finalPick = dateIdeas[Math.floor(Math.random() * dateIdeas.length)];
          dateResult.textContent = `✦ LOCKED IN: ${finalPick}`;
        }
      }, 75);
    });
  }

  // =========================================================================
  // 14. JULY 19 NOTE OVERLAY (VIDEO + DEDICATED SONG)
  // =========================================================================
  const storyOverlay = document.getElementById('storyOverlay');
  const openStoryNoteBtn = document.getElementById('openStoryNoteBtn');
  const closeStoryNoteBtn = document.getElementById('closeStoryNoteBtn');
  const bgEditVideo = document.getElementById('bgEditVideo');

  function openStoryOverlay() {
    if (!storyOverlay) return;
    runSilkSweep('midnightNavy', () => {
      storyOverlay.classList.add('open');
      storyOverlay.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';

      if (siteSong && !siteSong.paused) siteSong.pause();
      if (bgEditVideo) bgEditVideo.play().catch(() => {});
      if (bgSong) {
        bgSong.volume = 0.75;
        bgSong.play().catch(() => {});
        if (toggleAudioBtn) toggleAudioBtn.textContent = '🔊 PAUSE SONG';
      }
    });
  }

  function closeStoryOverlay() {
    if (!storyOverlay) return;
    runSilkSweep('burgundy', () => {
      storyOverlay.classList.remove('open');
      storyOverlay.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';

      if (bgEditVideo) bgEditVideo.pause();
      if (bgSong) bgSong.pause();
      playSiteSong();
    });
  }

  if (openStoryNoteBtn) openStoryNoteBtn.addEventListener('click', openStoryOverlay);
  if (closeStoryNoteBtn) closeStoryNoteBtn.addEventListener('click', closeStoryOverlay);

  if (toggleAudioBtn && bgSong) {
    toggleAudioBtn.addEventListener('click', () => {
      if (bgSong.paused) {
        bgSong.play().catch(() => {});
        toggleAudioBtn.textContent = '🔊 PAUSE SONG';
      } else {
        bgSong.pause();
        toggleAudioBtn.textContent = '🔇 PLAY SONG';
      }
    });
  }

  // =========================================================================
  // 15. POLAROID / PHOTO COLOR TOGGLE + SCROLL REVEAL
  // =========================================================================
  window.toggleColor = (img) => {
    if (img) img.classList.toggle('colored');
  };

  document.querySelectorAll('.polaroid-card img').forEach((img) => {
    img.addEventListener('click', () => img.classList.toggle('colored'));
  });

  const blocks = document.querySelectorAll('.block');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    blocks.forEach((b) => {
      b.classList.add('reveal-block');
      observer.observe(b);
    });
  }
})();