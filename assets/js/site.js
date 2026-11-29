/* Shared behaviour for every page: mobile nav, scroll reveal, active nav link, writing index + filters,
   command palette (⌘K / Ctrl+K / "/"), scroll progress. */
(function () {
  const SCRIPT = document.currentScript;
  const ROOT = SCRIPT ? new URL('../../', SCRIPT.src) : new URL('/', location.href);
  document.documentElement.classList.remove('no-js');

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  window.prefersReducedMotion = () => reduceMotion.matches;

  // Theme toggle: light/dark override of the system setting, remembered per browser
  const root = document.documentElement;
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)');
  const isDark = () => root.dataset.theme ? root.dataset.theme === 'dark' : systemDark.matches;
  const themeBtn = document.querySelector('.theme-toggle');
  const syncThemeBtn = () => {
    if (!themeBtn) return;
    themeBtn.setAttribute('aria-label', `Switch to ${isDark() ? 'light' : 'dark'} theme`);
    themeBtn.textContent = isDark() ? '☀' : '☾';
  };
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = isDark() ? 'light' : 'dark';
      root.dataset.theme = next;
      try { localStorage.setItem('theme', next); } catch (e) { /* storage unavailable: theme lasts for this page */ }
      syncThemeBtn();
      document.dispatchEvent(new CustomEvent('themechange'));
    });
    systemDark.addEventListener('change', syncThemeBtn);
    syncThemeBtn();
  }

  // Mobile nav
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', () => {
      const open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    links.addEventListener('click', e => {
      if (e.target.tagName === 'A') { links.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); }
    });
  }

  // Writing index (index.html only): rendered from window.POSTS in data.js, with topic filters
  const grid = document.getElementById('writing-grid');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  if (grid && window.POSTS) {
    const fmt = d => new Date(d + 'T00:00:00').toLocaleDateString('en', { month: 'short', year: 'numeric' });
    const TONE = { Efficiency: 'copper', Reliability: 'accent', Security: 'fault' };
    const posts = [...window.POSTS].sort((a, b) =>
      (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || b.date.localeCompare(a.date));
    grid.innerHTML = posts.map(p => {
      const ext = p.kind === 'external';
      const tone = TONE[p.tag] || '';
      const cls = tone === 'copper' ? ' eff' : tone === 'fault' ? ' sec' : '';
      return `<a class="card post-card reveal${p.featured ? ' featured' : ''}${cls}" data-tag="${esc(p.tag)}" href="${esc(p.url)}"${ext ? ' target="_blank" rel="noopener"' : ''}>
        <div class="post-meta">
          <span class="chip${tone ? ' chip-' + tone : ''}">${esc(p.tag)}</span>
          <span>${fmt(p.date)}${p.minutes ? ` · ${p.minutes} min` : ''}</span>
          ${ext ? '<span class="post-kind">Read ↗</span>' : ''}
        </div>
        <h3 class="post-title">${esc(p.title)}</h3>
        <p class="post-summary">${esc(p.summary)}</p>
      </a>`;
    }).join('');
    const bar = document.getElementById('writing-filters');
    if (bar) {
      const counts = posts.reduce((m, p) => (m[p.tag] = (m[p.tag] || 0) + 1, m), {});
      const tags = ['All', ...Object.keys(counts).sort((a, b) => counts[b] - counts[a])];
      bar.innerHTML = tags.map(t => `<button type="button" data-f="${esc(t)}" aria-pressed="${t === 'All'}">${esc(t)}<span class="c">${t === 'All' ? posts.length : counts[t]}</span></button>`).join('');
      bar.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        const f = b.dataset.f;
        bar.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        grid.querySelectorAll('.post-card').forEach(c => c.classList.toggle('hide', f !== 'All' && c.dataset.tag !== f));
      });
    }
  }

  // Scroll reveal
  const revealEls = document.querySelectorAll('.reveal');
  if (reduceMotion.matches || !('IntersectionObserver' in window)) {
    revealEls.forEach(el => el.classList.add('visible'));
  } else {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); }
      });
    }, { threshold: 0.08 });
    revealEls.forEach(el => io.observe(el));
  }

  // Highlight the nav link for the section in view
  const navLinks = [...document.querySelectorAll('.nav-links a[href^="#"]')];
  const sections = navLinks.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if (sections.length && 'IntersectionObserver' in window) {
    const so = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        navLinks.forEach(a => a.setAttribute('aria-current', String(a.getAttribute('href') === '#' + e.target.id)));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(s => so.observe(s));
  }

  // Above every footer: an endless timeline of human technology, stone tools to tomorrow, oldest first, scrolling forward in time (decoration).
  // Add milestones to TIMELINE: [icon in assets/tech/, year, name]. Dates are the well-documented firsts.
  const siteCss = document.querySelector('link[href*="site.css"]');
  const footEl = document.querySelector('.footer');
  if (siteCss && footEl) {
    const TECH = new URL('../tech/', siteCss.href);
    const TIMELINE = [
      ['hand-axe', 'c. 3.3M BC', 'Stone tools'], ['fire', 'c. 1M BC', 'Controlled fire'], ['bow', 'c. 64,000 BC', 'Bow and arrow'],
      ['wheat', 'c. 10,000 BC', 'Farming'], ['anvil', 'c. 5000 BC', 'Copper smelting'], ['wheel', 'c. 3500 BC', 'Wheel'], ['tablet', 'c. 3200 BC', 'Writing'],
      ['sail', 'c. 3000 BC', 'Sailing ships'], ['pyramid', 'c. 2560 BC', 'Great Pyramid'], ['anvil', 'c. 1200 BC', 'Iron Age'], ['tablet', 'c. 1050 BC', 'Alphabet'],
      ['coin', 'c. 600 BC', 'Coinage'], ['gear', 'c. 100 BC', 'Antikythera mechanism'], ['scroll', '105 AD', 'Paper'], ['zero', '628 AD', 'Zero as a number'],
      ['compass', '1088 AD', 'Magnetic compass'], ['clock', 'c. 1300 AD', 'Mechanical clock'], ['press', '1440', 'Printing press'], ['telescope', '1608', 'Telescope'],
      ['gear', '1642', 'Mechanical calculator'], ['planet', '1687', 'Laws of motion'], ['steam', '1712', 'Steam engine'], ['syringe', '1796', 'Vaccine'],
      ['battery', '1800', 'Electric battery'], ['punch-card', '1804', 'Punch-card loom'], ['train', '1825', 'Steam railway'], ['gear', '1837', 'Analytical Engine'],
      ['terminal', '1843', 'First program'], ['bits', '1844', 'Telegraph'], ['gate-and', '1854', 'Boolean logic'], ['telephone', '1876', 'Telephone'],
      ['bulb', '1879', 'Electric light'], ['car', '1885', 'Automobile'], ['punch-card', '1890', 'Tabulating machine'], ['antenna', '1895', 'Radio'],
      ['plane', '1903', 'Powered flight'],
      ['vacuum-tube', '1904', 'Vacuum tube'], ['flask', '1928', 'Penicillin'], ['tape', '1936', 'Turing machine'], ['atom', '1938', 'Nuclear fission'],
      ['mainframe', '1945', 'ENIAC'], ['transistor', '1947', 'Transistor'], ['dna', '1953', 'DNA double helix'], ['satellite', '1957', 'Sputnik'],
      ['ic-dip', '1958', 'Integrated circuit'], ['rocket', '1969', 'Apollo 11'], ['network', '1969', 'ARPANET'], ['cpu', '1971', 'Microprocessor'],
      ['ethernet', '1973', 'Ethernet'], ['key', '1976', 'Public-key crypto'], ['crt', '1981', 'Personal computer'], ['bits', '1983', 'TCP/IP'],
      ['bug', '1988', 'Morris worm'], ['telescope', '1990', 'Hubble'], ['browser', '1991', 'World Wide Web'], ['search', '1993', 'Mosaic browser'],
      ['wifi', '1997', 'Wi-Fi'], ['gpu', '1999', 'GPU'], ['dna', '2003', 'Human genome'], ['cloud', '2006', 'Cloud'], ['phone', '2007', 'Smartphone'],
      ['blockchain', '2009', 'Bitcoin blockchain'], ['neural-net', '2012', 'Deep learning on GPUs'], ['robot', '2016', 'AlphaGo'],
      ['attention', '2017', 'Transformer'], ['quantum-chip', '2019', '53-qubit processor'], ['dna', '2020', 'AlphaFold 2'], ['server-rack', '2020', 'GPT-3'],
      ['telescope', '2021', 'James Webb'], ['chat', '2022', 'ChatGPT'], ['sparkle', '2023', 'Claude'], ['shield', '2024', 'Post-quantum standards'],
      ['qubit', '2024', 'Willow: error correction'], ['ai-chip', '2025', 'AI agents'], ['fusion', 'Next', 'Fusion power'], ['bci', 'Next', 'Brain–computer interfaces'],
      ['quantum-chip', 'Next', 'Fault-tolerant quantum'], ['planet', 'Next', 'Humans on Mars'],
    ];
    const proc = document.createElement('div'); proc.className = 'timeline-rail'; proc.setAttribute('aria-hidden', 'true');
    const track = document.createElement('div'); track.className = 'track';
    for (let copy = 0; copy < 2; copy++) TIMELINE.forEach(([icon, year, name]) => {
      const el = document.createElement('span'); el.className = 'tl';
      const u = `url("${new URL(icon + '.svg', TECH).href}")`;
      el.innerHTML = '<i></i><b></b><em></em>'; el.querySelector('i').style.webkitMaskImage = el.querySelector('i').style.maskImage = u;
      el.querySelector('b').textContent = year; el.querySelector('em').textContent = name;
      track.appendChild(el); });
    track.style.animationDuration = TIMELINE.length * 4.2 + 's'; // constant pace however long the list grows
    proc.appendChild(track);
    const bus = document.createElement('div'); bus.className = 'bus'; proc.appendChild(bus);
    footEl.before(proc); footEl.classList.add('has-procession');
  }

  // Scroll progress (thin tricolour bar under the nav, with a chip riding along it)
  const nav = document.querySelector('.nav');
  if (nav && !reduceMotion.matches) {
    const bar = document.createElement('div'); bar.className = 'nav-progress'; bar.setAttribute('aria-hidden', 'true');
    const bird = document.createElement('div'); bird.className = 'nav-prowler'; bird.setAttribute('aria-hidden', 'true');
    nav.append(bar, bird);
    let ticking = false;
    const upd = () => {
      const h = document.documentElement.scrollHeight - innerHeight;
      const p = h > 0 ? Math.min(1, scrollY / h).toFixed(4) : 0;
      bar.style.setProperty('--progress', p); bird.style.setProperty('--progress', p);
      ticking = false;
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
  }


  // Command palette: ⌘K / Ctrl+K / "/" opens; arrows + Enter; Esc closes.
  const onHome = !!document.getElementById('writing-grid');
  const href = h => onHome && h.startsWith('#') ? h : new URL('index.html' + h, ROOT).href;
  const ext = u => ({ go: () => window.open(u, '_blank', 'noopener') });
  const items = [
    ...[['Work', '#work'], ['Evidence', '#evidence'], ['Core stack', '#stack'], ['Security · threat map', '#security'], ['Writing', '#writing'],
        ['Toolbox', '#foundations'], ['Book: AI/ML Infrastructure Engineering', '#book'], ['References: AI/ML infra curriculum & papers', '#references'], ['Profiles', '#profiles'], ['Contact', '#contact']]
      .map(([t, h]) => ({ k: 'section', t, go: () => { location.href = href(h); } })),
    ...(window.POSTS || []).map(p => ({ k: p.tag, t: p.title, go: () => { location.href = new URL(p.url, ROOT).href; } })),
    { k: 'repo', t: 'goodput: fault-tolerant training orchestrator', ...ext('https://github.com/nareshns2004/goodput-fault-tolerant-training-orchestrator') },
    { k: 'repo', t: 'kvwire: disaggregated inference engine', ...ext('https://github.com/nareshns2004/kvwire-disaggregated-inference-engine') },
    { k: 'model', t: 'qwen3-nccl-rca-lora: NCCL root-cause model', ...ext('https://huggingface.co/nareshns2004/qwen3-nccl-rca-lora') },
    { k: 'space', t: 'nccl-incident-rca: incident triage Space', ...ext('https://huggingface.co/spaces/nareshns2004/nccl-incident-rca') },
    { k: 'dataset', t: 'rdma-kv-transfer-traces: KV-transfer dataset', ...ext('https://huggingface.co/datasets/nareshns2004/rdma-kv-transfer-traces') },
    { k: 'space', t: 'disagg-kv-explorer: move or recompute KV', ...ext('https://huggingface.co/spaces/nareshns2004/disagg-kv-explorer') },
    { k: 'repo', t: 'nicprof: NIC counter → step-time attribution', ...ext('https://github.com/nareshns2004/ai-nic-performance-profiler') },
    { k: 'repo', t: 'kptk: kernel performance toolkit', ...ext('https://github.com/nareshns2004/kernel-performance-toolkit') },
    { k: 'profile', t: 'GitHub', ...ext('https://github.com/nareshns2004') },
    { k: 'profile', t: 'Hugging Face', ...ext('https://huggingface.co/nareshns2004') },
    { k: 'profile', t: 'LinkedIn', ...ext('https://www.linkedin.com/in/nareshns2004/') },
    { k: 'profile', t: 'Substack', ...ext('https://substack.com/@nareshns2004') },
    { k: 'profile', t: 'YouTube', ...ext('https://www.youtube.com/@nareshns2004') },
    { k: 'profile', t: 'X / Twitter · @naresh_swe24', ...ext('https://x.com/naresh_swe24') },
    { k: 'profile', t: 'LeetCode', ...ext('https://leetcode.com/u/nareshns2004/') },
    { k: 'action', t: 'Toggle light / dark theme', go: () => themeBtn && themeBtn.click() },
  ];
  let pal = null, input, list, sel = 0, shown = [], lastFocus = null;
  function score(q, t) {
    if (!q) return 1;
    t = t.toLowerCase(); q = q.toLowerCase();
    const i = t.indexOf(q); if (i >= 0) return 100 - i;
    let j = 0, s = 0;
    for (const ch of t) { if (ch === q[j]) { j++; s++; if (j === q.length) return s; } }
    return 0;
  }
  function render() {
    const q = input.value.trim();
    shown = items.map(it => ({ it, s: Math.max(score(q, it.t), score(q, it.k) * 0.5) })).filter(x => x.s > 0)
      .sort((a, b) => b.s - a.s).slice(0, 40).map(x => x.it);
    sel = Math.min(sel, Math.max(0, shown.length - 1));
    list.innerHTML = shown.length ? shown.map((it, i) =>
      `<li role="option" id="pal-${i}" aria-selected="${i === sel}" data-i="${i}"><span class="pk">${esc(it.k)}</span><span>${esc(it.t)}</span></li>`).join('')
      : '<li class="empty">No matches. Try “rdma”, “pickle” or “agent”.</li>';
    input.setAttribute('aria-activedescendant', shown.length ? 'pal-' + sel : '');
    const cur = list.querySelector('[aria-selected="true"]'); if (cur) cur.scrollIntoView({ block: 'nearest' });
  }
  function build() {
    pal = document.createElement('div');
    pal.className = 'palette'; pal.setAttribute('role', 'dialog'); pal.setAttribute('aria-modal', 'true'); pal.setAttribute('aria-label', 'Command palette');
    pal.innerHTML = `<div class="palette-backdrop"></div><div class="palette-box">
      <input class="palette-input" type="text" role="combobox" aria-expanded="true" aria-controls="pal-list" aria-autocomplete="list" placeholder="Jump to a post, section, repo or profile…" autocomplete="off" spellcheck="false">
      <ul class="palette-list" id="pal-list" role="listbox"></ul>
      <div class="palette-foot"><span>↑↓ navigate</span><span>↵ open</span><span>esc close</span></div></div>`;
    document.body.appendChild(pal);
    input = pal.querySelector('input'); list = pal.querySelector('ul');
    input.addEventListener('input', () => { sel = 0; render(); });
    input.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown') { e.preventDefault(); sel = (sel + 1) % Math.max(1, shown.length); render(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); sel = (sel - 1 + shown.length) % Math.max(1, shown.length); render(); }
      else if (e.key === 'Enter') { e.preventDefault(); run(sel); }
      else if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'Tab') { e.preventDefault(); }
    });
    list.addEventListener('mousemove', e => { const li = e.target.closest('li[data-i]'); if (li && +li.dataset.i !== sel) { sel = +li.dataset.i; render(); } });
    list.addEventListener('click', e => { const li = e.target.closest('li[data-i]'); if (li) run(+li.dataset.i); });
    pal.querySelector('.palette-backdrop').addEventListener('click', close);
  }
  function open() {
    if (!pal) build();
    lastFocus = document.activeElement;
    pal.classList.add('open'); input.value = ''; sel = 0; render(); input.focus();
  }
  function close() { if (!pal) return; pal.classList.remove('open'); if (lastFocus && lastFocus.focus) lastFocus.focus(); }
  function run(i) { const it = shown[i]; if (!it) return; close(); it.go(); }
  document.addEventListener('keydown', e => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName) || document.activeElement.isContentEditable;
    if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) { e.preventDefault(); pal && pal.classList.contains('open') ? close() : open(); }
    else if (e.key === '/' && !typing) { e.preventDefault(); open(); }
  });
  document.querySelectorAll('[data-palette-open]').forEach(b => b.addEventListener('click', open));
  if (!/Mac|iPhone|iPad/.test(navigator.platform || '')) document.querySelectorAll('kbd').forEach(k => { if (k.textContent === '⌘K') k.textContent = 'Ctrl K'; });

  // For the engineers who open DevTools first.
  try {
    console.log('%c NK %c Reading the source? Good instinct.', 'background:#1D4ED8;color:#fff;font-weight:700;padding:2px 6px;border-radius:3px', 'font-weight:600');
    console.log('No framework, no build step, no trackers. Source: https://github.com/nareshns2004/naresh-webapp\nHiring for GPU infra or AI-infra security? ' + EMAIL);
  } catch (e) { /* no console */ }
})();
