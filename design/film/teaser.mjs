import { canvas, c, cell, space, ribbons, spot, tau } from './stage.mjs';
import { once } from 'node:events';
import { writeFileSync } from 'node:fs';

for (let i = 0; i < 192; i++) {
  const p = (i / 192) * tau,
    x = 1360 + 14 * Math.cos(p),
    y = 536 + 22 * Math.sin(p);
  space(p, 2);
  ribbons(p, 635, -0.18, 0.86);
  cell(x, y, 384 + 10 * Math.cos(p), p);
  for (let j = 0; j < 2; j++) {
    c.save();
    c.translate(x, y);
    c.rotate(-0.35 + 0.05 * Math.cos(p + j));
    const r = 522 + j * 48;
    for (let k = 0; k < 165; k++) {
      const a = (k / 165) * tau + p * (j ? 1 : -1);
      if (Math.sin(a) < 0 && Math.abs(Math.cos(a)) < 0.85) continue;
      const u = Math.cos(a) * r,
        v = Math.sin(a) * (172 + j * 8);
      spot(u, v, k % 41 === 0 ? 3 : 1.35, j ? '#a5c9fc66' : '#8cffe189');
    }
    c.restore();
  }
  if (i === 0) writeFileSync('artifacts/film/hero.png', canvas.toBuffer('image/png'));
  if (!process.stdout.write(Buffer.from(canvas.data()))) await once(process.stdout, 'drain');
}
