import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const spring = (value = 0) => ({ value, target: value, velocity: 0 });
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const finite = (value, fallback) => (Number.isFinite(value) ? value : fallback);

function advance(s, dt, duration, instant) {
  if (instant || duration <= 0) {
    s.value = s.target;
    s.velocity = 0;
    return false;
  }
  const omega = 8 / Math.max(0.06, duration);
  const offset = s.value - s.target;
  const term = s.velocity + omega * offset;
  const decay = Math.exp(-omega * dt);
  s.value = s.target + (offset + term * dt) * decay;
  s.velocity = (s.velocity - omega * term * dt) * decay;
  if (Math.abs(s.value - s.target) < 0.0001 && Math.abs(s.velocity) < 0.001) {
    s.value = s.target;
    s.velocity = 0;
    return false;
  }
  return true;
}

function randomSource(seed) {
  let value = seed | 0;
  return () => {
    value |= 0;
    value = (value + 0x6d2b79f5) | 0;
    let n = Math.imul(value ^ (value >>> 15), 1 | value);
    n = (n + Math.imul(n ^ (n >>> 7), 61 | n)) ^ n;
    return ((n ^ (n >>> 14)) >>> 0) / 4294967296;
  };
}

function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let currentY = y;

  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, currentY);
      line = words[i];
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, currentY);
    currentY += lineHeight;
  }
  return currentY;
}

function createFullNoteTexture(renderer) {
  const w = 1080;
  const h = 3900;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');

  // Translucent warm vellum paper so edit.mp4 shows through behind the letter
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(247, 245, 240, 0.52)';
  ctx.fillRect(0, 0, w, h);

  // Outer & inner borders
  ctx.strokeStyle = 'rgba(24, 24, 24, 0.65)';
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, w - 48, h - 48);

  ctx.strokeStyle = 'rgba(24, 24, 24, 0.25)';
  ctx.lineWidth = 2;
  ctx.strokeRect(38, 38, w - 76, h - 76);

  const padX = 56;
  const maxTextW = w - padX * 2;
  let y = 106;

  // Soft light halo behind ink so text stays sharp over moving video
  ctx.shadowColor = 'rgba(255, 255, 255, 0.8)';
  ctx.shadowBlur = 8;

  // Header metadata
  ctx.fillStyle = '#2b2926';
  ctx.font = '700 26px "Space Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('PRIVATE LETTER • VEDANT', padX, y);
  ctx.textAlign = 'right';
  ctx.fillText('JULY 19', w - padX, y);
  y += 28;

  ctx.shadowBlur = 0;
  ctx.beginPath();
  ctx.moveTo(padX, y);
  ctx.lineTo(w - padX, y);
  ctx.strokeStyle = 'rgba(24, 24, 24, 0.32)';
  ctx.lineWidth = 2;
  ctx.stroke();
  y += 82;

  ctx.shadowBlur = 8;

  // Title
  ctx.fillStyle = '#0f0f0f';
  ctx.textAlign = 'left';
  ctx.font = 'italic 600 68px "Cormorant Garamond", Georgia, serif';
  y = drawWrappedText(ctx, 'How Everything Changed on July 19.', padX, y, maxTextW, 76);
  y += 34;

  // All 5 paragraphs in large phone-friendly serif
  const paragraphs = [
    "After Class 12 results came out, life felt genuinely miserable. Watching my grades drop hit harder than I expected, and for months I stayed stuck in my own head—frustrated, overthinking everything, and carrying that weight around every single day up until July 19.",
    "Then you came into my life, Bubu, and everything slowly started changing. Those first two months weren't easy—there was so much uncertainty around us, and neither of us knew how things would turn out. Yet instead of walking away when things felt complicated, we stayed, talked through the doubts, and figured it out one day at a time. Surviving those first two months with you showed me what real effort looks like. Walking into 2027 knowing we made it past all of that makes me grateful for every single day with you.",
    "bubuu avadla ka tula he you said this reminds me of July vedant I always think of new ways to impress you this was a new year gift maja kadun bcoz i can't be there right beside you where I want to be the most I hope 2027 gives u all the happiness for the sadness and trauma you faced in July and August I hope you excel everywhere and ace everything you do and im sure you would never seen a woman who's this cool. In 2027 we walk together I just wanna thankyou for everything you've done for me i never expected someone would be this close to me more than parents and any other friend you're truly special in my life and you hold a big part of it this bond truly does mean something to me if you ever feel bad sad or demotivated remember your lil guy is always next to you no matter what,always your biggest supporter.",
    "Your my bestest friend and the most caring soul I've ever met. I am so grateful for having such a lovely woman by my side even when things aren't going right shes all i ever wanted. I really can't live without you sweetheart my whole damn world you're never thought a woman would make me this happy just by her presence our sneaky dates unexpected hangouts will always stay close to my heart I hope you become soo succesful that u forget Abt the ppl that hurt you.",
    "It's new year rn and remember that while reading this you're in my mind you didn't just make 2026 better—you made the quiet hours worth staying awake for. If I had one wish for 2027, it'd still just be more of you. Half the fun of 2027 is knowing we've got more unexpected dates waiting for us. You're probably tired of reading all this bs I just wanna tell you with me or without me, go chase everything you dream about. I'll still be smiling watching you win chal ata bass ✌🏻💔"
  ];

  ctx.fillStyle = '#0f0f0f';
  ctx.font = '600 48px "Cormorant Garamond", Georgia, serif';
  const lineHeight = 60;

  for (const para of paragraphs) {
    y = drawWrappedText(ctx, para, padX, y, maxTextW, lineHeight);
    y += 32;
  }

  // Signature
  ctx.font = 'italic 600 58px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('— Vedant', padX, Math.min(y + 18, h - 130));

  // Bottom hint
  ctx.fillStyle = '#2b2926';
  ctx.font = '700 22px "Space Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('HOLD & DRAG ANYWHERE TO CRUMPLE', w / 2, h - 68);

  const texture = new THREE.CanvasTexture(c);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  texture.needsUpdate = true;
  return texture;
}

function createPaperPath(rest, triangles, shortSide, density, sharpness, depth, seed) {
  const count = rest.length / 3;
  const points = Float64Array.from(rest);
  const previous = Float64Array.from(rest);
  const before = Float64Array.from(rest);
  const edges = [];
  const hinges = [];
  const adjacency = new Map();
  const random = randomSource(seed);
  const guides = Array.from({ length: density }, () => {
    const angle = random() * Math.PI * 2;
    return { x: Math.cos(angle), y: Math.sin(angle), phase: random() * Math.PI * 2, weight: random() * 0.6 + 0.4 };
  });

  for (let t = 0; t < triangles.length; t += 3) {
    for (let k = 0; k < 3; k++) {
      const a = triangles[t + k];
      const b = triangles[t + ((k + 1) % 3)];
      const opposite = triangles[t + ((k + 2) % 3)];
      const key = Math.min(a, b) * count + Math.max(a, b);
      const other = adjacency.get(key);
      if (!other) {
        adjacency.set(key, { a, b, opposite });
        const length = Math.hypot(rest[a * 3] - rest[b * 3], rest[a * 3 + 1] - rest[b * 3 + 1]);
        edges.push(a * 3, b * 3, length);
      } else {
        const c = other.opposite * 3;
        const d = opposite * 3;
        const length = Math.hypot(rest[c] - rest[d], rest[c + 1] - rest[d + 1]);
        const mx = (rest[c] + rest[d]) * 0.5;
        const my = (rest[c + 1] + rest[d + 1]) * 0.5;
        let weakness = 0;
        for (const guide of guides) {
          const distance = Math.abs(Math.sin(((mx * guide.x + my * guide.y) / shortSide) * 4 + guide.phase));
          weakness = Math.max(weakness, Math.exp(-distance * distance * 80) * guide.weight);
        }
        hinges.push(c, d, length, 0.12 + (1 - weakness) * 0.75);
      }
    }
  }

  const spacing = Math.sqrt((shortSide * shortSide) / count);
  const thickness = shortSide * 0.008;
  const samples = [rest.slice()];
  const frameCount = 64;
  const stepsPerFrame = 3;
  const totalSteps = frameCount * stepsPerFrame;
  let initialRadius = 0;
  for (let i = 0; i < rest.length; i += 3) {
    initialRadius = Math.max(initialRadius, Math.hypot(rest[i] / 0.94, rest[i + 1] / 1.02));
  }
  initialRadius *= 1.02;

  function constrain(list, stride, stiffness, reverse) {
    for (let n = 0; n < list.length; n += stride) {
      const edge = reverse ? list.length - stride - n : n;
      const a = list[edge];
      const b = list[edge + 1];
      const dx = points[b] - points[a];
      const dy = points[b + 1] - points[a + 1];
      const dz = points[b + 2] - points[a + 2];
      const length = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (length < 0.000001) continue;
      const weight = stride === 4 ? list[edge + 3] : 1;
      const amount = (1 - list[edge + 2] / length) * 0.5 * stiffness * weight;
      points[a] += dx * amount;
      points[b] -= dx * amount;
      points[a + 1] += dy * amount;
      points[b + 1] -= dy * amount;
      points[a + 2] += dz * amount;
      points[b + 2] -= dz * amount;
    }
  }

  function separateLayers() {
    const margin = thickness * 2;
    for (let t = 0; t < triangles.length; t += 3) {
      const a = triangles[t] * 3;
      const b = triangles[t + 1] * 3;
      const c = triangles[t + 2] * 3;
      const ax = points[a], ay = points[a + 1], az = points[a + 2];
      const bx = points[b] - ax, by = points[b + 1] - ay, bz = points[b + 2] - az;
      const cx = points[c] - ax, cy = points[c + 1] - ay, cz = points[c + 2] - az;
      let nx = by * cz - bz * cy;
      let ny = bz * cx - bx * cz;
      let nz = bx * cy - by * cx;
      const length = Math.hypot(nx, ny, nz);
      if (length < 0.0000001) continue;
      nx /= length; ny /= length; nz /= length;

      const minX = Math.min(ax, points[b], points[c]) - margin;
      const maxX = Math.max(ax, points[b], points[c]) + margin;
      const minY = Math.min(ay, points[b + 1], points[c + 1]) - margin;
      const maxY = Math.max(ay, points[b + 1], points[c + 1]) + margin;
      const minZ = Math.min(az, points[b + 2], points[c + 2]) - margin;
      const maxZ = Math.max(az, points[b + 2], points[c + 2]) + margin;
      const bb = bx * bx + by * by + bz * bz;
      const cc = cx * cx + cy * cy + cz * cz;
      const bc = bx * cx + by * cy + bz * cz;
      const determinant = bb * cc - bc * bc;
      if (determinant < 0.0000000001) continue;

      for (let p = 0; p < points.length; p += 3) {
        if (p === a || p === b || p === c) continue;
        if (
          points[p] < minX || points[p] > maxX ||
          points[p + 1] < minY || points[p + 1] > maxY ||
          points[p + 2] < minZ || points[p + 2] > maxZ
        ) continue;

        const rx = rest[p] - (rest[a] + rest[b] + rest[c]) / 3;
        const ry = rest[p + 1] - (rest[a + 1] + rest[b + 1] + rest[c + 1]) / 3;
        if (rx * rx + ry * ry < spacing * spacing * 6) continue;

        const dx = points[p] - ax, dy = points[p + 1] - ay, dz = points[p + 2] - az;
        const distance = dx * nx + dy * ny + dz * nz;
        const previousDistance =
          (before[p] - before[a]) * nx + (before[p + 1] - before[a + 1]) * ny + (before[p + 2] - before[a + 2]) * nz;
        const side = previousDistance >= 0 ? 1 : -1;
        if (distance * side >= thickness || Math.abs(distance) > margin) continue;

        const pb = dx * bx + dy * by + dz * bz;
        const pc = dx * cx + dy * cy + dz * cz;
        const u = (cc * pb - bc * pc) / determinant;
        const v = (bb * pc - bc * pb) / determinant;
        if (u < 0 || v < 0 || u + v > 1) continue;

        const w = 1 - u - v;
        const correction = (thickness * side - distance) / (1 + w * w + u * u + v * v);
        for (let axis = 0; axis < 3; axis++) {
          const normal = axis === 0 ? nx : axis === 1 ? ny : nz;
          const movement = normal * correction;
          points[p + axis] += movement;
          points[a + axis] -= movement * w;
          points[b + axis] -= movement * u;
          points[c + axis] -= movement * v;
        }
      }
    }
  }

  for (let step = 1; step <= totalSteps; step++) {
    const progress = step / totalSteps;
    const compression = progress * progress * (3 - 2 * progress);
    const radius = initialRadius * (1 - compression) + shortSide * (0.19 - depth * 0.025) * compression;
    before.set(points);
    for (let i = 0; i < points.length; i += 3) {
      const x = rest[i] / shortSide;
      const y = rest[i + 1] / shortSide;
      let buckle = 0;
      for (const guide of guides) {
        buckle += Math.sin((x * guide.x + y * guide.y) * 5 + guide.phase) * guide.weight;
      }
      for (let axis = 0; axis < 3; axis++) {
        const velocity = (points[i + axis] - previous[i + axis]) * 0.55;
        previous[i + axis] = points[i + axis];
        points[i + axis] += clamp(velocity, -spacing * 0.15, spacing * 0.15);
      }
      points[i + 2] += (buckle / density) * shortSide * 0.0007 * Math.sin(progress * Math.PI);
    }
    for (let pass = 0; pass < 18; pass++) {
      constrain(hinges, 4, 0.45 * (1 - sharpness * 0.4), pass % 2 === 0);
      for (let i = 0; i < points.length; i += 3) {
        const x = points[i] / 0.94;
        const y = points[i + 1] / 1.02;
        const z = points[i + 2] / 0.86;
        const distance = Math.hypot(x, y, z);
        if (distance > radius) {
          const push = (1 - radius / distance) * 0.55;
          points[i] -= points[i] * push;
          points[i + 1] -= points[i + 1] * push;
          points[i + 2] -= points[i + 2] * push;
        }
      }
      constrain(edges, 3, 1, pass % 2 !== 0);
      if (pass === 8 || pass === 17) separateLayers();
    }
    for (let h = 0; h < hinges.length; h += 4) {
      const a = hinges[h], b = hinges[h + 1];
      const length = Math.hypot(points[a] - points[b], points[a + 1] - points[b + 1], points[a + 2] - points[b + 2]);
      if (length < hinges[h + 2] * 0.86) hinges[h + 2] += (length - hinges[h + 2]) * 0.12;
    }
    if (step % stepsPerFrame === 0) samples.push(Float32Array.from(points));
  }

  const folded = Float64Array.from(points);
  for (let step = 1; step <= 80; step++) {
    const t = step / 80;
    const unfold = t * t * (3 - 2 * t);
    for (let pass = 0; pass < 12; pass++) {
      for (let i = 0; i < points.length; i++) {
        const target = folded[i] + (rest[i] - folded[i]) * unfold;
        points[i] += (target - points[i]) * (i % 3 === 2 ? 0.04 : 0.22);
      }
      constrain(hinges, 4, 0.7, pass % 2 === 0);
      constrain(edges, 3, 1, pass % 2 !== 0);
    }
  }

  return { samples, creased: Float32Array.from(points) };
}

function mountStoryPaper(root) {
  if (!root) return null;

  const opts = {
    width: 540,
    height: 1950,
    releaseBehavior: 'creased',
    crumpleAmount: 0.85,
    crumpleDuration: 0.55,
    releaseDuration: 0.45,
    foldCount: 6,
    foldSharpness: 0.6,
    wrinkleDepth: 0.65,
    creaseStrength: 0.22,
    paperColor: '#f4f0e8',
    roughness: 0.92,
    paperTexture: 0.08,
    lightIntensity: 1.8,
    lightAngle: -35,
    shadow: true,
    shadowOpacity: 0.16,
    draggable: true,
    dragRotation: 10,
    rotation: 0,
    seed: 7,
    detail: 48
  };

  const canvas = root.querySelector('.paper-crumple-canvas');
  const hit = root.querySelector('.paper-crumple-hit');
  if (!canvas || !hit) return null;

  canvas.style.filter = `drop-shadow(0 14px 28px rgb(0 0 0 / ${opts.shadowOpacity}))`;

  function setStatus(next) {
    root.dataset.status = next;
    const isReady = next === 'ready';
    canvas.style.visibility = isReady ? 'visible' : 'hidden';
    hit.style.visibility = isReady ? 'visible' : 'hidden';
    hit.disabled = !isReady;
  }

  setStatus('loading');

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  } catch {
    setStatus('error');
    return null;
  }

  const paperWidth = opts.width;
  const paperHeight = opts.height;
  const aspect = paperHeight / paperWidth;
  const shortSide = Math.min(1, aspect);
  const resolution = Math.round(clamp(opts.detail / 4, 8, 24));
  const columns = Math.max(8, Math.round(resolution / Math.max(1, aspect)));
  const rows = Math.max(8, Math.round(resolution * Math.min(1, aspect)));
  const rng = randomSource(opts.seed);
  const count = (columns + 1) * (rows + 1);

  const original = new Float32Array(count * 3);
  const positions = new Float32Array(count * 3);
  const uvs = new Float32Array(count * 2);
  const indices = [];

  for (let row = 0; row <= rows; row++) {
    for (let col = 0; col <= columns; col++) {
      const index = row * (columns + 1) + col;
      const u = (col + (col > 0 && col < columns ? (rng() - 0.5) * 0.5 : 0)) / columns;
      const v = (row + (row > 0 && row < rows ? (rng() - 0.5) * 0.5 : 0)) / rows;
      original[index * 3] = u - 0.5;
      original[index * 3 + 1] = (v - 0.5) * aspect;
      uvs[index * 2] = u;
      uvs[index * 2 + 1] = v;
      if (col < columns && row < rows) {
        const a = index, b = index + 1, c = index + columns + 1, d = c + 1;
        if (rng() > 0.5) indices.push(a, b, d, a, d, c);
        else indices.push(a, b, c, b, d, c);
      }
    }
  }

  const paperPath = createPaperPath(
    original,
    indices,
    shortSide,
    opts.foldCount,
    opts.foldSharpness,
    opts.wrinkleDepth,
    opts.seed
  );

  const renderPositions = new Float32Array(indices.length * 3);
  const renderNormals = new Float32Array(indices.length * 3);
  const renderUvs = new Float32Array(indices.length * 2);
  const faceNormals = new Float32Array(indices.length);
  const incidentFaces = Array.from({ length: count }, () => []);

  for (let i = 0; i < indices.length; i++) {
    renderUvs[i * 2] = uvs[indices[i] * 2];
    renderUvs[i * 2 + 1] = uvs[indices[i] * 2 + 1];
    incidentFaces[indices[i]].push(Math.floor(i / 3) * 3);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(renderPositions, 3).setUsage(THREE.DynamicDrawUsage));
  geometry.setAttribute('normal', new THREE.BufferAttribute(renderNormals, 3).setUsage(THREE.DynamicDrawUsage));
  geometry.setAttribute('uv', new THREE.BufferAttribute(renderUvs, 2));

  const grainData = new Uint8Array(128 * 128 * 4);
  for (let i = 0; i < grainData.length; i += 4) {
    const value = 100 + Math.floor(rng() * 155);
    grainData[i] = grainData[i + 1] = grainData[i + 2] = value;
    grainData[i + 3] = 255;
  }
  const grain = new THREE.DataTexture(grainData, 128, 128);
  grain.wrapS = grain.wrapT = THREE.RepeatWrapping;
  grain.repeat.set(5, 5 * aspect);
  grain.magFilter = THREE.LinearFilter;
  grain.minFilter = THREE.LinearFilter;
  grain.needsUpdate = true;

  const materialOptions = {
    roughness: opts.roughness,
    metalness: 0,
    bumpMap: grain,
    bumpScale: opts.paperTexture * 0.32,
    transparent: true,
    flatShading: false
  };

  const frontMaterial = new THREE.MeshStandardMaterial({
    ...materialOptions,
    side: THREE.FrontSide
  });
  const backMaterial = new THREE.MeshStandardMaterial({
    ...materialOptions,
    side: THREE.BackSide,
    color: opts.paperColor,
    opacity: 0.52
  });

  const lighting = { value: 0 };
  for (const material of [frontMaterial, backMaterial]) {
    material.onBeforeCompile = (shader) => {
      shader.uniforms.paperLighting = lighting;
      shader.fragmentShader = 'uniform float paperLighting;\n' + shader.fragmentShader;
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
        #include <map_fragment>
        #ifdef USE_MAP
          if (vMapUv.x < 0.0 || vMapUv.x > 1.0 || vMapUv.y < 0.0 || vMapUv.y > 1.0) discard;
          ${material === backMaterial ? 'diffuseColor.rgb = diffuse;' : ''}
        #endif
      `
      );
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
        outgoingLight = mix(diffuseColor.rgb, outgoingLight, paperLighting);
        #include <opaque_fragment>
      `
      );
    };
    material.customProgramCacheKey = () => `paper-transparent-${material === backMaterial ? 'stock' : 'print'}`;
  }

  const depthMaterial = new THREE.MeshDepthMaterial({
    depthPacking: THREE.RGBADepthPacking,
    alphaTest: 0.04,
    side: THREE.DoubleSide
  });

  const sheet = new THREE.Group();
  const front = new THREE.Mesh(geometry, frontMaterial);
  const back = new THREE.Mesh(geometry, backMaterial);
  front.castShadow = true;
  front.receiveShadow = true;
  back.receiveShadow = true;
  front.customDepthMaterial = depthMaterial;
  sheet.add(front, back);

  const scene = new THREE.Scene();
  scene.add(sheet);

  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 10000);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xa4a0b0, 1.35));

  const light = new THREE.DirectionalLight(0xfffaf0, opts.lightIntensity);
  light.castShadow = true;
  light.shadow.mapSize.set(1024, 1024);
  light.shadow.bias = -0.0002;
  light.shadow.normalBias = 0.6;
  light.shadow.radius = 3;
  scene.add(light, light.target);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.ShadowMaterial({ opacity: opts.shadowOpacity, depthWrite: false })
  );
  floor.receiveShadow = true;
  scene.add(floor);

  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const amount = spring(), memory = spring(), posX = spring(), posY = spring(), tiltX = spring(), tiltY = spring();
  const springs = [amount, memory, posX, posY, tiltX, tiltY];
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const anchor = new THREE.Vector3(), world = new THREE.Vector3(), corner = new THREE.Vector3();
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  const weights = new THREE.Vector3(1, 0, 0);

  let gripIndices = [Math.floor(count / 2), 0, 0];
  let viewportWidth = 1, viewportHeight = 1, scale = paperWidth;
  let pointerX = 0, pointerY = 0, lastX = 0, lastY = 0, lastMove = 0;
  let speedX = 0, speedY = 0;
  let held = false, keyboard = false, pointerId = null;
  let peak = 0, ready = false, inView = true, contextLost = false;
  let frame = 0, lastTime = 0;
  let previousAmount = -1, previousMemory = -1;
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduceMotion = media.matches;

  function deform() {
    if (amount.value === previousAmount && memory.value === previousMemory) return;
    previousAmount = amount.value;
    previousMemory = memory.value;
    const fold = clamp(amount.value, 0, 1);
    const f = fold * (paperPath.samples.length - 1);
    const lower = Math.floor(f);
    const upper = Math.min(lower + 1, paperPath.samples.length - 1);
    const mix = f - lower;
    const from = paperPath.samples[lower];
    const to = paperPath.samples[upper];

    for (let i = 0; i < positions.length; i++) {
      positions[i] = from[i] + (to[i] - from[i]) * mix;
      positions[i] += (paperPath.creased[i] - original[i]) * memory.value * (1 - fold);
    }

    for (let face = 0; face < indices.length; face += 3) {
      const ia = indices[face] * 3, ib = indices[face + 1] * 3, ic = indices[face + 2] * 3;
      const bx = positions[ib] - positions[ia], by = positions[ib + 1] - positions[ia + 1], bz = positions[ib + 2] - positions[ia + 2];
      const cx = positions[ic] - positions[ia], cy = positions[ic + 1] - positions[ia + 1], cz = positions[ic + 2] - positions[ia + 2];
      const nx = by * cz - bz * cy, ny = bz * cx - bx * cz, nz = bx * cy - by * cx;
      const length = Math.hypot(nx, ny, nz) || 1;
      faceNormals[face] = nx / length;
      faceNormals[face + 1] = ny / length;
      faceNormals[face + 2] = nz / length;
    }

    for (let i = 0; i < indices.length; i++) {
      const source = indices[i] * 3;
      const face = Math.floor(i / 3) * 3;
      let nx = 0, ny = 0, nz = 0;
      for (const neighbor of incidentFaces[indices[i]]) {
        const dot =
          faceNormals[face] * faceNormals[neighbor] +
          faceNormals[face + 1] * faceNormals[neighbor + 1] +
          faceNormals[face + 2] * faceNormals[neighbor + 2];
        const weight = THREE.MathUtils.smoothstep(dot, 0.88 - (1 - opts.foldSharpness) * 0.18, 0.98);
        nx += faceNormals[neighbor] * weight;
        ny += faceNormals[neighbor + 1] * weight;
        nz += faceNormals[neighbor + 2] * weight;
      }
      const length = Math.hypot(nx, ny, nz) || 1;
      renderPositions[i * 3] = positions[source];
      renderPositions[i * 3 + 1] = positions[source + 1];
      renderPositions[i * 3 + 2] = positions[source + 2];
      renderNormals[i * 3] = nx / length;
      renderNormals[i * 3 + 1] = ny / length;
      renderNormals[i * 3 + 2] = nz / length;
    }

    geometry.attributes.position.needsUpdate = true;
    geometry.attributes.normal.needsUpdate = true;
    geometry.computeBoundingSphere();
    geometry.computeBoundingBox();
    lighting.value = THREE.MathUtils.smoothstep(fold + memory.value, 0, 0.4);
  }

  function placeHitTarget() {
    const bounds = geometry.boundingBox;
    if (!bounds || viewportWidth < 10 || viewportHeight < 10) return;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (let i = 0; i < 8; i++) {
      corner.set(
        i & 1 ? bounds.max.x : bounds.min.x,
        i & 2 ? bounds.max.y : bounds.min.y,
        i & 4 ? bounds.max.z : bounds.min.z
      );
      corner.applyMatrix4(sheet.matrixWorld).project(camera);
      const x = ((corner.x + 1) * viewportWidth) / 2;
      const y = ((1 - corner.y) * viewportHeight) / 2;
      minX = Math.min(minX, x); maxX = Math.max(maxX, x);
      minY = Math.min(minY, y); maxY = Math.max(maxY, y);
    }
    hit.style.transform = `translate3d(${minX}px, ${minY}px, 0)`;
    hit.style.width = `${Math.max(24, maxX - minX)}px`;
    hit.style.height = `${Math.max(24, maxY - minY)}px`;
  }

  function setPointer(x, y) {
    pointer.set((x / viewportWidth) * 2 - 1, 1 - (y / viewportHeight) * 2);
    raycaster.setFromCamera(pointer, camera);
  }

  function render(time) {
    frame = 0;
    if (!ready || contextLost || !inView || document.hidden || viewportWidth < 10 || viewportHeight < 10) return;
    const dt = lastTime ? Math.min(0.04, (time - lastTime) / 1000) : 1 / 60;
    lastTime = time;
    let moving = false;
    const duration = held ? opts.crumpleDuration : opts.releaseDuration;
    for (const s of springs) {
      moving = advance(s, dt, s === amount || s === memory ? duration : 0.42, reduceMotion || keyboard) || moving;
    }
    peak = Math.max(peak, amount.value);
    deform();
    sheet.rotation.set(tiltX.value, tiltY.value, 0);

    if (held && !keyboard) {
      const attribute = geometry.attributes.position;
      anchor.set(0, 0, 0);
      for (let i = 0; i < 3; i++) {
        a.fromBufferAttribute(attribute, gripIndices[i]);
        anchor.addScaledVector(a, weights.getComponent(i));
      }
      anchor.multiplyScalar(scale).applyEuler(sheet.rotation);
      plane.constant = -anchor.z;
      setPointer(pointerX, pointerY);
      if (raycaster.ray.intersectPlane(plane, world)) {
        posX.value = posX.target = world.x - anchor.x;
        posY.value = posY.target = world.y - anchor.y;
        posX.velocity = posY.velocity = 0;
      }
    }

    sheet.position.set(posX.value, posY.value, 0);
    sheet.updateMatrixWorld(true);

    const shadowBounds = geometry.boundingBox;
    if (shadowBounds) {
      let backZ = Infinity;
      for (let i = 0; i < 8; i++) {
        corner.set(
          i & 1 ? shadowBounds.max.x : shadowBounds.min.x,
          i & 2 ? shadowBounds.max.y : shadowBounds.min.y,
          i & 4 ? shadowBounds.max.z : shadowBounds.min.z
        );
        corner.applyMatrix4(sheet.matrixWorld);
        backZ = Math.min(backZ, corner.z);
      }
      floor.position.z = backZ - scale * shortSide * 0.08;
    }

    renderer.render(scene, camera);
    placeHitTarget();
    if (moving) wake();
  }

  function wake() {
    if (!frame && ready && inView && !document.hidden && !contextLost && viewportWidth >= 10 && viewportHeight >= 10) {
      frame = requestAnimationFrame(render);
    }
  }

  function resize() {
    const rect = root.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    viewportWidth = rect.width;
    viewportHeight = rect.height;
    scale =
      paperWidth *
      Math.min(1, Math.max(1, viewportWidth - 8) / paperWidth, Math.max(1, viewportHeight - 8) / paperHeight);
    sheet.scale.setScalar(scale);
    camera.aspect = viewportWidth / viewportHeight;
    camera.position.z = viewportHeight / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(viewportWidth, viewportHeight, false);

    const reach = Math.max(viewportWidth, viewportHeight);
    const angle = THREE.MathUtils.degToRad(opts.lightAngle);
    light.position.set(Math.sin(angle) * reach, Math.cos(angle) * reach, reach * 4);
    light.shadow.camera.left = light.shadow.camera.bottom = -reach;
    light.shadow.camera.right = light.shadow.camera.top = reach;
    light.shadow.camera.near = 1;
    light.shadow.camera.far = reach * 6;
    light.shadow.camera.updateProjectionMatrix();

    floor.position.z = -scale * shortSide * 0.12;
    floor.scale.set(viewportWidth * 4, viewportHeight * 4, 1);

    if (ready) {
      sheet.updateMatrixWorld(true);
      renderer.render(scene, camera);
      placeHitTarget();
    }
    wake();
  }

  function finish(instant = false) {
    if (!held) return;
    held = false;
    hit.setAttribute('aria-pressed', 'false');
    hit.dataset.held = 'false';
    const captured = pointerId;
    pointerId = null;
    if (captured !== null && hit.hasPointerCapture(captured)) hit.releasePointerCapture(captured);

    amount.target = 0;
    memory.target = Math.max(memory.value, peak * opts.creaseStrength);
    tiltX.target = tiltY.target = 0;
    posX.target = posY.target = 0;

    if (instant || keyboard || reduceMotion) {
      for (const s of springs) advance(s, 0, 0, true);
    }
    keyboard = false;
    wake();
  }

  function reset() {
    finish(true);
    for (const s of springs) s.target = s.value = s.velocity = 0;
    peak = 0;
    wake();
  }

  function startHold() {
    held = true;
    peak = amount.value;
    amount.target = opts.crumpleAmount;
    hit.setAttribute('aria-pressed', 'true');
    hit.dataset.held = 'true';
    wake();
  }

  hit.addEventListener('pointerdown', (event) => {
    if (!ready || held || event.button !== 0 || !event.isPrimary) return;
    const rect = root.getBoundingClientRect();
    pointerX = lastX = event.clientX - rect.left;
    pointerY = lastY = event.clientY - rect.top;
    setPointer(pointerX, pointerY);
    sheet.updateMatrixWorld(true);
    const intersection = raycaster.intersectObjects([front, back], false)[0];
    if (!intersection?.face) return;

    event.preventDefault();
    hit.dataset.pointer = 'true';
    hit.focus({ preventScroll: true });
    const { face } = intersection;
    gripIndices = [face.a, face.b, face.c];
    const attribute = geometry.attributes.position;
    a.fromBufferAttribute(attribute, face.a);
    b.fromBufferAttribute(attribute, face.b);
    c.fromBufferAttribute(attribute, face.c);
    THREE.Triangle.getBarycoord(sheet.worldToLocal(intersection.point.clone()), a, b, c, weights);

    keyboard = false;
    pointerId = event.pointerId;
    speedX = speedY = 0;
    lastMove = performance.now();
    hit.setPointerCapture(event.pointerId);
    startHold();
  });

  hit.addEventListener('pointermove', (event) => {
    if (!held || event.pointerId !== pointerId) return;
    const rect = root.getBoundingClientRect();
    const now = performance.now();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const dt = Math.max(0.008, (now - lastMove) / 1000);
    speedX = (x - lastX) / dt;
    speedY = (y - lastY) / dt;
    lastX = x; lastY = y; lastMove = now;
    pointerX = clamp(x, 12, viewportWidth - 12);
    pointerY = clamp(y, 12, viewportHeight - 12);
    const maxTilt = reduceMotion ? 0 : THREE.MathUtils.degToRad(opts.dragRotation);
    tiltX.target = clamp(speedY / 1800, -1, 1) * maxTilt;
    tiltY.target = clamp(speedX / 1800, -1, 1) * maxTilt;
    wake();
  });

  hit.addEventListener('pointerup', (e) => { if (e.pointerId === pointerId) finish(); });
  hit.addEventListener('pointercancel', (e) => { if (e.pointerId === pointerId) finish(true); });
  hit.addEventListener('lostpointercapture', (e) => { if (e.pointerId === pointerId) finish(); });
  window.addEventListener('blur', () => finish(true));
  document.addEventListener('visibilitychange', () => {
    lastTime = 0;
    if (document.hidden) finish(true);
    else wake();
  });

  new ResizeObserver(resize).observe(root);

  const storyOverlay = document.getElementById('storyOverlay');
  if (storyOverlay) {
    new MutationObserver(() => {
      if (storyOverlay.classList.contains('open')) {
        requestAnimationFrame(() => {
          resize();
          wake();
        });
      }
    }).observe(storyOverlay, { attributes: true, attributeFilter: ['class'] });
  }

  deform();

  const applyTexture = () => {
    const tex = createFullNoteTexture(renderer);
    frontMaterial.map = tex;
    backMaterial.map = tex;
    depthMaterial.map = tex;
    frontMaterial.needsUpdate = backMaterial.needsUpdate = depthMaterial.needsUpdate = true;
    ready = true;
    setStatus('ready');
    resize();
    wake();
  };

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(applyTexture);
  } else {
    applyTexture();
  }

  return { reset };
}

const storyPaperStage = document.getElementById('storyPaperStage');
if (storyPaperStage) {
  const storyPaper = mountStoryPaper(storyPaperStage);
  const resetBtn = document.getElementById('resetStoryCrumpleBtn');
  if (resetBtn && storyPaper) {
    resetBtn.addEventListener('click', () => storyPaper.reset());
  }
}