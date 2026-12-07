(() => {
  // Inject minimal StarBorder styles so style.css stays untouched
  const styleEl = document.createElement('style');
  styleEl.textContent = `
    .star-border-host {
      position: relative !important;
      isolation: isolate;
      overflow: visible !important;
    }
    .star-border__light {
      position: absolute;
      top: -32px;
      left: -32px;
      z-index: 2;
      width: calc(100% + 64px);
      height: calc(100% + 64px);
      pointer-events: none;
    }
  `;
  document.head.appendChild(styleEl);

  const BLEED = 32;
  const LAP = 0.9;
  const TAU = Math.PI * 2;
  const WHITE = [255, 255, 255];

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const wrap = (value, total) => ((value % total) + total) % total;
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2);
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const rgba = (rgb, alpha) =>
    `rgba(${Math.round(rgb[0])}, ${Math.round(rgb[1])}, ${Math.round(rgb[2])}, ${clamp(alpha, 0, 1).toFixed(3)})`;

  let colorContext = null;
  const toRgb = (color) => {
    colorContext = colorContext || document.createElement('canvas').getContext('2d');
    if (!colorContext) return WHITE;
    colorContext.fillStyle = '#000000';
    colorContext.fillStyle = color;
    const value = String(colorContext.fillStyle);
    if (value.startsWith('#')) {
      const hex = parseInt(value.slice(1, 7), 16);
      return [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255];
    }
    const parts = value.match(/[\d.]+/g)?.map(Number) || WHITE;
    return [parts[0], parts[1], parts[2]];
  };

  const outline = (width, height, radius) => {
    const r = Math.max(0, Math.min(radius, width / 2, height / 2));
    const arc = (Math.PI * r) / 2;
    const across = Math.max(0, width - 2 * r);
    const down = Math.max(0, height - 2 * r);
    const segments = [
      { length: across, x: r, y: 0, dx: 1, dy: 0, angle: null },
      { length: arc, x: width - r, y: r, dx: 0, dy: 0, angle: -Math.PI / 2 },
      { length: down, x: width, y: r, dx: 0, dy: 1, angle: null },
      { length: arc, x: width - r, y: height - r, dx: 0, dy: 0, angle: 0 },
      { length: across, x: width - r, y: height, dx: -1, dy: 0, angle: null },
      { length: arc, x: r, y: height - r, dx: 0, dy: 0, angle: Math.PI / 2 },
      { length: down, x: 0, y: height - r, dx: 0, dy: -1, angle: null },
      { length: arc, x: r, y: r, dx: 0, dy: 0, angle: Math.PI }
    ];
    return {
      r,
      segments,
      total: Math.max(1, segments.reduce((sum, seg) => sum + seg.length, 0))
    };
  };

  const pointAt = (shape, distance, point) => {
    let s = wrap(distance, shape.total);
    for (const segment of shape.segments) {
      if (segment.length > 0 && s <= segment.length) {
        if (segment.angle === null) {
          point.x = segment.x + segment.dx * s;
          point.y = segment.y + segment.dy * s;
          point.nx = segment.dy;
          point.ny = -segment.dx;
        } else {
          const angle = segment.angle + s / shape.r;
          point.nx = Math.cos(angle);
          point.ny = Math.sin(angle);
          point.x = segment.x + point.nx * shape.r;
          point.y = segment.y + point.ny * shape.r;
        }
        return point;
      }
      s -= segment.length;
    }
    return point;
  };

  const project = (shape, px, py) => {
    let best = Infinity;
    let found = 0;
    let offset = 0;
    shape.segments.forEach((segment) => {
      if (segment.length > 0) {
        let s = 0;
        let x = 0;
        let y = 0;
        if (segment.angle === null) {
          s = clamp((px - segment.x) * segment.dx + (py - segment.y) * segment.dy, 0, segment.length);
          x = segment.x + segment.dx * s;
          y = segment.y + segment.dy * s;
        } else {
          let angle = wrap(Math.atan2(py - segment.y, px - segment.x) - segment.angle, TAU);
          if (angle > Math.PI / 2) angle = angle > Math.PI * 1.25 ? 0 : Math.PI / 2;
          s = angle * shape.r;
          x = segment.x + Math.cos(segment.angle + angle) * shape.r;
          y = segment.y + Math.sin(segment.angle + angle) * shape.r;
        }
        const distance = (px - x) ** 2 + (py - y) ** 2;
        if (distance < best) {
          best = distance;
          found = offset + s;
        }
      }
      offset += segment.length;
    });
    return found;
  };

  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

  function attachStarBorder(root) {
    if (!root || root.dataset.starBorderAttached) return;
    root.dataset.starBorderAttached = 'true';
    root.classList.add('star-border-host');

    const canvas = document.createElement('canvas');
    canvas.className = 'star-border__light';
    canvas.setAttribute('aria-hidden', 'true');
    root.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isDark = root.classList.contains('dark-btn') || root.classList.contains('audio-btn');
    const s = {
      light: !isDark,
      color: isDark ? '#f7d99c' : '#d94e28',
      trailColor: isDark ? '#d94e28' : '#e89668',
      duration: 4.2,
      thickness: 1.5,
      radius: 999,
      trailLength: 0.3,
      stars: 1,
      glow: 0.65,
      sparkle: false,
      direction: 1,
      hover: 'lap',
      clickPulse: true
    };

    const headRgb = toRgb(s.color);
    const tailRgb = toRgb(s.trailColor);
    const point = { x: 0, y: 0, nx: 0, ny: -1 };
    const state = {
      width: 0,
      height: 0,
      dpr: 1,
      phase: Math.random() * 200,
      velocity: 0,
      motion: 0,
      lap: -1,
      time: 0,
      reveal: 1,
      flash: 0,
      hovered: false,
      focused: false,
      visible: false
    };
    const pulses = [];
    let raf = 0;
    let last = performance.now();
    let resizePending = true;

    const applyMeasure = () => {
      state.width = root.offsetWidth;
      state.height = root.offsetHeight;
      state.dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round((state.width + BLEED * 2) * state.dpr));
      canvas.height = Math.max(1, Math.round((state.height + BLEED * 2) * state.dpr));
    };

    const shapeFor = () =>
      outline(
        Math.max(1, state.width - s.thickness),
        Math.max(1, state.height - s.thickness),
        s.radius - s.thickness / 2
      );

    const stroke = (x1, y1, x2, y2, width, style) => {
      ctx.lineWidth = width;
      ctx.strokeStyle = style;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    };

    const drawTrail = (shape, head, length, sign, intensity, tip = true) => {
      if (length < 0.5 || intensity <= 0) return;
      const steps = clamp(Math.ceil(length / 3), 2, 72);
      pointAt(shape, head, point);
      let px = point.x;
      let py = point.y;
      for (let i = 1; i <= steps; i++) {
        pointAt(shape, head - sign * length * (i / steps), point);
        const u = 1 - (i - 0.5) / steps;
        const fade = u * u * intensity;
        let tone = mix(tailRgb, headRgb, u);
        if (!s.light) tone = mix(tone, WHITE, u ** 6 * 0.65);
        ctx.lineCap = tip && i === 1 ? 'round' : 'butt';
        stroke(px, py, point.x, point.y, 2 + 5 * s.glow, rgba(tone, fade * (s.light ? 0.14 : 0.22) * s.glow));
        stroke(px, py, point.x, point.y, s.thickness, rgba(tone, fade));
        px = point.x;
        py = point.y;
      }
    };

    const drawHead = (x, y, intensity) => {
      if (intensity <= 0) return;
      const reach = (10 + 26 * s.glow) * (s.light ? 0.65 : 1);
      const bloom = ctx.createRadialGradient(x, y, 0, x, y, reach);
      const strength = (s.light ? 0.16 : 0.42) * s.glow * intensity;
      bloom.addColorStop(0, rgba(headRgb, strength));
      bloom.addColorStop(0.3, rgba(headRgb, strength * 0.35));
      bloom.addColorStop(1, rgba(headRgb, 0));
      ctx.fillStyle = bloom;
      ctx.fillRect(x - reach, y - reach, reach * 2, reach * 2);
    };

    const frame = (now) => {
      raf = 0;
      if (resizePending) {
        resizePending = false;
        applyMeasure();
      }
      if (!state.visible || state.width < 4 || state.height < 4) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      state.time += dt;

      const shape = shapeFor();
      const total = shape.total;
      const cruise = reduceMotion ? 0 : (s.direction * total) / s.duration;

      state.flash *= Math.exp(-dt / 0.22);
      state.velocity += (cruise - state.velocity) * (1 - Math.exp(-dt / 0.45));

      let extra = 0;
      if (state.lap >= 0) {
        const before = ease(Math.min(1, state.lap / LAP));
        state.lap += dt;
        extra = (ease(Math.min(1, state.lap / LAP)) - before) * total * s.direction;
        if (state.lap >= LAP) state.lap = -1;
      }
      state.motion = state.velocity + extra / dt;
      state.phase = wrap(state.phase + state.velocity * dt + extra, total);

      for (let i = pulses.length - 1; i >= 0; i--) {
        pulses[i].age += dt;
        if (pulses[i].age >= 0.65) pulses.splice(i, 1);
      }

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const offset = (BLEED + s.thickness / 2) * state.dpr;
      ctx.setTransform(state.dpr, 0, 0, state.dpr, offset, offset);
      ctx.globalCompositeOperation = s.light ? 'source-over' : 'lighter';
      ctx.lineCap = 'butt';

      const speed = Math.abs(state.motion);
      const sign = state.motion >= 0 ? 1 : -1;
      const length = Math.min(speed * s.trailLength * s.duration, total * 0.55);
      const intensity = 1 + 0.6 * state.flash;

      drawTrail(shape, state.phase, length, sign, Math.min(1, intensity));
      pointAt(shape, state.phase, point);
      drawHead(point.x, point.y, Math.min(1.2, intensity));

      pulses.forEach((pulse) => {
        const progress = pulse.age / 0.65;
        const fade = (1 - progress) ** 2;
        const travel = (total / 2) * (1 - (1 - Math.min(1, pulse.age / 0.5)) ** 2);
        const tail = Math.min(travel, total * 0.16);
        [1, -1].forEach((way) => {
          const front = pulse.origin + way * travel;
          drawTrail(shape, front, tail, way, fade);
          pointAt(shape, front, point);
          drawHead(point.x, point.y, fade * 0.8);
        });
      });

      if (state.visible && (!reduceMotion || pulses.length > 0 || state.flash > 0.01)) {
        raf = requestAnimationFrame(frame);
      }
    };

    const wake = () => {
      if (raf || !state.visible) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const local = (event) => {
      const rect = root.getBoundingClientRect();
      const scaleX = rect.width ? state.width / rect.width : 1;
      const scaleY = rect.height ? state.height / rect.height : 1;
      return [(event.clientX - rect.left) * scaleX, (event.clientY - rect.top) * scaleY];
    };

    root.addEventListener('pointerenter', () => {
      state.hovered = true;
      if (state.lap < 0 && !reduceMotion) state.lap = 0;
      wake();
    });

    root.addEventListener('pointerleave', () => {
      state.hovered = false;
    });

    root.addEventListener('pointerdown', (event) => {
      if (event.button !== 0 && event.pointerType === 'mouse') return;
      if (!s.clickPulse || state.width < 4) return;
      const [x, y] = local(event);
      pulses.push({ origin: project(shapeFor(), x - s.thickness / 2, y - s.thickness / 2), age: 0 });
      if (pulses.length > 3) pulses.shift();
      state.flash = 1;
      wake();
    });

    new ResizeObserver(() => {
      resizePending = true;
      wake();
    }).observe(root);

    new IntersectionObserver((entries) => {
      state.visible = entries.some((entry) => entry.isIntersecting);
      if (state.visible) {
        resizePending = true;
        wake();
      }
    }).observe(root);
  }

  function initAllStarBorders() {
    document
      .querySelectorAll('.action-btn, .env, .vibe-tag, .mini-audio-btn, .audio-btn')
      .forEach(attachStarBorder);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAllStarBorders);
  } else {
    initAllStarBorders();
  }
})();