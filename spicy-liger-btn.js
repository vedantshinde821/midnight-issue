/*
From Uiverse.io by shah1345 - https://uiverse.io/shah1345/spicy-liger-32
MIT License, Copyright (c) shah1345 (Shah Newaz)
*/

(() => {
  const styleEl = document.createElement('style');
  styleEl.textContent = `
    .sl-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      transition: all 0.2s ease-in;
      position: relative;
      overflow: hidden;
      z-index: 1;
      color: var(--ink, #181818);
      padding: 0.58em 1.25em;
      cursor: pointer;
      font-family: 'Space Mono', monospace;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 1.2px;
      text-transform: uppercase;
      text-decoration: none;
      border-radius: 12px;
      background: rgba(247, 245, 240, 0.88);
      border: 1px solid var(--line, rgba(24, 24, 24, 0.16));
      box-shadow:
        4px 4px 10px rgba(24, 24, 24, 0.08),
        -3px -3px 8px rgba(255, 255, 255, 0.85);
      -webkit-tap-highlight-color: transparent;
      touch-action: manipulation;
    }

    .sl-btn:active,
    .sl-btn.is-pressed {
      color: var(--ink, #181818);
      box-shadow:
        inset 3px 3px 8px rgba(24, 24, 24, 0.14),
        inset -3px -3px 8px rgba(255, 255, 255, 0.85);
    }

    .sl-btn:before {
      content: "";
      position: absolute;
      left: 50%;
      transform: translateX(-50%) scaleY(1) scaleX(1.25);
      top: 100%;
      width: 140%;
      height: 180%;
      background-color: rgba(217, 78, 40, 0.12);
      border-radius: 50%;
      display: block;
      transition: all 0.5s 0.1s cubic-bezier(0.55, 0, 0.1, 1);
      z-index: -1;
      pointer-events: none;
    }

    .sl-btn:after {
      content: "";
      position: absolute;
      left: 55%;
      transform: translateX(-50%) scaleY(1) scaleX(1.45);
      top: 180%;
      width: 160%;
      height: 190%;
      background-color: var(--accent, #d94e28);
      border-radius: 50%;
      display: block;
      transition: all 0.5s 0.1s cubic-bezier(0.55, 0, 0.1, 1);
      z-index: -1;
      pointer-events: none;
    }

    .sl-btn:hover,
    .sl-btn:focus-visible,
    .sl-btn.is-pressed {
      color: #fffaf5;
      border-color: var(--accent, #d94e28);
      outline: none;
    }

    .sl-btn:hover:before,
    .sl-btn:focus-visible:before,
    .sl-btn.is-pressed:before {
      top: -35%;
      background-color: var(--accent, #d94e28);
      transform: translateX(-50%) scaleY(1.3) scaleX(0.8);
    }

    .sl-btn:hover:after,
    .sl-btn:focus-visible:after,
    .sl-btn.is-pressed:after {
      top: -45%;
      background-color: var(--accent, #d94e28);
      transform: translateX(-50%) scaleY(1.3) scaleX(0.8);
    }
  `;
  document.head.appendChild(styleEl);

  // Mobile touch feedback so the rising wave shows on tap as well as hover
  document.addEventListener('pointerdown', (e) => {
    const btn = e.target.closest('.sl-btn');
    if (!btn) return;
    btn.classList.add('is-pressed');
  });

  ['pointerup', 'pointercancel'].forEach((ev) => {
    window.addEventListener(ev, () => {
      document.querySelectorAll('.sl-btn.is-pressed').forEach((el) => {
        setTimeout(() => el.classList.remove('is-pressed'), 260);
      });
    });
  });
})();