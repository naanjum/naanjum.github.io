/* Nafisha Anjum — portfolio interactions. No dependencies. */
(() => {
  'use strict';

  // Edit these to add or change profile links.
  const LINKS = [
    { label: 'GitHub', href: 'https://github.com/naanjum',
      icon: 'M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.53-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/nafisha-anjum-9b0136386/',
      icon: 'M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.07 2.07 0 1 1 0-4.13 2.07 2.07 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z' },
    { label: 'IEEE Xplore', href: 'https://ieeexplore.ieee.org/abstract/document/10636901',
      icon: 'M4 3h16v2H4zM4 19h16v2H4zM10 7h4v10h-4z' }
  ];

  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduceMotion) root.classList.add('js-motion');

  const css = (name) => getComputedStyle(root).getPropertyValue(name).trim();

  /* ---------- Year + social links ---------- */
  document.getElementById('year').textContent = new Date().getFullYear();
  const socials = document.getElementById('socials');
  LINKS.forEach(l => {
    const li = document.createElement('li');
    li.innerHTML = `<a href="${l.href}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${l.icon}"/></svg>${l.label}</a>`;
    socials.appendChild(li);
  });

  /* ---------- Hero title: split into letters ---------- */
  let idx = 0;
  document.querySelectorAll('[data-split]').forEach(word => {
    const text = word.textContent;
    word.textContent = '';
    word.setAttribute('aria-hidden', 'true');
    [...text].forEach(c => {
      const s = document.createElement('span');
      s.className = 'ch';
      s.style.setProperty('--i', idx++);
      s.textContent = c;
      word.appendChild(s);
    });
  });

  /* ---------- Theme toggle ---------- */
  const themeBtn = document.getElementById('themeToggle');
  const setThemeLabel = () => {
    const dark = root.dataset.theme === 'dark';
    themeBtn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    document.querySelector('meta[name="theme-color"]').setAttribute('content', dark ? '#191530' : '#ECEAF4');
  };
  if (!root.dataset.theme && window.matchMedia('(prefers-color-scheme: dark)').matches) root.dataset.theme = 'dark';
  setThemeLabel();
  themeBtn.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('na-theme', root.dataset.theme); } catch (e) {}
    setThemeLabel();
    refreshColors();
  });

  /* ---------- Colors for canvases ---------- */
  let C = {};
  function refreshColors() {
    C = { node: css('--canvas-node'), trust: css('--canvas-trust'), flag: css('--canvas-flag') };
  }
  refreshColors();

  /* =========================================================
     Hero: federated network with a colluding clique.
     Clients orbit an aggregator and send updates. Every cycle a
     handful of them drift into lockstep (near-identical motion),
     then get flagged — the idea behind Cross-Client Coherence Entropy.
     ========================================================= */
  const canvas = document.getElementById('fedCanvas');
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, DPR = 1, cx = 0, cy = 0, R = 0;
  let nodes = [], packets = [];
  const mouse = { x: -9999, y: -9999 };
  const CLIQUE = 5;
  let phase = 'calm', phaseT = 0, clique = [], anchor = null;

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    const r = canvas.getBoundingClientRect();
    W = r.width; H = r.height;
    canvas.width = W * DPR; canvas.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const wide = W > 900;
    cx = wide ? W * 0.7 : W * 0.5;
    cy = wide ? H * 0.5 : H * 0.27;
    R = wide ? Math.min(W * 0.27, H * 0.42) : Math.min(W * 0.4, H * 0.17);
    build();
  }

  function build() {
    const count = W < 600 ? 26 : 40;
    nodes = Array.from({ length: count }, (_, i) => {
      const ring = 0.45 + Math.random() * 0.6;
      return {
        a: (i / count) * Math.PI * 2 + Math.random() * 0.3,
        ring, speed: (0.00006 + Math.random() * 0.00008) * (Math.random() < .5 ? 1 : -1),
        jx: Math.random() * 1000, jy: Math.random() * 1000, js: 0.6 + Math.random() * 0.8,
        x: 0, y: 0, ox: 0, oy: 0, sync: 0, flag: 0, size: 2.6 + Math.random() * 1.8
      };
    });
    packets = [];
    startCycle();
  }

  function startCycle() {
    nodes.forEach(n => { n.sync = 0; n.flag = 0; });
    const start = Math.floor(Math.random() * nodes.length);
    // pick clique members spread around the ring so the coordination is visible
    clique = Array.from({ length: CLIQUE }, (_, k) => nodes[(start + Math.round(k * nodes.length / CLIQUE / 1.6)) % nodes.length]);
    anchor = { jx: Math.random() * 1000, jy: Math.random() * 1000 };
    phase = 'calm'; phaseT = 0;
  }

  // Smooth pseudo-noise
  const wob = (t, s) => Math.sin(t * 1.3 + s) * 0.6 + Math.sin(t * 0.7 + s * 1.7) * 0.4;

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(now - last, 50); last = now;
    phaseT += dt;
    const t = now / 1000;

    // phase machine: calm 2.8s → syncing 3.5s → flagged 3.2s → release 1.6s
    if (phase === 'calm' && phaseT > 2800) { phase = 'sync'; phaseT = 0; }
    else if (phase === 'sync' && phaseT > 3500) { phase = 'flag'; phaseT = 0; }
    else if (phase === 'flag' && phaseT > 3200) { phase = 'release'; phaseT = 0; }
    else if (phase === 'release' && phaseT > 1600) { startCycle(); }

    const syncTarget = phase === 'sync' || phase === 'flag' ? 1 : 0;
    clique.forEach(n => {
      n.sync += (syncTarget - n.sync) * 0.025;
      const ft = phase === 'flag' ? 1 : 0;
      n.flag += (ft - n.flag) * (ft ? 0.06 : 0.04);
    });

    ctx.clearRect(0, 0, W, H);

    // aggregator
    const pulse = 1 + Math.sin(t * 2) * 0.06;
    ctx.beginPath(); ctx.arc(cx, cy, R * 1.12, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(${C.node},.07)`; ctx.setLineDash([2, 8]); ctx.lineWidth = 1; ctx.stroke(); ctx.setLineDash([]);
    ctx.beginPath(); ctx.arc(cx, cy, R * 0.32, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(${C.node},.08)`; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, 9 * pulse, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${C.node},.9)`; ctx.fill();
    ctx.beginPath(); ctx.arc(cx, cy, 18 * pulse, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(${C.node},.25)`; ctx.lineWidth = 1.2; ctx.stroke();

    // nodes
    const ax = wob(t * .9, anchor.jx), ay = wob(t * .9, anchor.jy);
    nodes.forEach(n => {
      n.a += n.speed * dt;
      const ownX = wob(t * n.js, n.jx), ownY = wob(t * n.js, n.jy);
      const jx = ownX * (1 - n.sync) + ax * n.sync;
      const jy = ownY * (1 - n.sync) + ay * n.sync;
      const rr = R * n.ring;
      let x = cx + Math.cos(n.a) * rr + jx * 26;
      let y = cy + Math.sin(n.a) * rr * 0.92 + jy * 26;
      // cursor repulsion
      const dx = x - mouse.x, dy = y - mouse.y, d2 = dx * dx + dy * dy;
      if (d2 < 140 * 140) {
        const f = (1 - Math.sqrt(d2) / 140) * 34;
        const d = Math.sqrt(d2) || 1;
        n.ox += ((dx / d) * f - n.ox) * 0.12; n.oy += ((dy / d) * f - n.oy) * 0.12;
      } else { n.ox *= 0.92; n.oy *= 0.92; }
      n.x = x + n.ox; n.y = y + n.oy;

      // spoke
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(n.x, n.y);
      ctx.strokeStyle = n.flag > .05 ? `rgba(${C.flag},${0.06 + n.flag * .1})` : `rgba(${C.node},.055)`;
      ctx.lineWidth = 1; ctx.stroke();

      // occasional update packet
      if (Math.random() < 0.0035 * (dt / 16)) packets.push({ n, p: 0, s: 0.0009 + Math.random() * 0.0006 });
    });

    // clique edges — similarity made visible
    const flagA = clique.reduce((m, n) => Math.max(m, n.sync), 0);
    if (flagA > 0.05) {
      for (let i = 0; i < clique.length; i++) for (let j = i + 1; j < clique.length; j++) {
        const a = clique[i], b = clique[j];
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
        const k = Math.min(a.sync, b.sync);
        const col = a.flag > .3 ? C.flag : C.node;
        ctx.strokeStyle = `rgba(${col},${k * (a.flag > .3 ? .42 : .14)})`;
        ctx.lineWidth = a.flag > .3 ? 1.3 : 1;
        ctx.setLineDash(a.flag > .3 ? [] : [3, 5]);
        ctx.stroke();
      }
      ctx.setLineDash([]);
    }

    // packets
    packets = packets.filter(pk => {
      pk.p += pk.s * dt;
      if (pk.p >= 1) return false;
      const e = pk.p * pk.p * (3 - 2 * pk.p);
      const x = pk.n.x + (cx - pk.n.x) * e, y = pk.n.y + (cy - pk.n.y) * e;
      ctx.beginPath(); ctx.arc(x, y, 1.8, 0, Math.PI * 2);
      ctx.fillStyle = pk.n.flag > .3 ? `rgba(${C.flag},.9)` : `rgba(${C.trust},.85)`;
      ctx.fill();
      return true;
    });

    // node dots
    nodes.forEach(n => {
      const col = n.flag > .3 ? C.flag : C.trust;
      ctx.beginPath(); ctx.arc(n.x, n.y, n.size + n.flag * 1.6, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${col},${0.85})`; ctx.fill();
      if (n.flag > .02) {
        const rr = 8 + n.flag * 8 + Math.sin(t * 5) * 1.2;
        ctx.beginPath(); ctx.arc(n.x, n.y, rr, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, n.flag * 1.05));
        ctx.strokeStyle = `rgba(${C.flag},${0.9 * n.flag})`; ctx.lineWidth = 1.6; ctx.stroke();
      }
    });

    // label near the clique when flagged
    if (phase === 'flag' && clique.length) {
      const lead = clique.reduce((a, b) => (a.y < b.y ? a : b));
      const a = Math.min(1, phaseT / 500) * (phaseT > 2700 ? Math.max(0, 1 - (phaseT - 2700) / 500) : 1);
      ctx.font = `500 13px "Bricolage Grotesque", sans-serif`;
      const label = 'coherent clique flagged';
      const tw = ctx.measureText(label).width;
      const lx = Math.min(Math.max(lead.x - tw / 2, 12), W - tw - 12), ly = Math.max(lead.y - 30, 80);
      ctx.fillStyle = `rgba(${C.flag},${a})`;
      ctx.fillText(label, lx, ly);
    }

    if (running) requestAnimationFrame(frame);
  }

  let running = false;
  function play() { if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); } }
  function pause() { running = false; }

  resize();
  window.addEventListener('resize', () => { clearTimeout(resize.t); resize.t = setTimeout(resize, 150); });
  canvas.addEventListener('pointermove', e => { const r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
  canvas.addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; });

  if (reduceMotion) {
    // draw a single, still frame showing the flagged state
    running = false; phase = 'flag'; clique.forEach(n => { n.sync = 1; n.flag = 1; }); phaseT = 1000;
    requestAnimationFrame(frame);
  } else {
    new IntersectionObserver(([e]) => (e.isIntersecting ? play() : pause())).observe(canvas);
    document.addEventListener('visibilitychange', () => (document.hidden ? pause() : play()));
  }

  /* =========================================================
     Project glyphs — a small animated diagram per project.
     ========================================================= */
  const glyphs = [...document.querySelectorAll('.project')].map(p => {
    const cv = p.querySelector('.glyph');
    return { kind: p.dataset.glyph, cv, ctx: cv.getContext('2d'), hover: 0, target: 0, el: p };
  });
  glyphs.forEach(g => {
    const head = g.el.querySelector('.project__head');
    head.addEventListener('pointerenter', () => (g.target = 1));
    head.addEventListener('pointerleave', () => (g.target = g.el.classList.contains('is-open') ? 1 : 0));
    head.addEventListener('focus', () => (g.target = 1));
    head.addEventListener('blur', () => (g.target = g.el.classList.contains('is-open') ? 1 : 0));
  });

  function drawGlyph(g, t) {
    const c = g.ctx, s = 120;
    g.hover += (g.target - g.hover) * 0.08;
    const h = g.hover;
    c.clearRect(0, 0, s, s);
    c.lineCap = 'round';
    if (g.kind === 'cce') {
      // ring of clients; on hover three of them lock together and turn magenta
      const n = 8;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + t * 0.3;
        const bad = i % 3 === 0;
        const j = bad ? Math.sin(t * 2) * 5 * h + Math.sin(t * 3 + i) * 5 * (1 - h) : Math.sin(t * 3 + i) * 5;
        const x = 60 + Math.cos(a) * (34 + j), y = 60 + Math.sin(a) * (34 + j);
        c.beginPath(); c.moveTo(60, 60); c.lineTo(x, y);
        c.strokeStyle = `rgba(${C.node},.15)`; c.lineWidth = 1.5; c.stroke();
        c.beginPath(); c.arc(x, y, 5, 0, Math.PI * 2);
        c.fillStyle = bad && h > .3 ? `rgba(${C.flag},1)` : `rgba(${C.trust},1)`; c.fill();
      }
      c.beginPath(); c.arc(60, 60, 6, 0, Math.PI * 2); c.fillStyle = `rgba(${C.node},1)`; c.fill();
    } else if (g.kind === 'sg') {
      // a segmentation contour; on hover a confident-but-wrong region is outlined
      c.beginPath();
      for (let i = 0; i <= 64; i++) {
        const a = (i / 64) * Math.PI * 2;
        const r = 30 + Math.sin(a * 3 + t) * 4 + Math.sin(a * 5 - t * .7) * 2;
        const x = 60 + Math.cos(a) * r, y = 60 + Math.sin(a) * r;
        i ? c.lineTo(x, y) : c.moveTo(x, y);
      }
      c.closePath();
      c.fillStyle = `rgba(${C.trust},.22)`; c.fill();
      c.strokeStyle = `rgba(${C.trust},1)`; c.lineWidth = 2; c.stroke();
      const bx = 74, by = 44;
      c.beginPath(); c.arc(bx, by, 13, 0, Math.PI * 2);
      c.fillStyle = `rgba(${C.flag},${.15 + .2 * h})`; c.fill();
      c.setLineDash([3, 3]);
      c.beginPath(); c.arc(bx, by, 15 + h * 4, 0, Math.PI * 2 * Math.max(.02, h));
      c.strokeStyle = `rgba(${C.flag},${h})`; c.lineWidth = 2; c.stroke(); c.setLineDash([]);
    } else {
      // a network; an attacker path advances; on hover the critical device is shielded
      const pts = [[24, 34], [60, 24], [96, 36], [32, 84], [64, 70], [94, 88]];
      const edges = [[0, 1], [1, 2], [0, 3], [1, 4], [2, 5], [3, 4], [4, 5]];
      edges.forEach(([a, b]) => { c.beginPath(); c.moveTo(...pts[a]); c.lineTo(...pts[b]); c.strokeStyle = `rgba(${C.node},.18)`; c.lineWidth = 1.5; c.stroke(); });
      const path = [0, 1, 4, 5], seg = (t * .6) % (path.length - 1), k = Math.floor(seg), f = seg - k;
      const A = pts[path[k]], B = pts[path[k + 1]];
      const px = A[0] + (B[0] - A[0]) * f, py = A[1] + (B[1] - A[1]) * f;
      pts.forEach((p, i) => {
        c.beginPath(); c.arc(p[0], p[1], i === 4 ? 7 : 5, 0, Math.PI * 2);
        c.fillStyle = i === 4 ? `rgba(${C.node},1)` : `rgba(${C.trust},1)`; c.fill();
      });
      c.beginPath(); c.arc(64, 70, 12 + 3 * h, 0, Math.PI * 2);
      c.strokeStyle = `rgba(${C.trust},${.25 + .75 * h})`; c.lineWidth = 2.5; c.stroke();
      c.beginPath(); c.arc(px, py, 4, 0, Math.PI * 2); c.fillStyle = `rgba(${C.flag},1)`; c.fill();
    }
  }
  let glyphRun = false;
  function glyphLoop(now) {
    glyphs.forEach(g => drawGlyph(g, now / 1000));
    if (glyphRun) requestAnimationFrame(glyphLoop);
  }
  const researchSec = document.getElementById('research');
  if (reduceMotion) { glyphs.forEach(g => { g.target = g.hover = 1; drawGlyph(g, 0); }); }
  else {
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !glyphRun) { glyphRun = true; requestAnimationFrame(glyphLoop); }
      else if (!e.isIntersecting) glyphRun = false;
    }).observe(researchSec);
  }

  /* ---------- Expandable projects ---------- */
  document.querySelectorAll('.project').forEach((p, i) => {
    const btn = p.querySelector('.project__head');
    const body = p.querySelector('.project__body');
    btn.addEventListener('click', () => {
      const open = !p.classList.contains('is-open');
      p.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
      body.inert = !open;
      glyphs[i].target = open ? 1 : 0;
      if (reduceMotion) drawGlyph(glyphs[i], 0);
    });
  });

  /* ---------- Count-up figures ---------- */
  const counters = document.querySelectorAll('[data-count]');
  const countIO = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      countIO.unobserve(e.target);
      const el = e.target, end = parseFloat(el.dataset.count), dec = +(el.dataset.decimals || 0);
      if (reduceMotion) { el.textContent = end.toFixed(dec); return; }
      const t0 = performance.now(), dur = 1600;
      const step = now => {
        const p = Math.min(1, (now - t0) / dur), e2 = 1 - Math.pow(1 - p, 4);
        el.textContent = (end * e2).toFixed(dec);
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }, { threshold: 0.6 });
  counters.forEach(c => { if (!reduceMotion) c.textContent = (0).toFixed(+(c.dataset.decimals || 0)); countIO.observe(c); });

  /* ---------- Scroll reveal for section blocks ---------- */
  const rvTargets = document.querySelectorAll('.section__head, .about__h, .about__body, .figures, .projects, .publist .pub, .extra__grid > div, .contact > *');
  if (!reduceMotion) {
    rvTargets.forEach(el => el.classList.add('rv'));
    const rvIO = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); rvIO.unobserve(e.target); }
    }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    rvTargets.forEach(el => rvIO.observe(el));
  }

  /* ---------- Timeline progress + nav state on scroll ---------- */
  const timeline = document.getElementById('timeline');
  const tls = [...timeline.querySelectorAll('.tl')];
  const nav = document.getElementById('nav');
  const navLinks = [...document.querySelectorAll('.nav__links a')];
  const sections = navLinks.map(a => document.querySelector(a.getAttribute('href')));
  let lastY = window.scrollY, ticking = false;

  function onScroll() {
    const y = window.scrollY, vh = window.innerHeight;
    nav.classList.toggle('is-scrolled', y > 40);
    nav.classList.toggle('is-hidden', y > lastY && y > vh * 0.8);
    lastY = y;

    const r = timeline.getBoundingClientRect();
    const line = vh * 0.62;
    const prog = Math.min(1, Math.max(0, (line - r.top) / r.height));
    timeline.style.setProperty('--progress', reduceMotion ? 1 : prog);
    tls.forEach(li => li.classList.toggle('is-lit', reduceMotion || li.getBoundingClientRect().top < line));

    let current = null;
    sections.forEach((s, i) => { if (s && s.getBoundingClientRect().top < vh * 0.4) current = i; });
    navLinks.forEach((a, i) => a.classList.toggle('is-active', i === current));
    ticking = false;
  }
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ---------- Magnetic buttons + fill origin ---------- */
  if (!reduceMotion && window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.magnetic').forEach(el => {
      const inner = el.querySelector('span');
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - r.left, y = e.clientY - r.top;
        el.style.setProperty('--mx', x + 'px'); el.style.setProperty('--my', y + 'px');
        const dx = (x - r.width / 2) / r.width, dy = (y - r.height / 2) / r.height;
        el.style.transform = `translate(${dx * 10}px, ${dy * 10}px)`;
        if (inner) inner.style.transform = `translate(${dx * 6}px, ${dy * 6}px)`;
      });
      el.addEventListener('pointerleave', () => {
        el.style.transform = ''; if (inner) inner.style.transform = '';
      });
      el.style.transition = 'color .4s ease, border-color .4s ease, box-shadow .5s ease, transform .5s cubic-bezier(.16,1,.3,1)';
    });
  }
})();
