// Client behaviour for the v3 intro, ported from prototype/v3/index.html.
export function initV3() {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  initHero(reduced);
  initFlow(reduced);
}

const COL = { amber: '#F5C842', cyan: '#00E5C8', violet: '#8B7FFF', coral: '#FF6B8A' };

function initHero(reduced: boolean) {
  const cv = document.querySelector<HTMLCanvasElement>('[data-flow-canvas]');
  const ctx = cv?.getContext('2d');
  if (!cv || !ctx) return;
  type P = { x: number; y0: number; y: number; phase: number; t: number; len: number; flash?: number; tx?: { x: number; y: number; k: number }; sx?: number; sy?: number };
  let W = 0, H = 0, running = true, raf = 0, frame = 0, glow = 0;
  let L: any = {};
  const live: P[] = [], settled: { x: number; y: number; k: number; a: number }[] = [];
  const MAX_SETTLED = 460;
  const clusters = [
    { x: .27, y: .66, sx: .085, sy: .1, c: COL.cyan, w: .44 },
    { x: .6, y: .32, sx: .09, sy: .085, c: COL.violet, w: .36 },
    { x: .79, y: .72, sx: .055, sy: .07, c: COL.coral, w: .2 },
  ];
  const bars = [0, 0, 0];
  const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  const pick = () => { let r = Math.random(), i = 0; while (i < clusters.length - 1 && r > clusters[i].w) { r -= clusters[i].w; i++; } return i; };
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  const ease = (t: number) => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

  function layout() {
    const r = cv!.getBoundingClientRect();
    // Decorative canvas: 1x backing store. Measured: dpr 1.5 costs ~45% more janky scroll frames than no canvas; 1x matches no canvas.
    const dpr = 1;
    W = r.width; H = r.height;
    cv!.width = Math.round(W * dpr); cv!.height = Math.round(H * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    L = {
      doc: { x: W * .05, y: H * .24, w: W * .15, h: H * .46 },
      f0: W * .245, f1: W * .39, laser: W * .43, exit: W * .48, cy: H * .47,
      plot: { x: W * .56, y: H * .11, w: W * .39, h: H * .46 },
      slide: { x: W * .56, y: H * .655, w: W * .39, h: W * .39 * 9 / 16 },
    };
    L.lines = Array.from({ length: 9 }, (_, i) => L.doc.y + L.doc.h * (.16 + i * .085));
  }
  function target(k: number) {
    const c = clusters[k], p = L.plot;
    const nx = Math.min(.96, Math.max(.04, c.x + gauss() * c.sx));
    const ny = Math.min(.95, Math.max(.05, c.y + gauss() * c.sy));
    return { x: p.x + nx * p.w, y: p.y + ny * p.h, k };
  }
  function emit() {
    const line = L.lines[(Math.random() * L.lines.length) | 0];
    live.push({ x: L.doc.x + L.doc.w * (.25 + Math.random() * .6), y0: line, y: line, phase: 0, t: 0, len: 4 + Math.random() * 9 });
  }
  function step() {
    const speed = W / 520;
    for (let i = live.length - 1; i >= 0; i--) {
      const p = live[i];
      if (p.phase === 0) {
        p.x += speed * (p.x < L.f0 ? .9 : 1.25);
        const docRight = L.doc.x + L.doc.w;
        if (p.x > docRight) { const t = Math.min(1, (p.x - docRight) / (L.f1 - docRight)); p.y = lerp(p.y0, L.cy, ease(t)); }
        if (p.x >= L.laser) { p.phase = 1; p.flash = 1; glow = 1; p.tx = target(pick()); }
      } else if (p.phase === 1) {
        p.x += speed * 1.25; p.flash! *= .86;
        if (p.x >= L.exit) { p.phase = 2; p.t = 0; p.sx = p.x; p.sy = p.y; }
      } else {
        p.t += 1 / 46;
        const t = ease(Math.min(1, p.t));
        const cx = lerp(p.sx!, p.tx!.x, .55), cy = p.sy!;
        p.x = (1 - t) * (1 - t) * p.sx! + 2 * (1 - t) * t * cx + t * t * p.tx!.x;
        p.y = (1 - t) * (1 - t) * p.sy! + 2 * (1 - t) * t * cy + t * t * p.tx!.y;
        if (p.t >= 1) { settled.push({ ...p.tx!, a: 0 }); if (settled.length > MAX_SETTLED) settled.shift(); live.splice(i, 1); }
      }
    }
    glow *= .9;
    settled.forEach(s => { s.a = Math.min(1, s.a + .05); });
    const counts = [0, 0, 0]; settled.forEach(s => counts[s.k]++);
    const max = Math.max(1, ...counts);
    counts.forEach((n, i) => { bars[i] = lerp(bars[i], n / max, .05); });
  }
  function rrect(x: number, y: number, w: number, h: number, r: number) { ctx!.beginPath(); if ('roundRect' in ctx!) ctx!.roundRect(x, y, w, h, r); else ctx!.rect(x, y, w, h); }
  function draw() {
    const c = ctx!;
    c.clearRect(0, 0, W, H);
    const d = L.doc;
    rrect(d.x, d.y, d.w, d.h, 6); c.fillStyle = 'rgba(232,238,247,.04)'; c.fill(); c.strokeStyle = '#34496B'; c.lineWidth = 1; c.stroke();
    L.lines.forEach((y: number, i: number) => { c.fillStyle = i === 0 ? 'rgba(245,200,66,.75)' : 'rgba(245,200,66,.28)'; c.fillRect(d.x + d.w * .14, y - 1.5, d.w * (i === 0 ? .55 : i % 3 === 2 ? .5 : .72), 3); });
    c.strokeStyle = '#2C3F5F'; c.lineWidth = 1.2;
    [-1, 1].forEach(s => { c.beginPath(); c.moveTo(L.f0, L.cy + s * H * .2); c.bezierCurveTo(L.f0 + (L.f1 - L.f0) * .6, L.cy + s * H * .2, L.f1 - (L.f1 - L.f0) * .3, L.cy + s * H * .022, L.f1, L.cy + s * H * .022); c.lineTo(L.exit + W * .02, L.cy + s * H * .022); c.stroke(); });
    const g = c.createLinearGradient(0, L.cy - H * .14, 0, L.cy + H * .14);
    g.addColorStop(0, 'rgba(245,200,66,0)'); g.addColorStop(.5, `rgba(245,200,66,${.35 + glow * .5})`); g.addColorStop(1, 'rgba(245,200,66,0)');
    c.fillStyle = g; c.fillRect(L.laser - 1.5, L.cy - H * .14, 3, H * .28);
    c.beginPath(); c.arc(L.laser, L.cy, 10 + glow * 10, 0, Math.PI * 2); c.fillStyle = `rgba(245,200,66,${.05 + glow * .12})`; c.fill();
    const p = L.plot;
    c.strokeStyle = '#2C3F5F'; c.lineWidth = 1; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x, p.y + p.h); c.lineTo(p.x + p.w, p.y + p.h); c.stroke();
    c.fillStyle = '#4A5E7E'; for (let i = 1; i < 5; i++) { c.fillRect(p.x + p.w * i / 5, p.y + p.h, 1, 4); c.fillRect(p.x - 4, p.y + p.h * i / 5, 4, 1); }
    // Batched: settled dots share one path per cluster; only the few still fading in are drawn one by one.
    clusters.forEach((cl, k) => { c.globalAlpha = .85; c.fillStyle = cl.c; c.beginPath(); for (const s of settled) if (s.k === k && s.a >= 1) { c.moveTo(s.x + 1.7, s.y); c.arc(s.x, s.y, 1.7, 0, Math.PI * 2); } c.fill(); });
    for (const s of settled) if (s.a < 1) { c.globalAlpha = s.a * .85; c.fillStyle = clusters[s.k].c; c.beginPath(); c.arc(s.x, s.y, 1.7, 0, Math.PI * 2); c.fill(); }
    c.globalAlpha = 1;
    const c3 = clusters[2], gx = p.x + c3.x * p.w, gy = p.y + c3.y * p.h;
    c.setLineDash([4, 4]); c.strokeStyle = 'rgba(255,107,138,.8)'; c.lineWidth = 1.2;
    c.beginPath(); c.ellipse(gx, gy, p.w * .13, p.h * .17, -.3, 0, Math.PI * 2); c.stroke();
    const s = L.slide;
    c.strokeStyle = 'rgba(255,107,138,.35)'; c.beginPath(); c.moveTo(gx, gy + p.h * .17); c.lineTo(gx, s.y - 2); c.stroke(); c.setLineDash([]);
    const tt = (frame % 90) / 90; c.fillStyle = COL.coral; c.beginPath(); c.arc(gx, lerp(gy + p.h * .17, s.y - 2, tt), 2.2, 0, Math.PI * 2); c.fill();
    rrect(s.x, s.y, s.w, s.h, 6); c.fillStyle = '#F4F7FB'; c.globalAlpha = .96; c.fill(); c.globalAlpha = 1;
    c.fillStyle = '#13213A'; c.fillRect(s.x + s.w * .07, s.y + s.h * .14, s.w * .46, s.h * .07);
    c.fillStyle = '#A9B6C9'; c.fillRect(s.x + s.w * .07, s.y + s.h * .3, s.w * .3, s.h * .04); c.fillRect(s.x + s.w * .07, s.y + s.h * .4, s.w * .26, s.h * .04); c.fillRect(s.x + s.w * .07, s.y + s.h * .5, s.w * .28, s.h * .04);
    const bx = s.x + s.w * .5, bw = s.w * .1, base = s.y + s.h * .84, bh = s.h * .55;
    c.fillStyle = '#9AA8BD'; c.fillRect(bx - s.w * .02, base, s.w * .45, 1.2);
    clusters.forEach((cl, i) => { const h = Math.max(2, bars[i] * bh); c.fillStyle = cl.c; c.fillRect(bx + i * bw * 1.45, base - h, bw, h); });
    live.forEach(q => {
      if (q.phase === 0) { c.fillStyle = 'rgba(245,200,66,.85)'; c.fillRect(q.x - q.len, q.y - .9, q.len, 1.8); }
      else {
        const col = clusters[q.tx!.k].c;
        if (q.flash! > .05) { c.beginPath(); c.arc(q.x, q.y, 3 + q.flash! * 7, 0, Math.PI * 2); c.fillStyle = col + '33'; c.fill(); }
        c.fillStyle = col; c.beginPath(); c.arc(q.x, q.y, 2, 0, Math.PI * 2); c.fill();
      }
    });
  }
  function loop() {
    if (!running) return;
    frame++;
    if (frame % 3 === 0 && live.length < 140) emit();
    if (frame % 7 === 0) emit();
    step(); draw();
    raf = requestAnimationFrame(loop);
  }
  const prefill = (n: number) => { for (let i = 0; i < n; i++) settled.push({ ...target(pick()), a: 1 }); };
  function staticFrame() {
    prefill(380);
    const counts = [0, 0, 0]; settled.forEach(s => counts[s.k]++); const m = Math.max(...counts); counts.forEach((n, i) => bars[i] = n / m);
    for (let i = 0; i < 26; i++) { emit(); const q = live[live.length - 1]; q.x = lerp(L.doc.x + L.doc.w, L.laser - 4, i / 26); const t = Math.min(1, (q.x - L.doc.x - L.doc.w) / (L.f1 - L.doc.x - L.doc.w)); q.y = lerp(q.y0, L.cy, ease(Math.max(0, t))); }
    draw();
  }
  layout();
  if (reduced) { staticFrame(); addEventListener('resize', () => { layout(); settled.length = 0; live.length = 0; staticFrame(); }); return; }
  prefill(160);
  addEventListener('resize', () => { settled.length = 0; live.length = 0; layout(); prefill(160); });
  let visible = true;
  // Scrolling freezes the animation entirely (no simulation, no canvas commit) so the compositor keeps every frame;
  // it resumes from the same state once the page has been still for 180ms.
  let scrolling = false, settle = 0;
  const restart = () => { running = visible && !document.hidden && !scrolling; cancelAnimationFrame(raf); if (running) loop(); };
  addEventListener('scroll', () => {
    if (!scrolling) { scrolling = true; running = false; cancelAnimationFrame(raf); }
    clearTimeout(settle); settle = window.setTimeout(() => { scrolling = false; restart(); }, 180);
  }, { passive: true });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; restart(); }).observe(cv);
  document.addEventListener('visibilitychange', restart);
}

function initFlow(reduced: boolean) {
  const track = document.querySelector<HTMLElement>('[data-flow-track]');
  const stage = document.querySelector<HTMLElement>('[data-flow-stage]');
  const fill = document.querySelector<HTMLElement>('[data-rail-fill]');
  if (!track || !stage || !fill) return;
  const panes = [...document.querySelectorAll<HTMLElement>('[data-pane]')];
  const btns = [...document.querySelectorAll<HTMLButtonElement>('[data-goto]')];
  const colors = ['--amber', '--amber', '--cyan', '--violet', '--coral', '--merge'];
  const mq = matchMedia('(max-width: 900px)');
  const navH = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav')) || 68;
  let current = -1, trackTop = 0, span = 1, ticking = false;
  const activate = (i: number) => {
    if (i === current) return; current = i;
    panes.forEach((p, n) => p.classList.toggle('is-active', n === i));
    btns.forEach((b, n) => n === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'));
    stage.style.setProperty('--c', `var(${colors[i]})`);
  };
  // Layout is read only here, never inside the scroll handler.
  const measure = () => {
    trackTop = track.getBoundingClientRect().top + scrollY;
    span = Math.max(1, track.offsetHeight - (innerHeight - navH()));
    fill.style.height = `${Math.max(0, (fill.parentElement?.querySelector('ol')?.offsetHeight ?? 20) - 20)}px`;
  };
  const update = () => {
    ticking = false;
    if (mq.matches) return;
    const p = Math.min(1, Math.max(0, (scrollY - trackTop) / span));
    activate(Math.min(panes.length - 1, Math.floor(p * panes.length)));
    fill.style.transform = `scaleY(${p})`;
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  btns.forEach(b => b.addEventListener('click', () => {
    measure();
    const i = +(b.dataset.goto ?? 0);
    scrollTo({ top: trackTop + span * (i + .5) / panes.length, behavior: reduced ? 'auto' : 'smooth' });
  }));
  const mobileIO = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('is-active')), { threshold: .25 });
  const setMode = () => {
    if (mq.matches) { panes.forEach(p => { p.classList.remove('is-active'); mobileIO.observe(p); }); current = -1; }
    else { mobileIO.disconnect(); current = -1; measure(); update(); }
  };
  mq.addEventListener('change', setMode);
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { measure(); onScroll(); });
  // Images and fonts above the track shift its position; re-measure when the page size changes.
  new ResizeObserver(() => { measure(); onScroll(); }).observe(document.body);
  setMode();
}
