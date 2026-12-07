/*
From Uiverse.io by Praashoo7 - https://uiverse.io/Praashoo7/thin-sloth-31
MIT License, Copyright (c) Praashoo7 (Prashant)
*/

(() => {
  const styleEl = document.createElement('style');
  styleEl.textContent = `
    .uiv-player-wrap {
      margin-bottom: 22px;
    }

    .uiv-main {
      background: linear-gradient(180deg, rgba(255, 255, 255, 0.78) 0%, rgba(247, 245, 240, 0.56) 100%);
      backdrop-filter: blur(18px) saturate(155%);
      -webkit-backdrop-filter: blur(18px) saturate(155%);
      border: 1px solid var(--glass-border, rgba(255, 255, 255, 0.72));
      padding: 16px;
      border-radius: 22px;
      box-shadow:
        0 12px 28px rgba(24, 24, 24, 0.06),
        inset 0 1px 1px rgba(255, 255, 255, 0.92);
    }

    .uiv-currentplaying {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      margin: 0 0 12px;
      padding-bottom: 10px;
      border-bottom: 1px solid var(--line, rgba(24, 24, 24, 0.14));
    }

    .uiv-brand-left {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .uiv-icon {
      width: 38px;
      height: 38px;
      flex-shrink: 0;
    }

    .uiv-heading {
      color: var(--ink, #181818);
      font-family: 'Space Mono', monospace;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 1.4px;
      text-transform: uppercase;
    }

    .uiv-sub {
      color: var(--accent, #d94e28);
      font-family: 'Space Mono', monospace;
      font-size: 10px;
      letter-spacing: 0.8px;
    }

    .uiv-scroll-hint {
      color: var(--muted, #5c5a55);
      font-family: 'Space Mono', monospace;
      font-size: 10px;
      letter-spacing: 0.9px;
      margin: 0 0 10px;
      text-transform: uppercase;
    }

    .uiv-rows {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .uiv-loader {
      display: flex;
      flex-direction: row-reverse;
      align-items: center;
      justify-content: space-between;
      min-height: 56px;
      padding: 8px 12px;
      border-radius: 14px;
      border: 1px solid transparent;
      background: transparent;
      cursor: pointer;
      transition: background 0.28s ease, border-color 0.28s ease, transform 0.25s ease;
    }

    .uiv-loader:hover {
      background: rgba(24, 24, 24, 0.05);
    }

    .uiv-loader.is-active {
      background: rgba(217, 78, 40, 0.1);
      border-color: rgba(217, 78, 40, 0.28);
    }

    .uiv-right-slot {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .uiv-song {
      color: var(--ink, #181818);
      text-align: left;
    }

    .uiv-name {
      font-family: 'Cormorant Garamond', serif;
      font-style: italic;
      font-size: 19px;
      font-weight: 600;
      line-height: 1.15;
      color: var(--ink, #181818);
    }

    .uiv-artist {
      font-family: 'Space Mono', monospace;
      font-size: 10px;
      color: var(--muted, #5c5a55);
      margin-top: 2px;
    }

    .uiv-albumcover {
      width: 38px;
      height: 38px;
      border-radius: 10px;
      overflow: hidden;
      border: 1px solid rgba(255, 255, 255, 0.75);
      box-shadow: 0 4px 10px rgba(24, 24, 24, 0.12);
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .uiv-albumcover svg,
    .uiv-albumcover img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }

    .uiv-loading {
      display: none;
      align-items: flex-end;
      gap: 2.5px;
      height: 22px;
      padding-right: 4px;
    }

    .uiv-loader.is-playing .uiv-loading {
      display: flex;
    }

    .uiv-load {
      width: 2.5px;
      height: 18px;
      background-color: var(--accent, #d94e28);
      animation: uivMove 1s ease-in-out infinite;
      border-radius: 999px;
    }

    .uiv-load:nth-child(2) {
      animation-delay: 0.2s;
    }

    .uiv-load:nth-child(3) {
      animation-delay: 0.4s;
    }

    .uiv-load:nth-child(4) {
      animation-delay: 0.6s;
    }

    .uiv-play {
      width: 0;
      height: 0;
      margin-right: 6px;
      border-top: 7px solid transparent;
      border-bottom: 7px solid transparent;
      border-left: 12px solid var(--ink, #181818);
      transition: transform 0.2s ease, border-left-color 0.2s ease;
    }

    .uiv-loader.is-active.is-playing .uiv-play {
      width: 11px;
      height: 13px;
      border: 0;
      border-left: 3.5px solid var(--accent, #d94e28);
      border-right: 3.5px solid var(--accent, #d94e28);
      margin-right: 5px;
    }

    @keyframes uivMove {
      0% { height: 4px; }
      25% { height: 11px; }
      50% { height: 20px; }
      100% { height: 4px; }
    }
  `;
  document.head.appendChild(styleEl);

  const wrap = document.getElementById('uiverseAudioPlayer');
  const siteSong = document.getElementById('siteSong');
  const storyOverlay = document.getElementById('storyOverlay');
  if (!wrap || !siteSong) return;

  const rows = Array.from(wrap.querySelectorAll('.uiv-loader'));
  const statusLabel = wrap.querySelector('.uiv-sub');
  const headingLabel = wrap.querySelector('.uiv-heading');
  let activeRow = rows[0] || null;

  const extraAudio = document.createElement('audio');
  extraAudio.loop = true;
  extraAudio.preload = 'auto';
  document.body.appendChild(extraAudio);

  function activeAudioElement(row) {
    return row && row.dataset.primary === 'true' ? siteSong : extraAudio;
  }

  function pauseAllTracks(exceptEl = null) {
    if (siteSong && siteSong !== exceptEl) siteSong.pause();
    if (extraAudio && extraAudio !== exceptEl) extraAudio.pause();
  }

  function syncUi() {
    rows.forEach((row) => {
      const aud = activeAudioElement(row);
      const isCurrent = row === activeRow;
      const isPlaying = isCurrent && !aud.paused;
      row.classList.toggle('is-active', isCurrent);
      row.classList.toggle('is-playing', isPlaying);
    });

    const currentAud = activeRow ? activeAudioElement(activeRow) : siteSong;
    const playing = !currentAud.paused;
    const title = activeRow?.querySelector('.uiv-name')?.textContent || 'Every Breath You Take';
    if (headingLabel) headingLabel.textContent = playing ? 'Currently Playing' : 'Paused';
    if (statusLabel) statusLabel.textContent = title;
  }

  function playRow(row) {
    if (!row) return;
    if (storyOverlay && storyOverlay.classList.contains('open')) return;

    const src = row.dataset.src;
    const isPrimary = row.dataset.primary === 'true';
    const targetAud = isPrimary ? siteSong : extraAudio;

    if (activeRow === row && !targetAud.paused) {
      targetAud.pause();
      syncUi();
      return;
    }

    activeRow = row;
    pauseAllTracks(targetAud);

    if (!isPrimary && src) {
      if (targetAud.getAttribute('src') !== src) {
        targetAud.src = src;
      }
    }

    targetAud.volume = 0.65;
    targetAud.play().then(syncUi).catch(() => syncUi());
  }

  rows.forEach((row) => {
    row.addEventListener('click', () => playRow(row));
  });

  const enterBtn = document.getElementById('enterIssueBtn');
  if (enterBtn) {
    enterBtn.addEventListener('click', () => {
      setTimeout(() => {
        if (activeRow) {
          const aud = activeAudioElement(activeRow);
          pauseAllTracks(aud);
          aud.volume = 0.65;
          aud.play().then(syncUi).catch(syncUi);
        }
      }, 60);
    });
  }

  siteSong.addEventListener('play', syncUi);
  siteSong.addEventListener('pause', syncUi);
  extraAudio.addEventListener('play', syncUi);
  extraAudio.addEventListener('pause', syncUi);

  if (storyOverlay) {
    new MutationObserver(() => {
      if (storyOverlay.classList.contains('open')) {
        pauseAllTracks(null);
        syncUi();
      }
    }).observe(storyOverlay, { attributes: true, attributeFilter: ['class'] });
  }

  syncUi();
})();