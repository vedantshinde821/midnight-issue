(() => {
  const styleEl = document.createElement('style');
  styleEl.textContent = `
    .sv-strip {
      margin: 26px -26px 4px;
      padding: 14px 0;
      border-top: 1px solid var(--line, rgba(24, 24, 24, 0.16));
      border-bottom: 1px solid var(--line, rgba(24, 24, 24, 0.16));
      background: rgba(255, 255, 255, 0.36);
      overflow: hidden;
      user-select: none;
      -webkit-user-select: none;
    }

    .sv-row {
      overflow: hidden;
      white-space: nowrap;
      line-height: 1.35;
    }

    .sv-row + .sv-row {
      margin-top: 6px;
    }

    .sv-inner {
      display: inline-flex;
      will-change: transform;
    }

    .sv-chunk {
      display: inline-flex;
      align-items: center;
      flex-shrink: 0;
    }

    .sv-mono {
      font-family: 'Space Mono', monospace;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 2.2px;
      color: var(--ink, #181818);
    }

    .sv-serif {
      font-family: 'Cormorant Garamond', serif;
      font-style: italic;
      font-size: 24px;
      font-weight: 600;
      letter-spacing: 1px;
      color: var(--muted, #5c5a55);
    }

    .sv-star {
      color: var(--accent, #d94e28);
      margin: 0 14px;
      font-style: normal;
    }

    @media (max-width: 700px) {
      .sv-strip {
        margin: 22px -16px 4px;
      }
      .sv-serif {
        font-size: 21px;
      }
    }
  `;
  document.head.appendChild(styleEl);

  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

  function initScrollVelocity() {
    const strip = document.querySelector('[data-scroll-velocity]');
    if (!strip) return;

    const rows = Array.from(strip.querySelectorAll('.sv-row')).map((rowEl, idx) => {
      const inner = rowEl.querySelector('.sv-inner');
      const baseChunk = rowEl.querySelector('.sv-chunk');
      if (!inner || !baseChunk) return null;

      // Duplicate chunks so the loop is always wider than any screen
      for (let i = 0; i < 3; i++) {
        inner.appendChild(baseChunk.cloneNode(true));
      }

      return {
        inner,
        chunk: baseChunk,
        dir: Number(rowEl.dataset.dir) || (idx % 2 === 0 ? -1 : 1),
        baseSpeed: Number(rowEl.dataset.speed) || 34,
        offset: 0
      };
    }).filter(Boolean);

    if (!rows.length) return;

    let visible = true;
    let lastTime = performance.now();
    let lastScrollY = window.scrollY;
    let smoothVelocity = 0;
    let raf = 0;

    function tick(now) {
      raf = 0;
      if (!visible) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const currentY = window.scrollY;
      const scrollDelta = currentY - lastScrollY;
      lastScrollY = currentY;

      // Smooth scroll velocity so momentum feels like butter
      const targetVelocity = reduceMotion ? 0 : Math.max(-1800, Math.min(1800, scrollDelta / dt));
      smoothVelocity += (targetVelocity - smoothVelocity) * (1 - Math.exp(-dt * 8));

      rows.forEach((r) => {
        const chunkWidth = r.chunk.offsetWidth;
        if (chunkWidth < 10) return;

        const base = reduceMotion ? 0 : r.baseSpeed * r.dir;
        const boost = smoothVelocity * 0.28 * r.dir;
        r.offset += (base + boost) * dt;

        // Seamless wrap in both directions
        r.offset = ((r.offset % chunkWidth) - chunkWidth) % chunkWidth;
        r.inner.style.transform = `translate3d(${r.offset}px, 0, 0)`;
      });

      raf = requestAnimationFrame(tick);
    }

    function wake() {
      if (raf || !visible) return;
      lastTime = performance.now();
      lastScrollY = window.scrollY;
      raf = requestAnimationFrame(tick);
    }

    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        visible = entries.some((e) => e.isIntersecting);
        if (visible) wake();
      }).observe(strip);
    }

    wake();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initScrollVelocity);
  } else {
    initScrollVelocity();
  }
})();