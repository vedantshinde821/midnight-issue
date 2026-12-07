(() => {
  const styleEl = document.createElement('style');
  styleEl.textContent = `
    .sm-wipe {
      opacity: 0;
      clip-path: inset(0 0 100% 0);
      transform: translate3d(0, 12px, 0);
      transition:
        clip-path 0.75s cubic-bezier(0.22, 1, 0.36, 1),
        opacity 0.55s cubic-bezier(0.22, 1, 0.36, 1),
        transform 0.75s cubic-bezier(0.22, 1, 0.36, 1);
      will-change: clip-path, opacity, transform;
    }

    .sm-wipe.is-unmasked {
      opacity: 1 !important;
      clip-path: inset(0 0 0% 0) !important;
      transform: translate3d(0, 0, 0) !important;
    }

    .sm-wipe--line {
      transition-duration: 0.5s;
      transform: translate3d(0, 8px, 0);
    }

    @media (prefers-reduced-motion: reduce) {
      .sm-wipe,
      .sm-wipe.is-unmasked {
        opacity: 1 !important;
        clip-path: none !important;
        transform: none !important;
        transition: none !important;
      }
    }
  `;
  document.head.appendChild(styleEl);

  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

  function initScrollMask() {
    const groups = [
      { sel: '.hero .quote', stagger: 0, line: false },
      { sel: '.hero .body-copy', stagger: 80, line: false },
      { sel: '.block .section-bar', stagger: 0, line: false },
      { sel: '.block .body-copy', stagger: 50, line: false },
      { sel: '.polaroid-card', stagger: 0, line: false },
      { sel: '.year-end-list li', stagger: 55, line: true }
    ];

    const items = [];
    groups.forEach(({ sel, stagger, line }) => {
      document.querySelectorAll(sel).forEach((el, i) => {
        if (el.closest('#countdownGate') || el.closest('#introScreen')) return;
        el.classList.add('sm-wipe');
        if (line) el.classList.add('sm-wipe--line');
        el.dataset.smDelay = String(i * stagger);
        items.push(el);
      });
    });

    if (!items.length) return;

    const reveal = (el) => {
      if (el.dataset.smRevealed) return;
      el.dataset.smRevealed = '1';
      const delay = Number(el.dataset.smDelay) || 0;
      setTimeout(() => el.classList.add('is-unmasked'), delay);
    };

    if (reduceMotion || !('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-unmasked'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting && entry.boundingClientRect.top > window.innerHeight) return;
          reveal(entry.target);
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.01,
        rootMargin: '0px 0px 40px 0px'
      }
    );

    const scanVisible = () => {
      const vh = window.innerHeight || 800;
      items.forEach((el) => {
        if (el.dataset.smRevealed) return;
        const rect = el.getBoundingClientRect();
        if (rect.top < vh * 1.05) {
          reveal(el);
          observer.unobserve(el);
        }
      });
    };

    items.forEach((el) => observer.observe(el));
    scanVisible();

    window.addEventListener('scroll', scanVisible, { passive: true });
    document.getElementById('enterIssueBtn')?.addEventListener('click', () => {
      setTimeout(scanVisible, 120);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initScrollMask);
  } else {
    initScrollMask();
  }
})();