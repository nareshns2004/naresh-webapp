/* era.js (index.html only): the AI/ML-infrastructure layer.
   Scrolling the homepage walks through the concepts this site is about. Every section is a concept band (data-era)
   that reinforces what the section says:
   (hero: neural constellation) → Work = distributed training (ring all-reduce) → (ANN interlude) → Evidence = telemetry & proof
   (flame graphs, counters) → Core stack = the AI-infra stack, silicon to serving → Security = zero-trust AI infra (dark SOC band:
   radar, policy log, binary rain over a firewall) → Writing = interactive models (leaf-spine fabric, packet path) → (RNN / LSTM interlude) →
   Toolbox = ML platforms (pods, job spec, data-centre floor) → (AlexNet / CNN interlude) → Book = foundation models on AI supercomputers →
   References = a reading path (bookshelf, papers) → Profiles = code, models & data (attention map, model card) → (Quantum AI interlude) →
   Contact = let's talk (chat bubbles).
   This file draws each band's skyline (the border above the section), small side-panel diagrams in the margins, and fills the margins with the icons and logos of that layer of the stack,
   draws the interludes (ANN, RNN, AlexNet, Quantum AI), and runs the fixed bottom-left "stack dial" naming the concept in view.
   Shapes come from a seeded RNG, so every visit draws the same picture. Decoration only: aria-hidden, static under reduced motion.
   Icons: assets/tech/ (drawn for this site, see assets/tech/CREDITS.md). Colours come from each band's CSS variables. */
(() => {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const A = 'assets/tech/';
  const W = 1440;
  const n = v => Math.round(v * 10) / 10;
  const rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const between = (r, a, b) => a + r() * (b - a);
  const pick = (r, list) => list[Math.floor(r() * list.length)];
  const svg = (h, body, cls = '', pos = '') =>
    `<svg class="${cls}" style="${pos}" viewBox="0 0 ${W} ${h}" preserveAspectRatio="xMidYMax slice" width="100%" height="${h}" aria-hidden="true" focusable="false">${body}</svg>`;
  const fill = v => `style="fill:var(${v})"`;
  const R = (x, y, w, h, v, extra = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" ${fill(v)} ${extra}/>`;
  const C = (x, y, r, v, extra = '') => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" ${fill(v)} ${extra}/>`;
  const S = (d, v, w, extra = '') => `<path d="${d}" style="fill:none;stroke:var(${v})" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
  const SIG = (d, w, dash, r, op = 0.9) => `<path d="${d}" class="sig" style="fill:none;stroke:var(--glow);--d:${n(between(r, 0, 4))}s" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${dash}" opacity="${op}"/>`;
  const base = (y, h) => R(-60, y, W + 120, h - y + 4, '--band');
  const LEDS = ['#3CCB7F', '#39C5E0', '#F2C230'];
  const led = (r, x, y, rad = 2) => `<circle class="led" cx="${n(x)}" cy="${n(y)}" r="${rad}" style="fill:${pick(r, LEDS)};--d:${n(between(r, 0, 3))}s"/>`;
  // a PCB trace: runs right, jogs 45° up or down, carries a moving signal pulse
  const trace = (r, y0, v, w = 2) => { let x = -40, y = y0, d = `M${x} ${y}`;
    while (x < W + 40) { x += between(r, 60, 180); d += `H${n(x)}`; if (r() < 0.6) { const dy = pick(r, [-14, -8, 8, 14]); x += Math.abs(dy); y += dy; d += `L${n(x)} ${n(y)}`; } }
    return S(d, v, w) + SIG(d, w + 0.6, '10 230', r); };

  /* ── skylines: each returns [height, svg body] ── */
  const EDGE = {
    // distributed training: GPU nodes in a ring, gradient chunks hopping node to node, the ring closing overhead (ring all-reduce)
    ring(r) { const h = 170, g = 150; let b = '', cs = [];
      for (let x = -10; x < W + 40;) { const w = between(r, 74, 104), hh = between(r, 38, 58), y = g - hh; cs.push([x + w / 2, y]);
        b += R(x, y, w, hh, '--deep', 'rx="4"') + R(x + 5, y + 5, w - 10, 7, '--back2', 'rx="2" opacity=".8"');
        for (let k = 0; k < 4; k++) b += R(x + 6 + k * (w - 12) / 4, y + 16, (w - 12) / 4 - 4, hh - 24, '--back2', 'rx="2" opacity=".55"');
        b += led(r, x + w - 9, y + 8.5, 1.8); x += w + between(r, 36, 60); }
      cs.forEach(([x, y], i) => { const q = cs[i + 1]; if (!q) return; const d = `M${n(x + 14)} ${n(y)}Q${n((x + q[0]) / 2)} ${n(Math.min(y, q[1]) - 46)} ${n(q[0] - 14)} ${n(q[1])}`;
        b += S(d, '--back2', 1.8) + SIG(d, 3, '8 120', r); b += `<path d="M${n(q[0] - 20)} ${n(q[1] - 7)}l6 7 2-9" style="fill:none;stroke:var(--back2)" stroke-width="1.8"/>`; });
      const d = `M${n(cs[cs.length - 1][0])} ${n(cs[cs.length - 1][1])}V14H${n(cs[0][0])}V${n(cs[0][1])}`;
      return [h, S(d, '--back', 2.2, 'stroke-dasharray="2 6"') + SIG(d, 2.4, '16 300', r, 0.7) + b + base(g, h)]; },
    // neural networks: a row of activation functions (ReLU, sigmoid, tanh, GELU, swish) plotted on little axes, weights wired behind
    activations(r) { const h = 160, g = 140; let b = '';
      for (let i = 0; i < 3; i++) b += trace(r, 34 + i * 20, '--back', 1.6);
      const F = [['ReLU', t => Math.max(0, t) / 3], ['σ', t => 1 / (1 + Math.exp(-2 * t))], ['tanh', t => (Math.tanh(t) + 1) / 2],
        ['GELU', t => (t / (1 + Math.exp(-1.702 * t)) + 0.2) / 3.2], ['swish', t => (t / (1 + Math.exp(-t)) + 0.3) / 3.3]];
      for (let x = 10, i = Math.floor(r() * 5); x < W; i++) { const [nm, f] = F[i % F.length], w = 118, hh = 72, y = g - hh - 12;
        b += R(x, y, w, hh + 12, '--band', 'rx="6" opacity=".92"') + `<rect x="${n(x)}" y="${n(y)}" width="${w}" height="${hh + 12}" rx="6" style="fill:none;stroke:var(--back2)" stroke-width="1.4"/>`;
        b += S(`M${n(x + 10)} ${n(y + hh - 4)}H${n(x + w - 10)}M${n(x + w / 2)} ${n(y + 8)}V${n(y + hh + 2)}`, '--back2', 1);
        let d = ''; for (let k = 0; k <= 40; k++) { const t = -3 + k * 0.15; d += (d ? 'L' : 'M') + n(x + 10 + k * (w - 20) / 40) + ' ' + n(y + hh - 4 - (hh - 16) * Math.min(1, Math.max(0, f(t)))); }
        b += S(d, '--deep', 2.6) + T(x + 10, y + hh + 9, nm, 9, '--deep', 'opacity=".85"');
        x += w + between(r, 26, 60); }
      return [h, b + base(g, h)]; },
    // GPU fabric: spine switches overhead, leaf switches, GPU servers below, every leaf wired to every spine (rails glow in colour)
    fabric(r) { const h = 200, g = 186, RAIL = ['#39C5E0', '#F2C230', '#3CCB7F', '#7FA3FF']; let b = '', sp = [], lf = [];
      for (let k = 0; k < 7; k++) sp.push(80 + k * (W - 160) / 6);
      for (let x = 30; x < W; x += between(r, 104, 132)) lf.push(x);
      lf.forEach(x => sp.forEach(s => { const d = `M${n(x)} 90L${n(s)} 34`; b += S(d, '--back2', 0.9, 'opacity=".55"'); if (r() < 0.08) b += SIG(d, 2, '6 120', r); }));
      sp.forEach(s => { b += R(s - 40, 18, 80, 16, '--deep', 'rx="3"'); for (let k = 0; k < 8; k++) b += R(s - 34 + k * 9, 23, 6, 5, '--glow', 'opacity=".55"'); });
      lf.forEach((x, i) => { b += R(x - 30, 90, 60, 14, '--deep', 'rx="3"'); for (let k = 0; k < 6; k++) b += R(x - 25 + k * 8.6, 94, 5.5, 5, '--back2');
        const hh = between(r, 46, 66), w = 70; b += R(x - w / 2, g - hh, w, hh, '--back2', 'rx="3"');
        for (let u = g - hh + 6; u < g - 6; u += 10) { b += R(x - w / 2 + 5, u, w - 10, 6, '--deep', 'rx="1" opacity=".5"'); if (r() < 0.5) b += led(r, x + w / 2 - 9, u + 3, 1.4); }
        for (let k = 0; k < 4; k++) { const c = RAIL[k], sx = x - 15 + k * 10; b += `<path d="M${n(sx)} 104V${n(g - hh)}" style="stroke:${c}" stroke-width="1.8" opacity=".85"/>`; } });
      return [h, b + base(g, h)]; },
    // recurrent nets: a chain of cells passing hidden state h(t) along, a time series traced above them
    series(r) { const h = 170, g = 150; let b = '', pts = [], yv = 60;
      for (let x = 10; x < W; x += 96) { const y = g - 34; b += R(x, y, 60, 28, '--deep', 'rx="6"') + T(x + 20, y + 19, 'h', 12, '--band') + T(x + 30, y + 22, 't', 8, '--band', 'opacity=".8"');
        if (x + 96 < W + 60) { const d = `M${n(x + 60)} ${y + 14}H${n(x + 94)}`; b += S(d, '--back2', 2) + SIG(d, 3, '8 40', r) + `<path d="M${n(x + 88)} ${y + 9}l6 5-6 5" style="fill:none;stroke:var(--back2)" stroke-width="2"/>`; }
        yv = Math.max(24, Math.min(92, yv + between(r, -22, 22))); pts.push([x + 30, yv]); b += S(`M${n(x + 30)} ${y}V${n(yv + 6)}`, '--back', 1.4, 'stroke-dasharray="2 4"'); }
      const d = pts.map((p, i) => (i ? 'L' : 'M') + n(p[0]) + ' ' + n(p[1])).join('');
      b += S(d, '--back2', 2.2) + pts.map(([x, y]) => C(x, y, 4, '--deep')).join('');
      return [h, b + base(g, h)]; },
    // AI accelerators: a die floorplan drawn as a city: logic blocks, SRAM arrays, bond wires to the pads
    silicon(r) { const h = 170; let b = '';
      for (let x = -20; x < W + 40;) { const w = between(r, 40, 110), hh = between(r, 40, 110); b += R(x, 150 - hh, w, hh, '--back'); x += w + between(r, 2, 10); }
      for (let x = -10; x < W + 40;) { const w = between(r, 50, 130), hh = between(r, 24, 70), y = 150 - hh; b += R(x, y, w, hh, '--back2');
        if (r() < 0.6) for (let gx = x + 5; gx < x + w - 6; gx += 8) for (let gy = y + 6; gy < 146; gy += 8) b += R(gx, gy, 4, 4, '--band', 'opacity=".55"');
        else b += S(`M${n(x + 6)} ${n(y + 10)}H${n(x + w - 6)}M${n(x + 6)} ${n(y + 18)}H${n(x + w * 0.6)}`, '--deep', 1.4, 'opacity=".6"');
        if (r() < 0.35) b += S(`M${n(x + w / 2)} ${n(y)}Q${n(x + w / 2 + 20)} ${n(y - 40)} ${n(x + w / 2 + 46)} ${n(y - 6)}`, '--deep', 1.2, 'opacity=".7"');
        x += w + between(r, 4, 14); }
      for (let x = 10; x < W; x += 26) b += R(x, 152, 14, 8, '--deep', 'opacity=".75"');
      return [h, b + base(160, h)]; },
    // cyber security: binary rain falling onto a firewall, padlocks along the top
    vault(r) { const h = 170; let b = '';
      for (let x = 8; x < W; x += 22) for (let y = 50; y < 96; y += 14) if (r() < 0.55)
        b += `<text x="${x}" y="${y}" class="${r() < 0.15 ? 'led' : ''}" style="font:600 11px var(--font-mono);fill:var(--back2);--d:${n(between(r, 0, 3))}s" opacity="${n(between(r, 0.35, 0.9))}">${r() < 0.5 ? 0 : 1}</text>`;
      for (let row = 0; row < 4; row++) { const y = 112 + row * 12;
        for (let x = row % 2 ? -18 : -40; x < W + 40; x += 38) b += R(x, y, 35, 10, row % 2 ? '--back2' : '--deep', `rx="1" opacity="${row % 2 ? 1 : 0.8}"`); }
      for (let x = 70; x < W; x += between(r, 170, 260)) {
        b += S(`M${n(x - 7)} 92v-6a7 7 0 0 1 14 0v6`, '--deep', 3) + R(x - 12, 92, 24, 19, '--deep', 'rx="3"') + C(x, 100, 2.6, '--band') + R(x - 1, 101, 2, 5, '--band'); }
      return [h, b + base(160, h)]; },
    // deep learning: layers of a neural network spanning the page, signals flowing forward
    neurons(r) { const h = 170; let b = '', cols = [];
      for (let x = 20; x < W; x += between(r, 90, 140)) { const k = Math.floor(between(r, 3, 6)), ys = []; for (let i = 0; i < k; i++) ys.push(30 + (i + 0.5) * 110 / k + between(r, -6, 6)); cols.push([x, ys]); }
      cols.forEach(([x, ys], i) => { const nx = cols[i + 1]; if (nx) ys.forEach(y => nx[1].forEach(y2 => { const d = `M${n(x)} ${n(y)}L${n(nx[0])} ${n(y2)}`;
        b += S(d, '--back2', 1, 'opacity=".55"'); if (r() < 0.12) b += SIG(d, 2, '5 235', r); })); });
      cols.forEach(([x, ys]) => ys.forEach(y => b += C(x, y, 6, '--deep') + C(x, y, 2.4, '--band')));
      return [h, b + base(156, h)]; },
    // 2017: a sequence of tokens; arcs are attention between them
    tokens(r) { const h = 160; let b = '', xs = [];
      for (let x = -10; x < W + 40;) { const w = between(r, 34, 70), hh = between(r, 18, 46); xs.push(x + w / 2); b += R(x, 140 - hh, w, hh, r() < 0.3 ? '--deep' : '--back2', 'rx="5"'); x += w + 8; }
      for (let i = 0; i < 46; i++) { const a = Math.floor(r() * xs.length), bb = Math.min(xs.length - 1, a + 1 + Math.floor(r() * 6)); if (a === bb) continue;
        const x1 = xs[a], x2 = xs[bb], top = 90 - Math.min(80, (x2 - x1) * 0.35);
        b += S(`M${n(x1)} 92Q${n((x1 + x2) / 2)} ${n(top)} ${n(x2)} 92`, '--deep', between(r, 0.8, 2.4), `opacity="${n(between(r, 0.25, 0.7))}"`); }
      return [h, b + base(140, h)]; },
    // GPU kernels: a graphics card seen edge-on: GPU die between HBM stacks, power stages, memory, fans, I/O bracket, gold fingers
    board(r) { const h = 170, g = 132; let b = R(-60, g, W + 120, 16, '--deep', 'opacity=".85"'); let last = '';
      for (let x = 0; x < W + 20; x += 9) if (r() < 0.8) b += `<rect x="${x}" y="${g + 16}" width="6" height="8" style="fill:#C9A14A" opacity=".85"/>`;
      const mods = {
        die(x) { let o = R(x, g - 10, 170, 10, '--back2', 'rx="1"') + R(x + 20, g - 16, 130, 6, '--back');
          o += R(x + 55, g - 32, 60, 16, '--deep', 'rx="2"') + R(x + 62, g - 29, 46, 2, '--glow', 'opacity=".8"');
          for (const hx of [x + 24, x + 124]) for (let k = 0; k < 5; k++) o += R(hx, g - 20 - k * 5, 22, 4, k % 2 ? '--deep' : '--back2', 'rx="1"');
          return [o, 180]; },
        vrm(x) { let o = '', w = 0; for (let k = 0; k < 6; k++) { o += R(x + w, g - 16, 15, 16, '--deep', 'rx="3"') + R(x + w + 3, g - 13, 9, 3, '--back2'); w += 20; }
          for (let k = 0; k < 5; k++) o += R(x + w + k * 11, g - 24, 8, 24, '--back2', 'rx="4"') + R(x + w + k * 11, g - 24, 8, 3, '--deep', 'rx="1.5"'); return [o, w + 60]; },
        fans(x) { let o = ''; for (let k = 0; k < 2; k++) { const cx = x + 60 + k * 120, cy = g - 40; o += C(cx, cy, 52, '--back') + C(cx, cy, 52, '--band', 'opacity=".0"');
          for (let a = 0; a < 7; a++) { const t = a * 0.8976; o += S(`M${n(cx)} ${n(cy)}Q${n(cx + 30 * Math.cos(t + 0.5))} ${n(cy + 30 * Math.sin(t + 0.5))} ${n(cx + 48 * Math.cos(t))} ${n(cy + 48 * Math.sin(t))}`, '--back2', 4); }
          o += C(cx, cy, 12, '--deep'); } return [R(x, g - 10, 240, 10, '--deep', 'opacity=".6"') + o, 250]; },
        mem(x) { let o = ''; for (let k = 0; k < 6; k++) o += R(x + k * 26, g - 7, 22, 7, '--deep', 'rx="1"') + R(x + k * 26 + 3, g - 6, 6, 1.5, '--glow', 'opacity=".6"'); return [o, 166]; },
        io(x) { let o = R(x, g - 92, 16, 92, '--back2', 'rx="2"'); for (let k = 0; k < 4; k++) o += R(x + 4, g - 84 + k * 20, 8, 12, '--deep', 'rx="1"'); return [o, 50]; },
        fins(x) { let o = ''; const run = Math.floor(between(r, 14, 24)), hh = between(r, 40, 66); for (let k = 0; k < run; k++) o += R(x + k * 7, g - hh, 3, hh, '--back2');
          o += S(`M${n(x + 8)} ${g}V${n(g - hh * 0.8)}M${n(x + run * 7 - 8)} ${g}V${n(g - hh * 0.8)}`, '--deep', 5, 'opacity=".75"'); return [o, run * 7 + 16]; },
      };
      for (let x = -30; x < W + 40;) { let k; do k = pick(r, Object.keys(mods)); while (k === last); last = k; const [o, w] = mods[k](x); b += o; x += w + between(r, 10, 30); }
      return [h, b + base(g + 24, h)]; },
    // ML platforms: a data-centre floor: compute racks, storage arrays, a tape library, a spine switch with fibre, cooling, batteries
    datacenter(r) { const h = 200, g = 184, FIB = ['#39C5E0', '#F2C230', '#3CCB7F', '#7FA3FF']; let b = S(`M-40 16H${W + 40}`, '--back2', 6), last = '';
      for (let x = -40; x < W + 40; x += 22) b += R(x, g, 20, 16, '--back', 'opacity=".6"');
      const frame = (x, w, hh) => R(x, g - hh, w, hh, '--back2', 'rx="2"') + R(x + 3, g - hh + 3, w - 6, hh - 6, '--back', 'rx="1" opacity=".55"');
      const mods = {
        compute(x) { const w = 54, hh = between(r, 130, 160); let o = frame(x, w, hh); for (let u = g - hh + 8; u < g - 8; u += 8) { o += R(x + 6, u, w - 12, 5, '--deep', 'rx="1" opacity=".55"'); if (r() < 0.6) o += led(r, x + w - 10, u + 2.5, 1.5); } return [o, w]; },
        storage(x) { const w = 60, hh = between(r, 120, 150); let o = frame(x, w, hh);
          for (let y = g - hh + 10; y < g - 20; y += 22) for (let k = 0; k < 6; k++) { o += R(x + 6 + k * 8.4, y, 6, 18, '--deep', 'rx="1" opacity=".7"'); if (r() < 0.4) o += led(r, x + 9 + k * 8.4, y + 15, 1.2); } return [o, w]; },
        tape(x) { const w = 110, hh = 140; let o = frame(x, w, hh) + R(x + 10, g - hh + 12, w - 20, hh - 40, '--band', 'rx="2" opacity=".9"');
          for (let s = 0; s < 5; s++) for (let k = 0; k < 11; k++) o += `<rect x="${n(x + 14 + k * 8)}" y="${n(g - hh + 18 + s * 19)}" width="6" height="14" rx="1" style="fill:${pick(r, FIB)}" opacity=".75"/>`;
          o += S(`M${x + 20} ${g - hh + 30}h70M${x + 60} ${g - hh + 30}v38l12 6`, '--deep', 3) + R(x + 68, g - hh + 70, 12, 10, '--deep', 'rx="2"');
          o += R(x + 14, g - 22, w - 28, 8, '--deep', 'rx="2" opacity=".6"'); return [o, w]; },
        spine(x) { const w = 58, hh = 150; let o = frame(x, w, hh);
          for (let y = g - hh + 10; y < g - 10; y += 10) for (let k = 0; k < 5; k++) o += R(x + 6 + k * 9.5, y, 7, 5, '--deep', 'rx="1"');
          for (let k = 0; k < 9; k++) { const c = pick(r, FIB), sx = x + 8 + k * 5; o += `<path d="M${n(sx)} ${g - hh + 12}C${n(sx)} 60 ${n(sx + between(r, -120, 120))} 50 ${n(sx + between(r, -200, 200))} 18" style="fill:none;stroke:${c}" stroke-width="1.6" opacity=".8"/>`; }
          return [o, w]; },
        crac(x) { const w = 80, hh = 104; let o = frame(x, w, hh);
          for (const cy of [g - hh + 30, g - hh + 72]) { o += C(x + w / 2, cy, 18, '--deep', 'opacity=".25"'); for (let a = 0; a < 6; a++) o += S(`M${n(x + w / 2)} ${n(cy)}l${n(16 * Math.cos(a * 1.047))} ${n(16 * Math.sin(a * 1.047))}`, '--deep', 3); o += C(x + w / 2, cy, 4, '--deep'); }
          o += SIG(`M${x + w / 2} ${g - hh - 4}V${g - hh - 60}`, 2, '8 30', r, 0.7); return [o, w]; },
        ups(x) { const w = 64, hh = 96; let o = frame(x, w, hh);
          for (let y = g - hh + 10; y < g - 12; y += 16) o += R(x + 8, y, w - 16, 11, '--deep', 'rx="2" opacity=".75"') + R(x + 12, y + 4, between(r, 10, w - 28), 3, '--glow', 'opacity=".9"');
          return [o + `<path d="M${x + w / 2 + 3} ${g - hh - 22}l-8 12h6l-4 10 10-13h-6l4-9z" style="fill:#F2C230"/>`, w]; },
      };
      for (let x = -20; x < W + 40;) { let k; do k = pick(r, ['compute', 'compute', 'storage', 'storage', 'spine', 'spine', 'crac', 'ups', 'tape']); while (k === last); last = k; const [o, w] = mods[k](x); b += o; x += w + between(r, 4, 16); }
      return [h, b + base(g + 14, h)]; },
    // foundation models: an AI supercomputer: GPU node trays, an NVLink switch with its copper spine, liquid-cooling manifolds, InfiniBand, a coolant unit
    superpod(r) { const h = 180, g = 168; let b = '', last = '';
      for (let i = 0; i < 6; i++) { const y = 12 + i * 3; b += S(`M-40 ${y}C360 ${y + 30} 1080 ${y - 20} ${W + 40} ${y + 8}`, '--deep', 1.4, 'opacity=".45"'); }
      const frame = (x, w, hh) => R(x, g - hh, w, hh, '--back', 'rx="2"');
      const mods = {
        node(x) { const w = 66, hh = between(r, 118, 140); let o = frame(x, w, hh);
          for (let y = g - hh + 6; y < g - 14; y += 15) { o += R(x + 4, y, w - 8, 12, '--back2', 'rx="1" opacity=".7"'); for (let k = 0; k < 8; k++) o += R(x + 7 + k * 7, y + 3, 5, 6, '--glow', 'opacity=".35"'); o += led(r, x + w - 8, y + 6, 1.4); }
          return [o, w]; },
        nvswitch(x) { const w = 66, hh = 140; let o = frame(x, w, hh);
          for (let k = 0; k < 22; k++) o += `<path d="M${n(x + 5 + k * 2.6)} ${g - hh + 6}V${g - hh + 70}" style="stroke:#C37A3E" stroke-width="1.6" opacity=".85"/>`;
          for (let y = g - hh + 78; y < g - 8; y += 9) for (let k = 0; k < 6; k++) o += R(x + 6 + k * 9.5, y, 7, 5, '--deep', 'rx="1"');
          return [o, w]; },
        manifold(x) { const hh = 146; let o = '';
          [['#3AA0E8', 0], ['#E8704A', 14]].forEach(([c, dx]) => { o += `<rect x="${x + dx}" y="${g - hh}" width="8" height="${hh}" rx="4" style="fill:${c}" opacity=".75"/>`;
            for (let y = g - hh + 14; y < g; y += 18) o += `<circle cx="${x + dx + 4}" cy="${y}" r="4.5" style="fill:${c}"/>`; });
          return [o, 30]; },
        ib(x) { const w = 62, hh = 110; let o = frame(x, w, hh);
          for (let y = g - hh + 10; y < g - 10; y += 9) for (let k = 0; k < 6; k++) o += R(x + 5 + k * 9.2, y, 7, 5, '--deep', 'rx="1" opacity=".8"');
          for (let k = 0; k < 6; k++) { const d = `M${n(x + 8 + k * 9)} ${g - hh}C${n(x + k * 9)} ${g - hh - 40} ${n(x + between(r, -160, 220))} 40 ${n(x + between(r, -240, 300))} 16`; o += S(d, '--deep', 1.4, 'opacity=".55"') + SIG(d, 2, '10 200', r); }
          return [o, w]; },
        cdu(x) { const w = 78, hh = 92; let o = frame(x, w, hh) + R(x + 10, g - hh + 10, 30, hh - 30, '--back2', 'rx="12"') + C(x + 58, g - 30, 12, '--deep') + C(x + 58, g - 30, 5, '--glow');
          o += `<path d="M${x + 40} ${g - hh + 24}h18v${hh - 66}" style="fill:none;stroke:#3AA0E8" stroke-width="4"/><path d="M${x + 40} ${g - 30}h6" style="fill:none;stroke:#E8704A" stroke-width="4"/>`;
          return [o, w]; },
      };
      for (let x = -20; x < W + 40;) { let k; do k = pick(r, Object.keys(mods)); while (k === last); last = k; const [o, w] = mods[k](x); b += o; x += w + between(r, 4, 12); }
      return [h, b + base(g, h)]; },
    // LLMs & agents: a conversation skyline: chat bubbles, a model typing, sparkles
    chat(r) { const h = 170, g = 150; let b = '';
      for (let x = -20, i = 0; x < W + 40; i++) { const w = between(r, 90, 210), hh = between(r, 34, 64), y = between(r, 40, g - hh - 14), left = i % 2 === 0;
        const tail = left ? `M${n(x + 18)} ${n(y + hh)}l-8 14 22-14z` : `M${n(x + w - 18)} ${n(y + hh)}l8 14-22-14z`;
        b += `<path d="${tail}" ${fill(left ? '--back2' : '--back')}/>` + R(x, y, w, hh, left ? '--back2' : '--back', 'rx="14"');
        if (r() < 0.3) for (let k = 0; k < 3; k++) b += `<circle cx="${n(x + 22 + k * 12)}" cy="${n(y + hh / 2)}" r="3.6" class="led" style="fill:var(--deep);--d:${n(k * 0.4)}s"/>`;
        else for (let k = 0; k < Math.floor(hh / 16); k++) b += R(x + 14, y + 11 + k * 14, (w - 28) * between(r, 0.5, 1), 5, '--deep', 'rx="2.5" opacity=".55"');
        if (r() < 0.35) { const sx = x + w - 6, sy = y - 4; b += `<path d="M${n(sx)} ${n(sy - 9)}l2.6 6.4 6.4 2.6-6.4 2.6-2.6 6.4-2.6-6.4-6.4-2.6 6.4-2.6z" ${fill('--glow')}/>`; }
        x += w + between(r, 16, 40); }
      return [h, b + base(g, h)]; },
    // quantum AI: superposed waves and a probability-density packet
    wave(r) { const h = 150; let b = '';
      for (let k = 0; k < 5; k++) { const A = between(r, 8, 22), L = between(r, 120, 260), ph = between(r, 0, 6), y0 = 70 + k * 10; let d = '';
        for (let x = -40; x <= W + 40; x += 8) d += (d ? 'L' : 'M') + n(x) + ' ' + n(y0 + A * Math.sin(x / L * 6.283 + ph));
        b += S(d, k % 2 ? '--back2' : '--deep', 1.6, `opacity="${n(0.35 + k * 0.1)}"`); }
      [[300, 70], [820, 110], [1220, 80]].forEach(([cx, sg]) => { let d = `M${cx - sg * 3} 140`;
        for (let x = cx - sg * 3; x <= cx + sg * 3; x += 4) { const g = Math.exp(-((x - cx) ** 2) / (2 * sg * sg)); d += `L${n(x)} ${n(140 - 70 * g * Math.cos((x - cx) / 9) ** 2)}`; }
        b += `<path d="${d}Z" ${fill('--back2')} opacity=".8"/>`; });
      return [h, b + base(140, h)]; },
    // telemetry & proof: a row of flame graphs (the picture perf and kptk produce), widest frames labelled
    flame(r) { const h = 170, g = 152, FN = ['ncclKernel', 'ib_post_send', 'memcpy', 'schedule', 'napi_poll', 'mlx5_poll_cq', 'cudaMemcpy', 'do_page_fault', 'tcp_sendmsg', 'futex_wait', 'all_reduce', 'kv_copy'];
      let b = ''; const fh = 13;
      const tower = (x, w, depth, y) => { if (depth > 8 || w < 10) return; const tone = depth % 3 === 0 ? '--deep' : depth % 3 === 1 ? '--back2' : '--glow';
        b += R(x, y - fh, w, fh - 1.5, tone, `rx="1.5" opacity="${depth % 3 === 2 ? 0.55 : 0.9}"`);
        if (w > 74) b += T(x + 4, y - 3.5, pick(r, FN), 8.5, depth % 3 === 0 ? '--band' : '--deep', 'opacity=".85"');
        let cx = x; while (cx < x + w - 6) { const cw = Math.min(x + w - cx, w * between(r, 0.25, 0.75)); if (r() < 0.78) tower(cx, cw - 1, depth + 1, y - fh); cx += cw; } };
      for (let x = -20; x < W + 40;) { const w = between(r, 170, 300); tower(x, w, 0, g); x += w + between(r, 14, 30); }
      return [h, b + base(g, h)]; },
    // reading path: a bookshelf of the curriculum, spines in band tones, a few titles, papers stacked between
    shelf(r) { const h = 170, g = 150, TI = ['OSTEP', 'DDIA', 'CUDA', 'TCP/IP', 'NCCL', 'RDMA', 'PMPP', 'K8s', 'SRE', 'LLM', 'ZeRO', 'MPI'];
      let b = R(-60, g, W + 120, 6, '--deep'); let ti = Math.floor(r() * TI.length);
      for (let x = -10; x < W + 40;) { const k = r();
        if (k < 0.08) { for (let p = 0; p < 7; p++) b += R(x + between(r, -2, 2), g - 4 - p * 4, 46, 3.4, p % 2 ? '--back' : '--back2', 'rx="1"'); x += 58; continue; }
        const w = between(r, 14, 30), hh = between(r, 64, 112), tone = pick(r, ['--deep', '--back2', '--back2', '--back']), lean = r() < 0.06;
        const body = R(x, g - hh, w, hh, tone, 'rx="2"') + R(x, g - hh + 8, w, 3, '--glow', 'opacity=".5"') + R(x, g - 14, w, 3, '--glow', 'opacity=".35"');
        const label = w > 21 && r() < 0.45 ? `<text transform="translate(${n(x + w / 2 + 3.5)} ${n(g - 20)}) rotate(-90)" style="font:600 9px var(--font-mono);fill:var(${tone === '--deep' ? '--band' : '--deep'})" opacity=".85">${TI[ti++ % TI.length]}</text>` : '';
        b += lean ? `<g transform="rotate(12 ${n(x + w)} ${g})">${body}</g>` : body + label; x += w + (lean ? 18 : between(r, 1, 4)); }
      return [h, b + base(g + 6, h)]; },
  };

  /* ── interludes (drawn across the whole band) ── */
  const T = (x, y, txt, size, v, extra = '') => `<text x="${n(x)}" y="${n(y)}" style="font:600 ${size}px var(--font-mono);fill:var(${v})" ${extra}>${txt}</text>`;
  const OVER = {
    // hero: a faint constellation of neurons, each wired to its nearest neighbours, signals drifting through
    constellation(r) { const h = 760; let b = '', p = [];
      for (let i = 0; i < 70; i++) { const side = i % 3; p.push([side === 0 ? between(r, 10, 320) : side === 1 ? between(r, 1120, 1430) : between(r, 10, 1430), between(r, 20, h - 20)]); }
      p.forEach(([x, y], i) => { p.map((q, j) => [Math.hypot(q[0] - x, q[1] - y), j]).sort((a, c) => a[0] - c[0]).slice(1, 3).forEach(([dd, j]) => { if (j < i || dd > 220) return;
        const d = `M${n(x)} ${n(y)}L${n(p[j][0])} ${n(p[j][1])}`; b += S(d, '--back2', 1, 'opacity=".55"'); if (r() < 0.2) b += SIG(d, 2, '6 200', r, 0.7); }); });
      p.forEach(([x, y]) => b += C(x, y, between(r, 2.5, 5), '--deep', 'opacity=".5"'));
      return [h, b, 'top:0']; },
    // ANN: a multilayer perceptron (signals forward, gradients back), and one neuron zoomed in: y = f(Σ wᵢxᵢ + b)
    ann(r) { const h = 340; let b = '', L = [[200, 4], [370, 6], [540, 6], [710, 3]], cols = [];
      L.forEach(([x, k]) => { const ys = []; for (let i = 0; i < k; i++) ys.push(170 - (k - 1) * 22 + i * 44); cols.push([x, ys]); });
      cols.forEach(([x, ys], i) => { const nx = cols[i + 1]; if (!nx) return; ys.forEach(y => nx[1].forEach(y2 => { const fwd = `M${x} ${n(y)}L${nx[0]} ${n(y2)}`;
        b += S(fwd, r() < 0.5 ? '--back2' : '--deep', n(between(r, 0.6, 2.6)), `opacity="${n(between(r, 0.25, 0.7))}"`);
        if (r() < 0.12) b += SIG(fwd, 2.4, '8 200', r);
        if (r() < 0.07) b += `<path d="M${nx[0]} ${n(y2)}L${x} ${n(y)}" class="sig" style="fill:none;stroke:#F2C230;--d:${n(between(r, 0, 4))}s" stroke-width="2" stroke-linecap="round" stroke-dasharray="5 210" opacity=".9"/>`; })); });
      cols.forEach(([x, ys], i) => ys.forEach(y => b += C(x, y, 11, i === 0 || i === 3 ? '--deep' : '--back2') + C(x, y, 4, '--band')));
      [['input', 200], ['hidden', 370], ['hidden', 540], ['output', 710]].forEach(([t, x]) => b += T(x - t.length * 3.4, 318, t, 11, '--deep', 'opacity=".75"'));
      b += T(260, 30, 'forward →', 11, '--deep', 'opacity=".7"') + T(560, 30, '← backprop', 11, '--deep', 'opacity=".7"');
      b += S('M800 170H880', '--back2', 1.4, 'stroke-dasharray="3 5"') + `<circle cx="760" cy="170" r="70" style="fill:none;stroke:var(--back2)" stroke-width="1.2" stroke-dasharray="3 5"/>`;
      const nx = 1120, ny = 170; [[960, 90, 'x₁', 'w₁'], [960, 170, 'x₂', 'w₂'], [960, 250, 'x₃', 'w₃']].forEach(([x, y, xl, wl]) => {
        const d = `M${x + 14} ${y}L${nx - 50} ${ny + (y - ny) * 0.3}`; b += C(x, y, 14, '--back2') + T(x - 8, y + 4, xl, 12, '--deep') + S(d, '--deep', 2) + SIG(d, 3, '8 120', r) + T((x + nx) / 2 - 20, (y + ny) / 2 - 6, wl, 11, '--deep', 'opacity=".8"'); });
      b += C(nx, ny, 50, '--deep') + C(nx, ny, 50, '--glow', 'opacity=".12"') + T(nx - 14, ny + 12, 'Σ', 34, '--band');
      b += S(`M${nx + 50} ${ny}H1230`, '--deep', 2.4) + R(1230, ny - 36, 86, 72, '--band', 'rx="8"') + `<rect x="1230" y="${ny - 36}" width="86" height="72" rx="8" style="fill:none;stroke:var(--deep)" stroke-width="2"/>`;
      b += S(`M1240 ${ny + 20}H1273L1306 ${ny - 24}`, '--deep', 3) + T(1262, ny + 32, 'f', 11, '--deep');
      b += S(`M1316 ${ny}H1390M1382 ${ny - 7}l8 7-8 7`, '--deep', 2.4) + T(1396, ny + 5, 'y', 14, '--deep');
      b += T(1010, 312, 'y = f(Σ wᵢxᵢ + b)', 16, '--deep');
      return [h, b, 'top:76px']; },
    // RNN / LSTM: the folded cell with its loop = the same cell unrolled through time, a cell-state conveyor along the top, gates inside
    rnn(r) { const h = 340; let b = '';
      b += R(80, 130, 100, 70, '--deep', 'rx="10"') + T(112, 172, 'RNN', 14, '--band') + S('M180 150h22a18 18 0 0 0 0-36H100a18 18 0 0 0-18 18v6', '--deep', 2.4) + S('M76 132l6 8 6-8', '--deep', 2.4);
      b += S('M130 250V200M124 208l6-8 6 8', '--deep', 2.2) + S('M130 130V86M124 94l6-8 6 8', '--deep', 2.2) + T(122, 270, 'xₜ', 13, '--deep') + T(122, 78, 'hₜ', 13, '--deep');
      b += T(222, 176, '=', 30, '--deep', 'opacity=".8"');
      const words = ['GPUs', 'talk', 'over', 'RDMA', 'at', 'scale'], x0 = 290, step = 186, cw = 140;
      const cs = `M${x0 - 20} 136H${x0 + step * words.length - 30}`; b += S(cs, '--back2', 3) + SIG(cs, 3.4, '20 160', r) + T(x0 - 18, 124, 'cell state c', 10, '--deep', 'opacity=".7"');
      words.forEach((w, i) => { const x = x0 + i * step;
        b += R(x, 112, cw, 100, '--band', 'rx="10" opacity=".9"') + `<rect x="${x}" y="112" width="${cw}" height="100" rx="10" style="fill:none;stroke:var(--deep)" stroke-width="2.2"/>`;
        [['σ', 0], ['σ', 1], ['tanh', 2], ['σ', 3]].forEach(([g, k]) => { const gx = x + 10 + k * 32; b += R(gx, 176, 26, 22, '--deep', 'rx="4"') + T(gx + (g === 'σ' ? 9 : 2), 191, g, g === 'σ' ? 12 : 9, '--band'); });
        b += C(x + 40, 136, 9, '--band') + `<circle cx="${x + 40}" cy="136" r="9" style="fill:none;stroke:var(--deep)" stroke-width="2"/>` + T(x + 35, 141, '×', 13, '--deep');
        b += C(x + 92, 136, 9, '--band') + `<circle cx="${x + 92}" cy="136" r="9" style="fill:none;stroke:var(--deep)" stroke-width="2"/>` + T(x + 87, 141, '+', 13, '--deep');
        b += S(`M${x + 23} 176V145M${x + 55} 176V160H${x + 92}V145M${x + 87} 176V160`, '--deep', 1.4, 'opacity=".7"');
        if (i < words.length - 1) { const d = `M${x + cw} 196H${x + step}`; b += S(d, '--deep', 2.2) + SIG(d, 3, '8 60', r) + S(`M${x + step - 8} 190l8 6-8 6`, '--deep', 2.2); }
        b += S(`M${x + cw / 2} 270V214M${x + cw / 2 - 6} 222l6-8 6 8`, '--deep', 2) + R(x + cw / 2 - 34, 270, 68, 26, '--back2', 'rx="13"') + T(x + cw / 2 - w.length * 3.6, 288, w, 12, '--deep');
        b += S(`M${x + cw - 20} 112V72M${x + cw - 26} 80l6-8 6 8`, '--deep', 2) + C(x + cw - 20, 60, 12, '--back2') + T(x + cw - 29, 64, 'h' + '₁₂₃₄₅₆'[i], 11, '--deep'); });
      return [h, b, 'top:80px']; },
    // 2012: the classic convolutional net picture: an image, shrinking stacks of feature maps, dense layers, a class
    deep(r) { const h = 300; let b = '';
      const box = (x, y, w, hh, dz, v, op) => `<path d="M${n(x)} ${n(y)}h${n(w)}l${n(dz)} ${n(-dz)}h${n(-w)}z" ${fill(v)} opacity="${op}"/>` +
        `<path d="M${n(x + w)} ${n(y)}l${n(dz)} ${n(-dz)}v${n(hh)}l${n(-dz)} ${n(dz)}z" ${fill(v)} opacity="${op * 0.8}"/>` + `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(hh)}" opacity="${op}" style="fill:var(${v});stroke:var(--band)" stroke-width="1"/>`;
      for (let gx = 0; gx < 8; gx++) for (let gy = 0; gy < 8; gy++) b += R(130 + gx * 14, 90 + gy * 14, 13, 13, '--back2', `opacity="${n(between(r, 0.3, 1))}"`);
      const stacks = [[340, 70, 30, 150, 46], [520, 100, 40, 100, 36], [700, 124, 50, 64, 26], [880, 136, 56, 44, 20], [1030, 140, 60, 36, 16]];
      stacks.forEach(([x, y, w, hh, dz], i) => { for (let k = 3; k >= 0; k--) b += box(x + k * 7, y + k * 3, w, hh, dz, i % 2 ? '--back2' : '--deep', 0.35 + k * 0.12); });
      const dense = [[1180, 8], [1270, 8], [1360, 4]]; let prev = null;
      dense.forEach(([x, k]) => { const ys = []; for (let i = 0; i < k; i++) ys.push(150 - (k - 1) * 11 + i * 22);
        if (prev) prev[1].forEach(y1 => ys.forEach(y2 => b += S(`M${prev[0]} ${n(y1)}L${x} ${n(y2)}`, '--back2', 0.8, 'opacity=".6"')));
        ys.forEach(y => b += C(x, y, 6, '--deep')); prev = [x, ys]; });
      b += SIG('M250 150H330M480 150H515M640 150H700M800 150H880M985 150H1030M1120 150H1170', 2.2, '14 60', r);
      return [h, b, 'top:96px']; },
    // quantum: a dilution refrigerator (the "chandelier") with its qubit chip, Bloch spheres either side
    quantum(r) { const h = 560, cx = 720; let b = C(cx, 300, 120, '--glow', 'opacity=".1"');
      const gold = 'style="fill:#C9A14A"', plates = [[40, 300], [100, 240], [160, 180], [220, 128], [276, 80]];
      for (let k = 0; k < plates.length - 1; k++) { const [y, w] = plates[k], [y2, w2] = plates[k + 1];
        for (const s of [-1, 1]) b += `<path d="M${n(cx + s * (w2 / 2 - 8))} ${y + 8}V${y2}" style="stroke:#B08A3A" stroke-width="5"/>`;
        for (let c = -2; c <= 2; c++) { const x = cx + c * w2 / 6; let d = `M${n(x)} ${y + 8}`; for (let yy = y + 14; yy < y2; yy += 10) d += `Q${n(x + 6)} ${yy - 5} ${n(x)} ${yy}`; b += S(d, '--deep', 1.2, 'opacity=".7"'); } }
      plates.forEach(([y, w]) => b += `<rect x="${cx - w / 2}" y="${y}" width="${w}" height="9" rx="2" ${gold}/>` + `<rect x="${cx - w / 2}" y="${y + 9}" width="${w}" height="3" style="fill:#8C6A28"/>`);
      b += `<rect x="${cx - 26}" y="300" width="52" height="30" rx="3" ${gold}/>` + R(cx - 16, 306, 32, 18, '--deep', 'rx="2"');
      for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) b += `<circle cx="${cx - 9 + i * 9}" cy="${311 + j * 8}" r="2.2" class="led" style="fill:var(--glow);--d:${n(between(r, 0, 3))}s"/>`;
      b += S(`M${cx - 70} 30h140`, '--deep', 4);
      const bloch = (x, y, R0, a) => { const vx = x + R0 * 0.8 * Math.cos(a), vy = y - R0 * 0.8 * Math.sin(a);
        return C(x, y, R0, '--band', 'opacity=".6"') + S(`M${x - R0} ${y}a${R0} ${R0} 0 1 0 ${2 * R0} 0a${R0} ${R0} 0 1 0 ${-2 * R0} 0`, '--deep', 1.8) +
          `<ellipse cx="${x}" cy="${y}" rx="${R0}" ry="${n(R0 * 0.3)}" style="fill:none;stroke:var(--back2)" stroke-width="1.4" stroke-dasharray="4 4"/>` + S(`M${x} ${y - R0 - 8}v${2 * R0 + 16}`, '--back2', 1.2) +
          S(`M${x} ${y}L${n(vx)} ${n(vy)}`, '--glow', 3) + C(vx, vy, 5, '--glow') + T(x - 9, y - R0 - 14, '|0⟩', 12, '--deep') + T(x - 9, y + R0 + 24, '|1⟩', 12, '--deep'); };
      b += bloch(330, 170, 80, 0.9) + bloch(1110, 190, 70, 2.3);
      for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { const x = 60 + i * 34, y = 300 + j * 30;
        if (i < 4) b += S(`M${x} ${y}h34`, '--back2', 1.4); if (j < 2) b += S(`M${x} ${y}v30`, '--back2', 1.4); b += S(`M${x - 7} ${y}h14M${x} ${y - 7}v14`, '--deep', 3.4); }
      for (let i = 0; i < 4; i++) { let d = ''; for (let x = 1230; x <= 1420; x += 4) d += (d ? 'L' : 'M') + x + ' ' + n(320 + i * 14 + 10 * Math.sin((x + i * 30) / 14) * Math.exp(-(((x - 1325) / 70) ** 2))); b += S(d, i % 2 ? '--back2' : '--deep', 1.6); }
      // quantum AI: a variational circuit (the "quantum neural network"): encode, rotate by trainable θ, entangle, measure, feed back to a classical optimiser
      { const y0 = 430, dy = 26, xs = 200, xe = 1240; b += T(560, y0 - 22, 'variational quantum circuit · trainable θ · classical optimiser in the loop', 11, '--deep', 'opacity=".8"');
        for (let q = 0; q < 4; q++) { const y = y0 + q * dy; b += S(`M${xs} ${y}H${xe}`, '--back2', 1.6) + T(xs - 32, y + 4, '|0⟩', 11, '--deep'); }
        const gate = (x, y, t) => R(x - 15, y - 10, 30, 20, '--deep', 'rx="3"') + T(x - t.length * 3.3, y + 4, t, 10, '--band');
        for (let q = 0; q < 4; q++) b += gate(250, y0 + q * dy, 'H') + gate(340, y0 + q * dy, 'Rʏ') + gate(720, y0 + q * dy, 'Rᴢ') + gate(1060, y0 + q * dy, 'Rʏ');
        [[440, 0, 1], [500, 1, 2], [560, 2, 3], [820, 0, 2], [880, 1, 3], [960, 3, 0]].forEach(([x, c, t]) => { const yc = y0 + c * dy, yt = y0 + t * dy;
          b += S(`M${x} ${yc}V${yt}`, '--deep', 2) + C(x, yc, 4.5, '--deep') + `<circle cx="${x}" cy="${yt}" r="8" style="fill:var(--band);stroke:var(--deep)" stroke-width="2"/>` + S(`M${x - 8} ${yt}h16M${x} ${yt - 8}v16`, '--deep', 1.6); });
        for (let q = 0; q < 4; q++) { const y = y0 + q * dy; b += R(1150, y - 10, 34, 20, '--deep', 'rx="3"') + S(`M1157 ${y + 6}a10 10 0 0 1 20 0M1167 ${y + 6}l7-10`, '--band', 1.6); }
        const fb = `M${xe} ${y0 + 1.5 * dy}H1300V${y0 + 3 * dy + 30}H340V${y0 + 3 * dy + 10}`; b += S(fb, '--deep', 1.4, 'stroke-dasharray="4 5" opacity=".7"') + SIG(fb, 2.4, '10 300', r) + T(700, y0 + 3 * dy + 26, '∂⟨H⟩/∂θ → update θ', 11, '--deep', 'opacity=".8"'); }
      return [h, b, 'top:60px']; },
  };

  /* ── side panels: small diagrams in the page margins that echo the section beside them (≥1430px only) ── */
  const P = (w, h, body) => `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true" focusable="false">${body}</svg>`;
  const cap = (y, t) => T(0, y, t, 9, '--deep', 'opacity=".75" letter-spacing=".08em"');
  const SIDE = {
    // a loss curve that spikes at a fault, stalls, and resumes after restore
    loss(r) { let d = 'M6 20', y = 20; const pts = [];
      for (let x = 6; x <= 134; x += 4) { y = x < 62 ? 20 + 70 * (1 - Math.exp(-(x - 6) / 30)) : x < 70 ? 30 : x < 92 ? 30 + 54 : 84 + 20 * (1 - Math.exp(-(x - 92) / 20)); pts.push([x, 120 - y]); }
      d = pts.map((p, i) => (i ? 'L' : 'M') + n(p[0]) + ' ' + n(p[1] + between(r, -2, 2))).join('');
      return P(140, 160, S('M4 6V122H138', '--back2', 1.4) + S(d, '--deep', 2.2) + S('M66 10V122', '--fault-deco', 1.4, 'stroke-dasharray="3 3"') + C(66, 34, 4, '--fault-deco') +
        R(70, 6, 22, 116, '--back2', 'opacity=".35"') + T(70, 16, 'stall', 8, '--deep') + T(94, 52, 'restore', 8, '--deep') + cap(140, 'LOSS · FAULT → RESTORE') + cap(154, 'every grey second is lost goodput')); },
    // a ring of GPUs with one link down
    ringfail() { let b = ''; const N = 8, cx = 70, cy = 66, R0 = 50, p = [...Array(N)].map((_, i) => [cx + R0 * Math.cos(i * 2 * Math.PI / N - Math.PI / 2), cy + R0 * Math.sin(i * 2 * Math.PI / N - Math.PI / 2)]);
      p.forEach((a, i) => { const q = p[(i + 1) % N], d = `M${n(a[0])} ${n(a[1])}L${n(q[0])} ${n(q[1])}`; b += i === 2 ? S(d, '--fault-deco', 2, 'stroke-dasharray="3 4"') : S(d, '--back2', 2) + `<path d="${d}" class="sig" style="fill:none;stroke:var(--glow);--d:${i * 0.4}s" stroke-width="3" stroke-dasharray="6 80"/>`; });
      p.forEach(([x, y], i) => b += R(x - 11, y - 8, 22, 16, '--deep', 'rx="3"') + T(x - 3, y + 3.5, String(i), 9, '--band'));
      const m = [(p[2][0] + p[3][0]) / 2, (p[2][1] + p[3][1]) / 2]; b += S(`M${n(m[0] - 5)} ${n(m[1] - 5)}l10 10m0-10l-10 10`, '--fault-deco', 2.4);
      return P(140, 160, b + cap(140, 'RING ALL-REDUCE') + cap(154, 'one link down, eight ranks wait')); },
    // counter sparklines whose spikes line up with a slow step: attribution
    counters(r) { let b = ''; const rows = ['step_ms', 'rx_pause', 'ecn_marked', 'retrans'];
      rows.forEach((nm, k) => { const y0 = 14 + k * 30; let d = ''; for (let x = 0; x <= 140; x += 5) { const spike = Math.abs(x - 85) < 8 && k < 3 ? 14 * (1 - Math.abs(x - 85) / 8) : 0; d += (d ? 'L' : 'M') + x + ' ' + n(y0 + 14 - spike - between(r, 0, 3)); }
        b += T(0, y0 - 1, nm, 8, '--deep', 'opacity=".75"') + S(d, k === 0 ? '--deep' : '--back2', 1.8); });
      b += R(76, 4, 18, 120, '--glow', 'opacity=".18"') + S('M85 4V124', '--deep', 1, 'stroke-dasharray="2 3"');
      return P(140, 160, b + cap(140, 'COUNTERS → STEP TIME') + cap(154, 'which counter explains the ms')); },
    // a terminal running the toolkits
    term() { const L = ['$ nicprof demo', '  align counters → steps', '  fit excess step time', '  trace PFC to origin', '$ kptk explain', '  run-queue delay', '  NUMA locality', '  THP stalls', '$ pickle-scan ckpt.pt', '  GLOBAL os system ✗'];
      let b = R(0, 0, 140, 150, '--band', 'rx="6" opacity=".9"') + `<rect x=".5" y=".5" width="139" height="149" rx="6" style="fill:none;stroke:var(--back2)"/>` + [8, 16, 24].map(x => C(x, 8, 2.4, '--back2')).join('');
      L.forEach((t, i) => b += T(8, 28 + i * 12.4, t, 8, t.includes('✗') ? '--fault-deco' : t[0] === '$' ? '--deep' : '--back2-txt'));
      return P(140, 152, b); },
    // the five layers, stacked isometric
    layers() { let b = ''; const N = ['L5 serving', 'L4 collectives', 'L3 fabric', 'L2 host', 'L1 hardware'];
      N.forEach((t, i) => { const y = 16 + i * 24; b += `<path d="M10 ${y + 10}L70 ${y}L130 ${y + 10}L70 ${y + 20}Z" style="fill:var(${i % 2 ? '--back2' : '--deep'})" opacity="${0.55 + i * 0.1}"/>` + T(34, y + 14, t, 8, i % 2 ? '--deep' : '--band'); });
      return P(140, 160, b + cap(148, 'SILICON → SERVING')); },
    // a GPU package from above: die, four HBM stacks, NVLink lanes
    hbm(r) { let b = R(8, 20, 124, 100, '--back', 'rx="6"') + R(42, 44, 56, 52, '--deep', 'rx="3"') + R(48, 50, 44, 40, '--glow', 'opacity=".25"');
      [[16, 30], [16, 74], [104, 30], [104, 74]].forEach(([x, y]) => { b += R(x, y, 20, 36, '--back2', 'rx="2"'); for (let k = 1; k < 6; k++) b += S(`M${x} ${y + k * 6}h20`, '--deep', 0.8, 'opacity=".6"'); });
      for (let k = 0; k < 6; k++) { const d = `M${50 + k * 8} 20V4`; b += S(d, '--deep', 1.6) + `<path d="${d}" class="sig" style="fill:none;stroke:var(--glow);--d:${k * 0.5}s" stroke-width="2.4" stroke-dasharray="4 40"/>`; }
      return P(140, 160, b + T(52, 74, 'GPU', 10, '--band') + T(12, 136, 'HBM', 8, '--deep') + cap(150, 'DIE · HBM · NVLINK')); },
    // a radar sweep with blips: threats being watched
    radar(r) { let b = ''; for (const rr of [20, 40, 60]) b += `<circle cx="70" cy="70" r="${rr}" style="fill:none;stroke:var(--back2)" stroke-width="1.2"/>`;
      b += S('M10 70H130M70 10V130', '--back2', 1); b += `<g class="sweep"><path d="M70 70L70 10A60 60 0 0 1 112 27Z" style="fill:var(--glow)" opacity=".28"/><path d="M70 70L70 10" style="stroke:var(--glow)" stroke-width="2"/></g>`;
      for (let k = 0; k < 6; k++) { const a = between(r, 0, 6.28), d = between(r, 14, 56); b += `<circle class="led" cx="${n(70 + d * Math.cos(a))}" cy="${n(70 + d * Math.sin(a))}" r="3" style="fill:var(${k < 2 ? '--fault-deco' : '--glow'});--d:${n(between(r, 0, 3))}s"/>`; }
      return P(140, 160, b + cap(146, 'THREAT RADAR') + cap(158, 'watch every layer')); },
    // a policy log: what zero trust says yes and no to
    denylog() { const L = [['DENY', 'unattested peer → comm'], ['ALLOW', 'spiffe://train/rank-3'], ['DENY', 'pickle GLOBAL os.system'], ['ALLOW', 'safetensors load'], ['DENY', 'agent → prod creds'], ['DENY', 'cross-tenant prefix hit'], ['ALLOW', 'signed image · SLSA'], ['DENY', 'rkey outside window']];
      let b = ''; L.forEach(([v, t], i) => { const y = 12 + i * 16; b += R(0, y - 9, 34, 12, v === 'DENY' ? '--fault-deco' : '--deep', 'rx="2" opacity=".85"') + T(3, y, v, 7.5, '--band') + T(38, y, t, 7.5, '--deep', 'opacity=".85"'); });
      return P(150, 160, b + cap(146, 'POLICY LOG · DEFAULT DENY')); },
    // the packet path, with the bypasses that skip layers
    pktpath() { const L = ['app', 'socket', 'TCP/IP', 'driver', 'NIC']; let b = '';
      L.forEach((t, i) => { const y = 6 + i * 26; b += R(10, y, 70, 18, i === 4 ? '--deep' : '--back2', 'rx="3"') + T(16, y + 12.5, t, 9, i === 4 ? '--band' : '--deep'); if (i < 4) b += S(`M45 ${y + 18}v8`, '--deep', 1.4); });
      [[92, 84, 110], [104, 6, 110], [118, 6, 110]].forEach(([x, y1, y2]) => b += S(`M80 ${y1 + 9}H${x}V${y2 + 6}H80`, '--deep', 1.4, 'opacity=".8"'));
      b += T(86, 40, 'DPDK', 7.5, '--deep') + T(108, 62, 'RDMA', 7.5, '--deep') + T(96, 104, 'XDP', 7.5, '--deep');
      return P(140, 160, b + cap(150, 'THE PACKET PATH')); },
    // leaf-spine in miniature, rails coloured
    fattree(r) { let b = ''; const sp = [30, 70, 110], lf = [14, 50, 86, 122], RAIL = ['#39C5E0', '#F2C230', '#3CCB7F', '#7FA3FF'];
      lf.forEach(x => sp.forEach(s => b += S(`M${x} 60L${s} 22`, '--back2', 1)));
      sp.forEach(s => b += R(s - 14, 14, 28, 9, '--deep', 'rx="2"')); lf.forEach((x, i) => { b += R(x - 12, 58, 24, 9, '--deep', 'rx="2"');
        for (let k = 0; k < 2; k++) b += R(x - 11, 96 + k * 18, 22, 14, '--back2', 'rx="2"'); b += `<path d="M${x} 67V96" style="stroke:${RAIL[i]}" stroke-width="2"/>`; });
      return P(140, 160, b + cap(146, 'RAILS · SPINES · LEAVES') + cap(158, 'where NCCL traffic goes')); },
    // a node with pods, some holding GPUs
    pods(r) { let b = ''; for (let nd = 0; nd < 2; nd++) { const y = 6 + nd * 66; b += `<rect x="2" y="${y}" width="136" height="58" rx="6" style="fill:none;stroke:var(--back2)" stroke-width="1.4"/>` + T(8, y + 12, 'node-' + nd, 8, '--deep');
        for (let k = 0; k < 8; k++) { const x = 8 + (k % 4) * 32, yy = y + 18 + Math.floor(k / 4) * 19, gpu = r() < 0.5; b += R(x, yy, 28, 15, gpu ? '--deep' : '--back2', 'rx="3"') + (gpu ? T(x + 5, yy + 11, 'gpu', 8, '--band') : ''); } }
      return P(140, 160, b + cap(150, 'PODS · GANG-SCHEDULED')); },
    // a job spec
    yaml() { const L = ['kind: RayJob', 'spec:', '  workers: 64', '  resources:', '    nvidia.com/gpu: 8', '    rdma/rail: 1', '  topology:', '    rail-aligned: true', '  restart: from-ckpt'];
      let b = ''; L.forEach((t, i) => { const [k, v] = t.split(':'); b += T(4 + (t.length - t.trimStart().length) * 4, 14 + i * 14, k.trim() + ':', 8.5, '--deep') + (v ? T(4 + (t.length - t.trimStart().length) * 4 + (k.trim().length + 2) * 5.2, 14 + i * 14, v.trim(), 8.5, '--back2-txt') : ''); });
      return P(140, 160, b + cap(150, 'JOB SPEC')); },
    // a paper page, two columns and a figure
    paper(r) { let b = R(6, 4, 128, 140, '--band', 'rx="3"') + `<rect x="6.5" y="4.5" width="127" height="139" rx="3" style="fill:none;stroke:var(--back2)"/>` + R(18, 14, 104, 6, '--deep', 'rx="2"') + R(36, 24, 68, 3, '--back2');
      for (let c = 0; c < 2; c++) for (let k = 0; k < 13; k++) if (!(c === 1 && k > 2 && k < 8)) b += R(14 + c * 58, 36 + k * 7.6, between(r, 34, 50), 2.6, '--back2', 'opacity=".8"');
      b += `<rect x="72" y="58" width="50" height="36" style="fill:none;stroke:var(--deep)" stroke-width="1.2"/>` + S('M76 88l10-12 8 6 12-16 12 8', '--deep', 1.4);
      return P(140, 160, b + cap(156, 'MUST-READ PAPERS')); },
    // the seven-stage path as a vertical line
    path() { const N = ['systems', 'networking', 'distributed', 'GPUs', 'ML & LLMs', 'cloud & k8s', 'AI infra']; let b = S('M14 10V136', '--back2', 2);
      N.forEach((t, i) => { const y = 10 + i * 21; b += C(14, y, 7, i === 6 ? '--deep' : '--band') + `<circle cx="14" cy="${y}" r="7" style="fill:none;stroke:var(--deep)" stroke-width="1.6"/>` + T(10.5 - (i > 8 ? 2 : 0), y + 3, String(i + 1), 8, i === 6 ? '--band' : '--deep') + T(28, y + 3.5, t, 9, '--deep'); });
      return P(140, 160, b + cap(156, 'BOTTOM OF THE STACK FIRST')); },
    // a causal attention map
    attnmap(r) { let b = ''; for (let i = 0; i < 9; i++) for (let j = 0; j <= i; j++) b += R(8 + j * 14, 6 + i * 14, 12, 12, '--deep', `rx="1.5" opacity="${n(j === i ? 0.9 : between(r, 0.08, 0.6))}"`);
      return P(140, 160, b + cap(146, 'CAUSAL ATTENTION') + cap(158, 'q · kᵀ / √d, masked')); },
    // a model card outline
    card() { let b = R(4, 4, 132, 128, '--band', 'rx="6"') + `<rect x="4.5" y="4.5" width="131" height="127" rx="6" style="fill:none;stroke:var(--back2)"/>` + T(12, 22, 'model card', 10, '--deep');
      [['LoRA', 12], ['Qwen3', 46], ['RCA', 88]].forEach(([t, x]) => b += `<rect x="${x}" y="32" width="${t.length * 6 + 10}" height="13" rx="6.5" style="fill:none;stroke:var(--deep)"/>` + T(x + 5, 42, t, 8, '--deep'));
      ['intended use', 'training data', 'evaluation', 'limitations'].forEach((t, i) => b += T(12, 64 + i * 17, '## ' + t, 8, '--deep', 'opacity=".8"') + R(12, 68 + i * 17, 100 - i * 12, 2.4, '--back2'));
      return P(140, 160, b + cap(150, 'MODELS · DATASETS · SPACES')); },
  };

  /* ── bands: the concept each section stands for, its skyline, interlude, side panels and margin icons / logos ── */
  // icons: names in assets/tech/; 'logo:<id>' = a Simple Icons mark from assets/icons/tech-logos.svg, in its brand colour.
  // Everything floats in the page margins only (never over text), and only things the section itself talks about.
  // code + label feed the stack dial (bottom left).
  const ERA = {
    origin:      { code: null, label: 'AI/ML infrastructure', icon: 'neural-net', over: 'constellation',
      icons: ['neural-net', 'logo:nvidia', 'allreduce', 'logo:pytorch', 'shield', 'logo:huggingface', 'logo:anthropic', 'logo:claude', 'logo:meta', 'logo:googlegemini', 'logo:deepmind', 'logo:mistralai', 'logo:deepseek', 'logo:qwen', 'logo:vllm', 'logo:ray', 'logo:kubernetes', 'logo:ollama', 'gpu', 'ai-chip', 'server-rack', 'tensor', 'attention', 'kv-cache'] },
    train:       { code: 'DDP', label: 'Distributed training', icon: 'allreduce', edge: 'ring', side: ['loss', 'ringfail'],
      icons: ['gradient', 'logo:pytorch', 'gpu', 'logo:nvidia', 'kv-cache', 'logo:vllm', 'lock-chip', 'logo:ray', 'logo:lightning', 'logo:tensorflow', 'logo:keras', 'logo:huggingface', 'logo:weightsandbiases', 'logo:mlflow', 'logo:python', 'logo:numpy', 'logo:jupyter', 'logo:kubernetes', 'logo:dvc', 'allreduce', 'tensor', 'fiber', 'ssd', 'server-rack', 'neural-net'] },
    ann:         { code: 'ANN', label: 'Artificial neural networks', icon: 'ann', edge: 'activations', over: 'ann', icons: [] },
    probe:       { code: 'PERF', label: 'Telemetry & proof', icon: 'oscilloscope', edge: 'flame', side: ['counters', 'term'],
      icons: ['oscilloscope', 'logo:linux', 'terminal', 'logo:prometheus', 'nic', 'logo:grafana', 'bug', 'logo:github', 'logo:opentelemetry', 'logo:jaeger', 'logo:datadog', 'logo:elastic', 'logo:sentry', 'logo:splunk', 'logo:newrelic', 'logo:wireshark', 'logo:gnubash', 'logo:rust', 'logo:go', 'cpu', 'hash', 'gpu', 'ram'] },
    silicon:     { code: 'L1→L5', label: 'The AI-infra stack', icon: 'ai-chip', edge: 'silicon', side: ['layers', 'hbm'],
      icons: ['ai-chip', 'logo:nvidia', 'wafer', 'logo:amd', 'ram', 'logo:intel', 'tensor', 'logo:google', 'nic', 'logo:samsung', 'cpu', 'logo:arm', 'logo:qualcomm', 'logo:broadcom', 'logo:apple', 'logo:riscv', 'logo:supermicro', 'logo:dell', 'logo:hp', 'logo:lenovo', 'logo:llvm', 'logo:vulkan', 'logo:cplusplus', 'logo:rust', 'logo:tesla', 'gpu', 'ic-dip', 'transistor', 'photonic', 'fan', 'capacitor', 'quantum-chip', 'ssd'] },
    trust:       { code: 'ZT', label: 'Zero-trust AI infra', icon: 'shield', edge: 'vault', side: ['radar', 'denylog'],
      icons: ['shield', 'logo:letsencrypt', 'key', 'logo:wireguard', 'fingerprint', 'logo:cloudflare', 'firewall', 'logo:wireshark', 'lock-chip', 'logo:kalilinux', 'hash', 'logo:signal', 'bug', 'logo:paloaltonetworks', 'logo:hashicorp', 'logo:vault', 'logo:githubactions', 'logo:cilium', 'logo:linux', 'logo:opentelemetry', 'logo:akamai', 'bits', 'network'] },
    fabric:      { code: 'SIM', label: 'Interactive models', icon: 'nic', edge: 'fabric', side: ['pktpath', 'fattree'],
      icons: ['nic', 'logo:nvidia', 'switch', 'logo:cisco', 'fiber', 'logo:cilium', 'network', 'logo:linux', 'logo:junipernetworks', 'logo:broadcom', 'logo:envoyproxy', 'logo:istio', 'logo:linkerd', 'logo:natsdotio', 'logo:apachekafka', 'logo:cloudflare', 'logo:akamai', 'logo:wireshark', 'router', 'ethernet', 'photonic', 'antenna', 'wifi', 'bits'] },
    rnn:         { code: 'RNN', label: 'Recurrent nets · LSTM', icon: 'rnn', edge: 'series', over: 'rnn', icons: [] },
    platform:    { code: 'K8s', label: 'ML platforms', icon: 'container', edge: 'datacenter', side: ['pods', 'yaml'],
      icons: ['container', 'logo:kubernetes', 'cloud', 'logo:docker', 'database', 'logo:googlecloud', 'server-rack', 'logo:ray', 'terminal', 'logo:terraform', 'logo:mlflow', 'logo:apacheairflow', 'logo:containerd', 'logo:podman', 'logo:helm', 'logo:argo', 'logo:flux', 'logo:rancher', 'logo:etcd', 'logo:ansible', 'logo:pulumi', 'logo:alibabacloud', 'logo:digitalocean', 'logo:vultr', 'logo:hetzner', 'logo:ovh', 'logo:scaleway', 'logo:equinixmetal', 'logo:openstack', 'logo:prefect', 'logo:databricks', 'logo:apachespark', 'logo:snowflake', 'logo:dask', 'logo:minio', 'logo:ceph', 'logo:postgresql', 'logo:redis', 'logo:apachekafka', 'logo:nixos', 'logo:rockylinux', 'logo:ubuntu', 'logo:redhat', 'hdd', 'tape', 'ssd'] },
    deep:        { code: 'CNN', label: 'AlexNet · deep learning on GPUs', icon: 'cnn', edge: 'neurons', over: 'deep', icons: [] },
    cluster:     { code: 'Scale', label: 'Foundation models', icon: 'server-rack', edge: 'superpod',
      icons: ['gpu', 'logo:nvidia', 'droplet', 'logo:meta', 'fiber', 'logo:googlegemini', 'switch', 'logo:anthropic', 'ai-chip', 'logo:deepmind', 'allreduce', 'logo:mistralai', 'logo:claude', 'logo:deepseek', 'logo:qwen', 'logo:perplexity', 'logo:huggingface', 'logo:alibabacloud', 'logo:amd', 'logo:google', 'logo:tesla', 'logo:supermicro', 'logo:dell', 'logo:paperspace', 'server-rack', 'fan', 'solar', 'fusion', 'wafer', 'tensor'] },
    library:     { code: 'PATH', label: 'Reading path', icon: 'search', edge: 'shelf', side: ['paper', 'path'],
      icons: ['search', 'logo:github', 'embedding', 'logo:jupyter', 'database', 'logo:huggingface', 'logo:arxiv', 'logo:kaggle', 'logo:googlecolab', 'logo:wikipedia', 'logo:stackoverflow', 'logo:python', 'logo:pytorch', 'logo:numpy', 'logo:scikitlearn', 'logo:pandas', 'logo:anaconda', 'attention', 'neural-net', 'gradient', 'tensor'] },
    transformer: { code: 'Hub', label: 'Code, models & data', icon: 'attention', edge: 'tokens', side: ['attnmap', 'card'],
      icons: ['attention', 'logo:github', 'kv-cache', 'logo:huggingface', 'embedding', 'logo:git', 'logo:vllm', 'logo:ollama', 'logo:onnx', 'logo:replicate', 'logo:modal', 'logo:bentoml', 'logo:fastapi', 'logo:gradio', 'logo:streamlit', 'logo:langchain', 'logo:qdrant', 'logo:milvus', 'logo:redis', 'logo:pandas', 'logo:polars', 'logo:apachearrow', 'logo:duckdb', 'logo:githubcopilot', 'logo:cursor', 'logo:ultralytics', 'logo:opencv', 'logo:paddlepaddle', 'tensor', 'chat', 'sparkle', 'embedding'] },
    quantum:     { code: 'QML', label: 'Quantum AI', icon: 'quantum-circuit', edge: 'wave', over: 'quantum', icons: ['quantum-circuit', 'logo:qiskit', 'qubit', 'logo:google', 'cryostat', 'quantum-chip', 'atom', 'photonic'] },
    next:        { code: 'Talk', label: 'Let’s talk', icon: 'chat', edge: 'chat', icons: ['chat', 'globe', 'network', 'sparkle', 'email', 'phone', 'laptop', 'terminal'] },
  };
  const LOGO = { amd: '#ED1C24', anthropic: null, apacheairflow: '#017CEE', arm: '#0091BD', cilium: '#F8C517', cisco: '#1BA0D7', cloudflare: '#F38020', deepmind: '#4285F4',
    docker: '#2496ED', git: '#F05032', github: null, google: '#4285F4', googlecloud: '#4285F4', googlegemini: '#8E75B2', grafana: '#F46800', huggingface: '#FFD21E',
    intel: '#0071C5', jupyter: '#F37626', kalilinux: '#557C94', kubernetes: '#326CE5', letsencrypt: '#2C6CB0', linux: '#FCC624', meta: '#0467DF', mistralai: '#FA520F',
    mlflow: '#0194E2', nvidia: '#76B900', prometheus: '#E6522C', pytorch: '#EE4C2C', qiskit: '#6929C4', ray: '#028CF0', samsung: '#1428A0', signal: '#3B45FD',
    terraform: '#844FBA', vllm: '#30A2FF', wireguard: '#88171A', wireshark: '#1679A7',
    claude: '#D97757', deepseek: '#5786FE', qwen: '#6950EF', jaeger: '#66CFE3', datadog: '#632CA6', elastic: '#005571', sentry: '#362D59', newrelic: '#1CE783', broadcom: '#E31837', hp: '#0096D6', lenovo: '#E2231A', vulkan: '#A41E22', paloaltonetworks: '#F04E23', vault: '#FFEC6E', githubactions: '#2088FF', junipernetworks: '#84B135', istio: '#466BB0', linkerd: '#2BEDA7', natsdotio: '#27AAE1', akamai: '#0096D6', podman: '#892CA0', helm: '#0F1689', argo: '#EF7B4D', flux: '#5468FF', rancher: '#0075A8', etcd: '#419EDA', pulumi: '#8A3391', digitalocean: '#0080FF', vultr: '#007BFC', hetzner: '#D50C2D', ovh: '#123F6D', scaleway: '#4F0599', equinixmetal: '#ED2224', openstack: '#ED1944', dvc: '#13ADC7', snowflake: '#29B5E8', dask: '#FC6E6B', minio: '#C72E49', modal: '#7FEE64', streamlit: '#FF4B4B', qdrant: '#DC244C', milvus: '#00A1EA', polars: '#0075FF', duckdb: '#FFC800', arxiv: '#B31B1B', zig: '#F7A41D', nixos: '#5277C3', rockylinux: '#10B981', lightning: '#792EE5', tensorflow: '#FF6F00', keras: '#D00000', weightsandbiases: '#FFBE00', python: '#3776AB', numpy: '#4DABCF', opentelemetry: '#F5A800', rust: null, go: '#00ADD8', qualcomm: '#3253DC', apple: null, riscv: '#F9B21D', supermicro: '#2B5DA6', dell: '#007DB8', cplusplus: '#00599C', tesla: '#CC0000', envoyproxy: '#AC6199', apachekafka: null, alibabacloud: '#FF6A00', apachespark: '#E25A1C', databricks: '#FF3621', ceph: '#EF5C55', postgresql: '#4169E1', redis: '#FF4438', ubuntu: '#E95420', redhat: '#EE0000', ansible: null, perplexity: '#1FB8CD', kaggle: '#20BEFF', googlecolab: '#F9AB00', wikipedia: null, stackoverflow: '#F58025', scikitlearn: '#F7931E', pandas: '#150458', anaconda: '#44A833', ollama: null, onnx: null, fastapi: '#009688', gradio: '#F97316', langchain: '#1C3C3C', opencv: '#5C3EE8', paddlepaddle: '#0062B0', gnubash: '#4EAA25', ultralytics: '#111F68' };
  const SPIN = new Set(['qubit']);
  const PULSE = new Set(['shield', 'allreduce', 'neural-net']);
  const url = f => `url("${new URL(A + f + '.svg', document.baseURI).href}")`;

  // margin-only: a jittered grid filling both gutters (the space outside the 1120px reading column), never over text.
  // Items alternate left/right and inner/outer sub-column; the first 12 show from 1280px, the rest (.ti-x) from 1440px.
  // Tall sections cycle through their list again so the gutters stay full (about one item per 50px of height per gutter).
  const float = (scene, era, r, h) => {
    if (!era.icons.length) return;
    const N = Math.max(era.icons.length, Math.round(h / 25)), rows = Math.ceil(N / 4), top = era.side ? 300 : 24;
    Array.from({ length: N }, (_, i) => era.icons[i % era.icons.length]).forEach((f, i) => {
      const left = i % 2 === 0, outer = (i >> 1) % 2 === 0, row = i >> 2;
      const gx = n(outer ? between(r, 0.08, 0.38) : between(r, 0.46, 0.74));   // position across the gutter, 0 = page edge
      const x = left ? `calc((100% - var(--max)) / 2 * ${gx})` : `calc(100% - (100% - var(--max)) / 2 * ${gx} - 40px)`;
      const y = `calc(${top}px + (100% - ${top + 60}px) * ${n((row + between(r, 0.1, 0.9)) / rows * 1000) / 1000})`;
      const extra = i >= 12 ? ' ti-x' : '';
      const common = `left:${x};top:${y};--d:${n(between(r, 0, 9))}s;--dx:${n(between(r, -10, 10))}px`;
      if (f.startsWith('logo:')) { const id = f.slice(5), sz = n(between(r, 24, 34));
        scene.insertAdjacentHTML('beforeend', `<svg class="tlg ti-m${extra}" style="${common};width:${sz}px;height:${sz}px;--c:${LOGO[id] || 'var(--deep)'};--t:${n(between(r, 12, 18))}s" aria-hidden="true" focusable="false"><use href="assets/icons/tech-logos.svg#${id}"/></svg>`);
        return; }
      const el = document.createElement('i'), sz = n(between(r, 28, 40));
      el.className = 'ti ti-m' + extra + (SPIN.has(f) ? ' ti-spin' : '') + (PULSE.has(f) ? ' ti-pulse' : '');
      el.style.webkitMaskImage = el.style.maskImage = url(f);
      el.style.cssText += `${common};width:${sz}px;height:${sz}px;--t:${n(between(r, SPIN.has(f) ? 30 : 11, SPIN.has(f) ? 50 : 17))}s`;
      scene.appendChild(el); });
  };

  const bands = [...document.querySelectorAll('[data-era]')];
  bands.forEach((sec, i) => {
    const era = ERA[sec.dataset.era]; if (!era) return;
    const r = rng(1009 * (i + 3));
    if (era.edge) { const [h, body] = EDGE[era.edge](r); const e = document.createElement('div');
      e.className = 'edge edge-' + era.edge; e.setAttribute('aria-hidden', 'true'); e.innerHTML = svg(h, body); sec.prepend(e); }
    const scene = document.createElement('div'); scene.className = 'scene'; scene.setAttribute('aria-hidden', 'true');
    if (era.over) { const [h, body, pos] = OVER[era.over](r); scene.insertAdjacentHTML('beforeend', svg(h, body, 'over', pos)); }
    if (era.side) era.side.forEach((k, j) => scene.insertAdjacentHTML('beforeend', `<div class="side side-${j ? 'r' : 'l'}">${SIDE[k](r)}</div>`));
    float(scene, era, r, sec.offsetHeight);
    sec.prepend(scene);
  });

  /* ── the stack dial: a fixed badge naming the concept of the section you are reading ── */
  const timed = bands.filter(b => ERA[b.dataset.era] && ERA[b.dataset.era].code !== null);
  if (timed.length) {
    const dial = document.createElement('div'); dial.className = 'era-dial'; dial.setAttribute('aria-hidden', 'true');
    dial.innerHTML = `<i></i><span class="yr"></span><span class="nm"></span><span class="ticks">${timed.map(() => '<b></b>').join('')}</span><span class="hint">AI/ML infra · scroll through the stack</span>`;
    document.body.appendChild(dial);
    const [ic, yr, nm] = [dial.querySelector('i'), dial.querySelector('.yr'), dial.querySelector('.nm')], ticks = [...dial.querySelectorAll('.ticks b')];
    let shown = null;
    const set = idx => { const sec = timed[idx], era = ERA[sec.dataset.era]; if (shown === idx) return; shown = idx;
      ic.style.webkitMaskImage = ic.style.maskImage = url(era.icon);
      const probe = document.createElement('i'); probe.style.cssText = 'position:absolute;color:var(--deep)'; sec.appendChild(probe);
      dial.style.setProperty('--dial', getComputedStyle(probe).color); probe.remove();
      yr.textContent = era.code; nm.textContent = era.label; ticks.forEach((t, k) => t.classList.toggle('on', k <= idx));
      if (!RM) { dial.classList.remove('flip'); void dial.offsetWidth; dial.classList.add('flip'); } };
    set(0);
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) set(timed.indexOf(e.target)); }), { rootMargin: '-45% 0px -50% 0px' });
    timed.forEach(s => io.observe(s));
    addEventListener('scroll', () => dial.classList.add('moved'), { once: true, passive: true });
  }

  if (RM) document.documentElement.classList.add('still');
})();
