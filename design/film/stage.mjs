// Deterministic 3-D point camera and motion-graphics layers, rendered offline.
import { createRequire } from 'node:module';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
const require = createRequire(import.meta.url);
const { createCanvas, loadImage, GlobalFonts } = require('@napi-rs/canvas');
export const W = 1920,
  H = 1080,
  PI = Math.PI,
  tau = PI * 2;
const assets = '/System/Library/AssetsV2';
if (existsSync(assets)) {
  const f = readdirSync(assets).find((x) => x.includes('MobileAsset_Font'));
  if (f)
    for (const id of readdirSync(assets + '/' + f)) {
      const font = assets + '/' + f + '/' + id + '/AssetData/PingFang.ttc';
      if (existsSync(font)) GlobalFonts.registerFromPath(font, 'PingFang SC');
    }
}
const density=Number(process.env.FILM_PIXEL_RATIO || 1);
export const canvas = createCanvas(Math.round(W*density), Math.round(H*density)),
  c = canvas.getContext('2d');
c.scale(density,density);
export const mint = '#7cf9e3',
  blue = '#73b7ff',
  snow = '#f4fbff',
  ice = '#b1cbdc',
  gold = '#ffc690';
export const clamp = (x) => Math.min(1, Math.max(0, x));
export const smooth = (x) => ((x = clamp(x)), x * x * (3 - 2 * x));
export const ease = (x) => 1 - (1 - clamp(x)) ** 4;
export function group(x, y, s, alpha, draw, rot = 0) {
  if (alpha <= 0) return;
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  c.scale(s, s);
  c.globalAlpha *= clamp(alpha);
  draw();
  c.restore();
}
export function txt(str, x, y, sz, col = snow, weight = 500, align = 'left', family) {
  c.font = weight + ' ' + sz + 'px ' + (family || '"Helvetica Neue","PingFang SC","Heiti SC"');
  c.fillStyle = col;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillText(str, x, y);
}
export function box(x, y, w, h, fill, r = 0, stroke, lineWidth = 1) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = lineWidth;
    c.stroke();
  }
}
export function line(x, y, u, v, color, width = 1) {
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(u, v);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}
export function spot(x, y, r, col) {
  c.fillStyle = col;
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.fill();
}
export function glow(x, y, r, col) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col);
  g.addColorStop(1, col.slice(0, 7) + '00');
  c.fillStyle = g;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
}
const rand = (() => {
  let a = 19761431;
  return () => (a = (Math.imul(1664525, a) + 1013904223) >>> 0) / 4294967296;
})();
const sprites = [];
for (const col of ['#44ecfa', '#8bf8da', '#508aff', '#fec582', '#e6ffff']) {
  const tile = createCanvas(64, 64),
    s = tile.getContext('2d');
  const l = s.createRadialGradient(32, 32, 0, 32, 32, 32);
  [
    [0, '#ffffff'],
    [0.09, col],
    [0.22, col + 'bb'],
    [0.35, col + '44'],
    [0.68, col + '14'],
    [1, col + '00'],
  ].forEach(([x, k]) => l.addColorStop(x, k));
  s.fillStyle = l;
  s.fillRect(0, 0, 64, 64);
  sprites.push(tile);
}
function spark(x, y, r, i, a) {
  if (a <= 0.01 || x < -r || x > W + r || y < -r || y > H + r) return;
  c.globalAlpha = clamp(a);
  c.drawImage(sprites[i], x - r, y - r, 2 * r, 2 * r);
}
const dust = Array.from({ length: 730 }, () => [
  rand() * W,
  rand() * H,
  rand(),
  rand() * tau,
  rand() < 0.15 ? 3 : 0,
]);
export function space(t, intensity = 1) {
  c.fillStyle = '#030d1b';
  c.fillRect(0, 0, W, H);
  glow(1320 + 220 * Math.cos(t), 340, 1140, '#1149748f');
  glow(430, 900 + 125 * Math.sin(t), 950, '#017d863d');
  c.save();
  c.globalCompositeOperation = 'lighter';
  for (const [x, y, a, b, i] of dust) {
    const p = t + b;
    spark(
      x + (a * 38 + 12) * Math.cos(p),
      y + 48 * Math.sin(p),
      a ** 6 * 15 + 2,
      i,
      (0.15 + 0.19 * a + 0.12 * Math.cos(p * 2)) * intensity,
    );
  }
  c.restore();
}
// A plasma membrane and an inner body built from rings on deformed spheres.
// The projected camera, Depth-of-field sprites and caustic filaments share one phase.
export function cell(x, y, R, p, alpha = 1) {
  c.save();
  c.globalCompositeOperation = 'lighter';
  const tilt = 0.26 + 0.13 * Math.sin(p),
    ct = Math.cos(tilt),
    st = Math.sin(tilt);
  c.globalAlpha = alpha;
  glow(x, y, R * 1.58, '#0586bb61');
  glow(x - R * 0.09, y + R * 0.08, 0.47 * R, '#ff70438a');
  for (let shell = 0; shell < 2; shell++) {
    const count = shell ? 44 : 98,
      points = shell ? 74 : 136;
    const rr = R * (shell ? 0.335 : 1),
      angle = p * (shell ? -1 : 1);
    for (let i = 0; i < count; i++) {
      const a = (tau * i) / count;
      const sx = Math.sin(a),
        cz = Math.cos(a);
      c.beginPath();
      for (let j = 0; j <= points; j++) {
        const b = PI * (j / points - 0.5),
          sy = Math.sin(b),
          cb = Math.cos(b);
        const swell =
          0.059 * Math.sin(4 * a + 2 * b + angle) * cb +
          0.051 * Math.cos(b * 7 - angle + 2 * sx) +
          0.022 * Math.cos(b * 14 + 3 * a + angle) * cb +
          0.019 * Math.sin(12 * a + 5 * b - angle * 2) * cb;
        const r = (1 + swell) * rr;
        const z = cz * cb * r,
          dx = sx * cb * r,
          dy = sy * r;
        const d = 1 / (1 - z / (4 * R));
        const px = x + (dx * ct - dy * st) * d - (shell ? 0.09 * R : 0),
          py = y + (dx * st + dy * ct) * d + (shell ? 0.08 * R : 0);
        const edge = 1 - Math.min(1, Math.abs(cz * cb - 0.23));
        const shine = 0.54 + 0.46 * Math.cos(a * 5 + 2 * b + angle * 2);
        const lum = (0.075 + edge ** 5 * 0.67) * (0.3 + shine);
        const rDot = (R / 405) * (shell ? 4.3 : 3.6) * (1 + shine);
        if (j > 0 && j < points && ((j + i) % 2 === 0 || edge > 0.91)) {
          spark(px, py, rDot, shell ? 3 : i % 5 === 0 ? 2 : edge > 0.96 ? 1 : 0, lum * alpha);
        }
        if (j === 0) c.moveTo(px, py);
        else c.lineTo(px, py);
      }
      c.globalAlpha = (shell ? 0.15 : 0.06 + 0.14 * (1 - Math.abs(cz)) ** 4) * alpha;
      c.lineWidth = R / 415;
      c.strokeStyle = shell ? gold : i % 3 === 0 ? blue : mint;
      c.stroke();
    }
  }
  // Surface filaments and larger suspended points along a rippling equator.
  for (let k = 0; k < 18; k++) {
    c.beginPath();
    for (let j = 0; j <= 280; j++) {
      const a = (j / 280) * tau;
      const r =
        R *
        (1 +
          (0.02 * k) / 18 +
          0.062 * Math.sin(5 * a + p) +
          0.033 * Math.sin(8 * a + 2 * p + k / 8) +
          0.024 * Math.sin(19 * a + k / 4 - p));
      const u = x + Math.cos(a) * r,
        v = y + Math.sin(a) * r;
      if (!j) c.moveTo(u, v);
      else c.lineTo(u, v);
      if ((j + 5 * k) % 31 === 0) spark(u, v, k % 3 === 0 ? 19 : 8, k % 4 === 0 ? 4 : 0, 0.78 * alpha);
    }
    c.strokeStyle = k % 2 ? mint : blue;
    c.lineWidth = 1.45;
    c.globalAlpha = alpha * 0.16;
    c.stroke();
  }
  c.restore();
}
export function ribbons(p, y = 530, slope = -0.16, amount = 1) {
  c.save();
  c.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 30; k++) {
    c.beginPath();
    for (let j = 0; j <= 132; j++) {
      const x = j * 15 - 30,
        phase = x / 370 - p + k * 0.029;
      const py =
        y +
        (x - 960) * slope +
        Math.sin(phase) * 105 +
        Math.sin(x / 175 + p + k * 0.07) * 42 +
        Math.cos(x / 421 + k * 0.13 + p) * 82;
      if (j) c.lineTo(x, py);
      else c.moveTo(x, py);
      if ((j * 3 + k) % 7 === 0) spark(x, py, k % 3 === 0 ? 8 : 5, k % 5 === 0 ? 3 : 0, amount * 0.65);
    }
    c.globalAlpha = amount * (0.055 + 0.04 * Math.cos(k));
    c.lineWidth = k % 6 === 0 ? 1.8 : 1;
    c.strokeStyle = k % 3 ? mint : blue;
    c.stroke();
  }
  c.restore();
}
export function helix(p, alpha = 1) {
  const nuclei = [];
  for (let i = -110; i <= 110; i++) {
    const a = i * 0.063 + p;
    const point = (b, f = 1) => {
      const z = 320 * Math.cos(b) * f;
      const d = 2200 / (2160 - z);
      const x = 12 * i,
        y = Math.sin(b) * 278 * f;
      return [960 + (x * 0.93 + y * 0.36) * d, 540 + (y * 0.93 - x * 0.36) * d, d];
    };
    if (i % 4 === 0) {
      const [x, y] = point(a),
        [u, v] = point(a + PI);
      line(x, y, u, v, '#83e7ff33', 2);
      for (let k = 1; k < 15; k++) nuclei.push([...point(a, 1 - k / 7.5), k % 3 ? 2 : 3, 8]);
    }
    for (let n = 0; n < 2; n++) nuclei.push([...point(a + n * PI), n ? 1 : 0, 24]);
  }
  c.save();
  c.globalCompositeOperation = 'lighter';
  for (const [x, y, z, i, r] of nuclei.sort((a, b) => a[2] - b[2]))
    spark(x, y, r * z ** 3, i, (z - 0.64) * 2 * alpha);
  c.restore();
}
export const icon = await loadImage('public/assets/v2/zerowall-icon.png');
export const cohort = readFileSync('design/film/example_cohort.csv', 'utf8')
  .trim()
  .split(/\r?\n/)
  .slice(1)
  .map((s) => s.split(','));
export const ids = [...new Set(cohort.map((r) => r[0]))];
export const series = ids.map((id) =>
  cohort.filter((r) => r[0] === id).map((r) => (r[4] ? Number(r[4]) : null)),
);
export const colors = [mint, blue, '#e6b8ff', gold, '#49cce2', '#dbe9ad'];
export function chart(progress = 1, focus = 0, labels = true) {
  const X = (i) => 112 + i * 121,
    Y = (t) => 58 + 86 * (38 - t);
  txt('体温  /  °C', 43, 12, 21, ice);
  for (let i = 0; i < 5; i++) {
    let v = 38 - i;
    line(110, Y(v), 1080, Y(v), '#9addff33', 1.2);
    txt(String(v), 85, Y(v), 21, ice, 400, 'right');
  }
  for (let i = 0; i < 9; i++) txt(String(i - 1), X(i), 445, 22, ice, 400, 'center');
  txt('观测日', 1080, 485, 21, ice, 400, 'right');
  for (let k = 5; k >= 0; k--) {
    c.save();
    c.globalAlpha *= k ? 1 - 0.84 * focus : 1;
    const amount = progress * 8,
      row = series[k];
    for (let j = 0; j < row.length && j <= amount; j++) {
      if (row[j] === null) continue;
      const x = X(j),
        y = Y(row[j]),
        s = clamp(amount - j);
      if (j < 8 && row[j + 1] !== null)
        line(x, y, x + 121 * s, y + (Y(row[j + 1]) - y) * s, colors[k], k === 0 ? 5 : 3);
      spot(x, y, k === 0 ? 7 : 4, colors[k]);
    }
    if (labels) {
      spot(130 + k * 147, 490, 6, colors[k]);
      txt(ids[k], 148 + k * 147, 490, 20, colors[k], 500);
    }
    c.restore();
  }
  if (focus > 0)
    group(0, 0, 1, focus, () => {
      box(X(7) - 45, 42, 204, 370, '#f8b57314', 12, '#f8b57377');
      txt('缺测', X(7) + 56, 222, 29, gold, 600, 'center');
      txt('34.47', X(6), Y(34.47) - 36, 25, mint, 600, 'center');
    });
}
