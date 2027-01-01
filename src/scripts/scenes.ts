import { makeMaterials, makeHelix } from '../lib/helix.mjs';
import { drawScene } from '../lib/illustrations.mjs';
import { canAnimate } from './navigation';

function makeCanvas(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

const materials = makeMaterials(makeCanvas);
const helix = makeHelix(makeCanvas, materials);
const active = new Set<HTMLCanvasElement>();
const renderers = new Map<HTMLCanvasElement, (dt: number) => void>();
let raf = 0,
  prev = 0;

function animate(now: number) {
  raf = requestAnimationFrame(animate);
  if (now - prev < 32) return;
  const dt = Math.min(0.055, (now - prev) / 1000);
  prev = now;
  for (const canvas of active) renderers.get(canvas)!(dt);
}
function sync() {
  const run = canAnimate() && !document.hidden && !document.querySelector('dialog[open]');
  for (const canvas of renderers.keys())
    canvas.parentElement!.classList.toggle('at-rest', !run || !active.has(canvas));
  if (run && active.size) {
    if (!raf) raf = requestAnimationFrame(animate);
  } else if (raf) {
    cancelAnimationFrame(raf);
    raf = 0;
  }
}
const visibility = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting } of entries) {
    const canvas = target as HTMLCanvasElement;
    if (isIntersecting) {
      active.add(canvas);
      renderers.get(canvas)!(0);
    } else active.delete(canvas);
  }
  sync();
});
for (const canvas of document.querySelectorAll<HTMLCanvasElement>('canvas[data-scene]')) {
  const ctx = canvas.getContext('2d');
  if (!ctx) continue;
  const scene = canvas.dataset.scene!;
  const w = canvas.width,
    h = canvas.height;
  const steps = canvas.closest<HTMLElement>('.cg-visual');
  let t = 0,
    angle = 0,
    target = 0,
    step = 0;
  const draw = (dt: number) => {
    if (!canvas.clientWidth) return;
    const width = Math.round(canvas.clientWidth * Math.min(window.devicePixelRatio || 1, 2.5));
    if (canvas.width !== width) {
      canvas.width = width;
      canvas.height = Math.round((width * h) / w);
    }
    ctx.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
    ctx.clearRect(0, 0, w, h);
    t += dt;
    const next = Number(steps?.dataset.step || 0);
    step += (next - step) * (dt ? 0.12 : 1);
    angle += (target - angle) * (dt ? 0.09 : 0);
    if (scene === 'helix') helix(ctx, t, angle * 0.066);
    else drawScene(ctx, materials, scene, t, angle, step);
  };
  renderers.set(canvas, draw);
  visibility.observe(canvas);
  new ResizeObserver(() => {
    if (active.has(canvas)) draw(0);
  }).observe(canvas);
  if (steps) {
    const flow = steps.querySelector<HTMLElement>('[data-stages]')!;
    const labels = flow.querySelectorAll('strong');
    const stages: string[][] = JSON.parse(flow.dataset.stages!);
    new MutationObserver(() => {
      const row = stages[Number(steps.dataset.step)];
      labels.forEach((label, i) => {
        label.textContent = row[i];
      });
      canvas.parentElement!.setAttribute('aria-label', row.join(' → '));
      if (!raf && active.has(canvas)) draw(0);
    }).observe(steps, { attributes: true, attributeFilter: ['data-step'] });
  }
  const area = scene === 'helix' ? canvas.closest('section')! : canvas;
  area.addEventListener('pointermove', (e) => {
    const event = e as PointerEvent;
    if (event.pointerType !== 'mouse') return;
    const rect = area.getBoundingClientRect();
    target = (2 * (event.clientX - rect.left)) / rect.width - 1;
  });
  area.addEventListener('pointerleave', () => {
    target = 0;
  });
}
new MutationObserver(sync).observe(document.body, {
  subtree: true,
  attributes: true,
  attributeFilter: ['open'],
});
document.addEventListener('visibilitychange', sync);
document.addEventListener('motionchange', sync);
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', sync);
