import { canvas, c, icon, txt, box, line, group, spot, ease, smooth, clamp, W, H } from '../stage.mjs';
import { makeHelix, makeMaterials } from '../../../src/lib/helix.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
import { once } from 'node:events';
import { createRequire } from 'node:module';
import { cues, seconds, shots } from './timeline.mjs';
import { drawScene } from '../../../src/lib/illustrations.mjs';
// Render every animated layer at master resolution. Units are 1920 x 1080.
const { createCanvas, loadImage } = createRequire(import.meta.url)('@napi-rs/canvas');
const materials = makeMaterials(createCanvas);
const helix = makeHelix(createCanvas, materials);
const ink = '#0c1f3e',
  muted = '#4f6280',
  blue = '#2155de',
  paper = '#ffffff',
  rule = '#d6e2f3';
const ui = (s, x, y, n = 36, col = ink, w = 500, align = 'left') => txt(s, x, y, n, col, w, align);
const center = (s, x, y, n = 36, col = ink, w = 500) => ui(s, x, y, n, col, w, 'center');
const root = 'artifacts/research8/';
const spread = JSON.parse(readFileSync(root + 'assets/spread.json'));
const archiveRoot = 'artifacts/minute7/';
const study = JSON.parse(readFileSync(root + 'assets/study.json', 'utf8'));
const catalog = JSON.parse(readFileSync('src/data/platform-catalog.json', 'utf8')).modules;
const plotPath = (id) => 'public' + catalog.find((m) => m.module_id === id).preview_image;
const path = {
  ...Object.fromEntries('figure'.split(' ').map((k) => [k, root + 'assets/' + k + '.png'])),
  ...Object.fromEntries(
    'choice quiet single refs ask blank skills find0 find code code0 caption cell'
      .split(' ')
      .map((k) => [k, archiveRoot + 'shots/' + k + '.png']),
  ),
  report0: archiveRoot + 'assets/report0.png',
  tools: 'public/assets/docs/zerowall-mcp-06-9.1.14.png',
  connect: 'public/assets/docs/zerowall-mcp-04-9.1.14.png',

  heat: plotPath('FigureYa103coAbundant'),
  roc: plotPath('FigureYa102multipanelROC'),
};
const art = Object.fromEntries(
  await Promise.all(Object.entries(path).map(async ([k, p]) => [k, await loadImage(p)])),
);
function still(x, y, w, h, image) {
  const s = Math.min(w / image.width, h / image.height);
  const a = image.width * s,
    b = image.height * s;
  c.drawImage(image, x + (w - a) * 0.5, y + (h - b) * 0.5, a, b);
}
function card(x, y, w, h, r = 30, fill = paper) {
  c.save();
  c.shadowColor = '#0c42941e';
  c.shadowOffsetY = 20;
  c.shadowBlur = 42;
  box(x, y, w, h, fill, r);
  c.restore();
  box(x, y, w, h, null, r, '#afc7e76b', 1.7);
}
function rise(t, x, y, draw, d = 0.29) {
  const k = ease(t / d);
  group(x, y + 65 * (1 - k), 0.97 + k * 0.03, k, draw);
}
function pointer(x, y, t) {
  const p = smooth(t / 0.26);
  group(x, y, 1 - 0.16 * Math.sin(p * Math.PI), 1, () => {
    if (t > 0 && t < 0.3) {
      c.globalAlpha = 0.26 * (1 - p);
      spot(0, 0, 15 + p * 75, blue);
      c.globalAlpha = 1;
    }
    const tip = [
      [0, 0],
      [5, 60],
      [20, 43],
      [33, 69],
      [47, 62],
      [33, 36],
      [57, 34],
    ];
    c.beginPath();
    tip.forEach(([a, b]) => c.lineTo(a, b));
    c.closePath();
    c.lineJoin = 'round';
    c.lineWidth = 5;
    c.strokeStyle = 'white';
    c.stroke();
    c.fillStyle = ink;
    c.fill();
  });
}

function backdrop(t) {
  const bg = c.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#ffffff');
  bg.addColorStop(0.5, '#f4f9ff');
  bg.addColorStop(1, '#e0edff');
  box(0, 0, W, H, bg);
  const haze = c.createRadialGradient(1440 + Math.sin(t) * 230, 330, 0, 1480, 370, 920);
  haze.addColorStop(0, '#96eaff47');
  haze.addColorStop(1, '#88cbff00');
  box(0, 0, W, H, haze);
}
function visual(name, x, y, scale, t) {
  group(x, y, scale, 1, () => {
    c.translate(-320, -152);
    drawScene(c, materials, name, t * 1.68, 0.22 * Math.sin(t), 0);
  });
}

// A crop is defined in the reference viewport, then sampled at the original retina resolution.
function cut(img, ref, sx, sy, sw, sh, x, y, w, h = (w * sh) / sw, r = 20) {
  const ratio = img.width / ref;
  c.save();
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.clip();
  c.drawImage(img, sx * ratio, sy * ratio, sw * ratio, sh * ratio, x, y, w, h);
  c.restore();
}
function layer(k, ref, src, x, y, w, zoom = 1) {
  const h = (w * src[3]) / src[2];
  group(x, y, zoom, 1, () => {
    card(-w / 2, -h / 2, w, h, 24);
    cut(art[k], ref, ...src, -w / 2, -h / 2, w, h, 24);
  });
}
const interp = (a, b, k) => a + (b - a) * k;
const step = (t, a, b) => smooth((t - a) / (b - a));
const accent = '#0e807e';
function outline(x, y, w, h, alpha = 1, color = blue) {
  group(x, y, 1, alpha, () => {
    box(0, 0, w, h, color + '09', 18, color, 4);
  });
}
function header(title, t) {
  c.drawImage(icon, 87, 56, 53, 53);
  ui('ZeroWall Science', 155, 82, 32, ink, 660);
  ui(title, 1827, 81, 31, muted, 540, 'right');
  line(775, 83, 1145, 83, '#cddff8', 5);
  const x = 775 + (370 * t) / seconds;
  line(775, 83, x, 83, blue, 5);
  spot(x, 83, 6.5, blue);
}
function words(t, x, y, lines, small, size = 78) {
  lines.forEach((s, i) =>
    rise(t + 0.11 - i * 0.1, x, y + i * 109, () => ui(s, 0, 0, size, i === 0 ? ink : blue, 680), 0.43),
  );
  if (small) rise(t - 0.14, x + 3, y + lines.length * 109 + 42, () => ui(small, 0, 0, 38, muted, 510), 0.38);
}
function product(t) {
  const zoom = step(t, 0.12, 1.65);
  const p = step(t, 1.6, 2.98);
  const x = interp(960, 665, zoom);
  const y = interp(470, 428, zoom);
  const w = interp(1135, 2190, zoom);
  const h = (art.quiet.height / art.quiet.width) * w;
  const top = y - h / 2;
  const left = x - w / 2;
  const px = (u) => left + (u * w) / 1280;
  const py = (v) => top + (v * w) / 1280;
  c.save();
  c.beginPath();
  c.roundRect(70, 66, 1780, 751, 32);
  c.clip();
  layer('quiet', 1280, [0, 0, 1280, (1280 * h) / w], x, y, w);
  outline(px(783), py(288), (349 * w) / 1280, (74 * w) / 1280, step(t, 2.82, 3.15));
  pointer(px(717 + 232 * p), py(489 - 156 * p), t - 3.05);
  c.restore();
}
function project(t) {
  const second = step(t, 0.96, 1.42);
  const first = step(t, -0.12, 0.43);
  const u = step(t, 2, 2.43);

  group(960, 310, 1, 1, () => {
    center('课题记录与样本分组表', 0, -96, 63, ink, 660);
  });
  const screen = (key, op) =>
    group(0, 0, 1, op, () =>
      layer(key, 1280, [400, key === 'ask' ? 330 : 405, 755, 244], 960, 555, 1470, 1 + 0.012 * t),
    );
  screen(u > 0.5 ? 'ask' : second > 0.5 ? 'refs' : first > 0.45 ? 'single' : 'blank', 1);
  let x = 515 + 477 * second;
  group(x, 492, 1, first * (1 - u), () => outline(-230, -74, 459, 144, 0.9));
  pointer(x + 61, 576 + 34 * Math.sin(second * Math.PI), t - 1.45);
}
function literature(t) {
  const k = step(t, 1.33, 1.74);
  group(0, -9 * k, 1, k < 0.5 ? 1 : 0, () => {
    center('用 DOI 定位论文', 960, 211, 65, ink, 660);
    layer(t < 0.72 ? 'find0' : 'find', 1280, [397, 340, 764, 240], 960, 544, 1540, 1 + 0.014 * t);
    line(394, 529, 394 + 380 * step(t, 0.12, 0.71), 529, blue, 4);
  });
  group(0, 15 * (1 - k), 1, k >= 0.5 ? 1 : 0, () => {
    visual('literature', 1484, 446, 1.94, t * 0.62);
    ui('Europe PMC', 117, 224, 45, blue, 650);
    [
      'Dynamic EBF1 occupancy directs',
      'sequential epigenetic and transcriptional',
      'events in B-cell programming.',
    ].forEach((s, i) => rise(t - 1.45 - i * 0.07, 113, 336 + i * 71, () => ui(s, 0, 0, 52, ink, 640)));
    ui('Li R et al.    ·    Genes & Development    ·    2018', 117, 616, 37, muted);
    ui('10.1101/gad.309583.117', 117, 695, 39, blue, 600);
  });
}
function legend(t) {
  group(633, 457, 1 + 0.008 * t, 1, () => {
    card(-506, -313, 1012, 629);
    still(-491, -303, 982, 606, art.figure);
    const q = step(t, 1.38, 1.98);
    outline(186, interp(-30, -199, q), interp(179, 271, q), interp(208, 127, q), step(t, 0.06, 0.43));
    pointer(297, interp(113, -100, q), t - 2.07);
  });
  rise(t + 0.08, 1252, 250, () => ui('颜色对应时间点', 0, 0, 58, ink, 650));
  for (const [i, color] of ['#6ab99a', '#f08b66', '#818abb', '#df7fa6'].entries())
    rise(t - 0.02 * i, 1278 + i * 79, 354, () => spot(0, 0, 21, color));
  const b = step(t, 1.15, 1.7);
  group(1256, 502, 1, b, () => {
    spot(20, 0, 17, blue);
    ui('第一次重复', 79, 0, 50, ink, 590);
    c.fillStyle = blue;
    c.beginPath();
    c.moveTo(20, 84);
    c.lineTo(43, 123);
    c.lineTo(-3, 123);
    c.fill();
    ui('第二次重复', 79, 105, 50, blue, 630);
  });
  ui('Li et al.    Genes & Development    32, 96–111 (2018)', 151, 803, 26, muted);
}
function inputs(t) {
  words(t, 111, 280, ['核对样本编号', '检查分组'], 'GSE125184   /   公开表达矩阵', 76);
  const count = Math.round(29 * ease(t / 0.9));
  ui(count + ' 个样本', 115, 697, 49, blue, 660);
  line(383, 668, 383, 719, rule, 3);
  ui('9 个分组', 438, 697, 49, ink, 640);
  group(1284, 468, 1 + 0.004 * t, 1, () => {
    card(-520, -320, 1040, 640);
    for (const [i, s] of ['样本编号', '分组', '重复'].entries())
      ui(s, [-430, 60, 318][i], -237, 39, muted, 560);
    const sel = 2.0 + step(t, 1.15, 2.2) * 2;
    study.samples.slice(0, 5).forEach((s, i) => {
      const y = -137 + i * 91;
      line(-446, y - 50, 443, y - 50, rule, 2);
      const alpha = clamp(1 - Math.abs(sel - i)) * step(t, 0.55, 1.1);
      group(0, 0, 1, alpha, () => box(-452, y - 43, 904, 86, '#e4f3ff', 11));
      rise(t + 0.1 - i * 0.046, -429, y, () => {
        ui(s.id, 0, 0, 42, ink, 600);
        ui(s.group, 489, 0, 40, i < 3 ? blue : accent, 640);
        ui(String(s.repeat), 778, 0, 43, ink, 570);
      });
    });
  });
}
function tools(t) {
  const k = step(t, 1.64, 1.85);
  group(0, -9 * k, 1, k < 0.5 ? 1 : 0, () => {
    words(t, 108, 306, ['选择模型', '设定分析任务'], '在同一个项目中切换模型', 71);
    layer('choice', 1280, [682, 392, 385, 163], 1307, 453, 944, 1 + 0.016 * t);
    pointer(1600 - 154 * step(t, 0.16, 1.1), 536 - 132 * step(t, 0.16, 1.1), t - 1.16);
  });
  group(0, 15 * (1 - k), 1, k >= 0.5 ? 1 : 0, () => {
    center('用自然语言说明分析需求', 960, 203, 64, ink, 660);
    layer(t < 2.32 ? 'code0' : 'code', 1280, [398, 360, 764, 216], 960, 533, 1520, 1 + 0.014 * (t - 1.68));
    pointer(1577, 638, -1);
  });
}
function compute(t) {
  const k = step(t, 1.63, 2.02);
  group(0, -9 * k, 1, k < 0.5 ? 1 : 0, () => {
    words(t, 113, 249, ['本地 Python', '或自有服务器'], '选择代码运行环境', 72);

    // Two actual entries in the documented desktop settings sidebar.
    layer('connect', 512, [49, 179, 70, 105], 1443, 452, 405, 1 + 0.02 * t);
    const s = step(t, 0.81, 0.95);
    outline(1251, 208 + 414 * s, 388, 97, 0.96 * (1 - Math.sin(Math.PI * s)));
  });
  group(0, 15 * (1 - k), 1, k >= 0.5 ? 1 : 0, () => {
    visual('data', 1423, 453, 2.23, t);
    ui('本地运行', 114, 236, 74, ink, 660);
    card(110, 337, 914, 270, 24);
    ['x = x - x.mean(axis=0)', 'u, s, _ = np.linalg.svd(x,', '    full_matrices=False)'].forEach((s, i) =>
      txt(s, 159, 400 + i * 68, 46, i === 0 ? ink : blue, 540, 'left', 'Menlo'),
    );
    rise(t - 2.28, 120, 709, () => ui('29 个样本   ×   12,003 个特征', 0, 0, 43, accent, 600));
  });
}

function remote(t) {
  const k = step(t, 1.07, 1.44);
  group(0, -9 * k, 1, k < 0.5 ? 1 : 0, () => {
    words(t, 103, 305, ['远程运行 R', '检索公共数据'], 'zerowallrmcp   /   工具目录', 72);
    layer('connect', 512, [146, 197, 74, 25], 1318, 452, 839, 1 + 0.023 * t);
  });
  group(0, 15 * (1 - k), 1, k >= 0.5 ? 1 : 0, () => {
    center('从 GEO 工具目录查找绘图方法', 960, 186, 61, ink, 650);
    layer('tools', 512, [175, 143, 271, 89], 960, 524, 1476, 1 + 0.015 * t);
    const y = 428 + 140 * step(t, 1.65, 2.82);
    pointer(916, y, t - 2.82);
  });
}
function sources(t) {
  for (const [i, [name, tag, detail]] of [
    ['omics', 'GEO', '基因表达'],
    ['surface', 'NHANES', '健康调查'],
    ['molecule', 'FAERS', '药物安全报告'],
  ].entries()) {
    const x = 394 + 568 * i;
    const k = 1 - step(Math.abs(t - (0.68 + 1.4 * i)), 0.08, 0.82);
    group(x, 395, 1 + 0.072 * k, 1, () => {
      visual(name, 0, 0, 1.7, t * 0.83 + 0.55 * i);
      center(tag, 0, 260, 56, blue, 670);
      center(detail, 0, 342, 43, ink, 550);
    });
  }
}
function cells(t) {
  const k = step(t, 1.13, 2.77);
  group(1355, 436, 2.01 + 0.055 * Math.sin(t * 2), 1, () => {
    c.translate(-320, -152);
    drawScene(c, materials, 'cell', t * 1.36, 0.14 * Math.sin(t), k);
  });
  rise(t + 0.12, 107, 252, () => ui('CellGemma', 0, 0, 94, ink, 700));
  rise(t, 110, 393, () => ui('预测细胞状态变化', 0, 0, 68, blue, 645));
  group(110, 494, 1, 1, () => {
    layer('cell', 262, [0, 76, 259, 64], 376, 95, 754);
    const x = 6 + 377 * step(t, 0.53, 1.13);
    line(x, 95, x + 334, 95, blue, 4.5);
  });
  ui('计算预测，仍需验证', 111, 764, 38, muted, 550);
}
const palette = [
  '#2155de',
  '#13a68b',
  '#7e60d9',
  '#ed8040',
  '#cd4787',
  '#1a809e',
  '#628727',
  '#a96b22',
  '#567287',
];
const groups = [...new Set(study.samples.map((s) => s.group))];
function scatter(i, t, x, y, w, h) {
  const a = study.runs[i],
    axis = a.variance;
  const scale = w / 800;
  const pts = a.points,
    xx = pts.map((p) => p[0]),
    yy = pts.map((p) => p[1]);
  const range = (list, v) => (v - Math.min(...list)) / (Math.max(...list) - Math.min(...list));
  group(x, y, scale, 1, () => {
    const bottom = h / scale;
    for (let j = 0; j <= 4; j++) line(0, (j * bottom) / 4, 800, (j * bottom) / 4, '#d7e5f5', 2);
    for (let j = 0; j <= 8; j++) line(j * 100, 0, j * 100, bottom, '#d7e5f5', 2);
    ui('PC2   ' + axis[1].toFixed(1) + '%', 0, -42, 33, muted, 600);
    ui('PC1   ' + axis[0].toFixed(1) + '%', 800, bottom + 49, 33, muted, 600, 'right');
    pts.forEach(([px, py], j) => {
      const k = ease((t - j * 0.017) / 0.689);
      const ox = 23 + range(xx, px) * 752,
        oy = bottom - 21 - range(yy, py) * (bottom - 42);
      const u = interp(400, ox, k),
        v = interp(bottom / 2, oy, k);
      const color = palette[groups.indexOf(study.samples[j].group)];
      if (k > 0) {
        spot(u, v, 16 * k, '#ffffffdc');
        spot(u, v, 13 * k, color + 'ed');
      }
    });
  });
}
function charts(t) {
  const k = step(t, 1.29, 1.72);
  group(0, -9 * k, 1, k < 0.5 ? 1 : 0, () => {
    center('选择科研图表', 960, 207, 65, ink, 670);
    for (const [i, [image, label]] of [
      [art.heat, '相关性热图'],
      [art.figure, '主成分分析'],
      [art.roc, 'ROC 曲线'],
    ].entries()) {
      const a = i === 1 ? step(t, 0.22, 0.84) : 0;
      group(389 + 572 * i, 565 - a * 23, 0.966 + 0.063 * a, 1, () => {
        card(-264, -221, 528, 442);
        still(-236, -194, 472, 291, image);
        center(label, 0, 162, 43, i === 1 ? blue : ink, 650);
        outline(-264, -221, 528, 442, a);
      });
    }
    pointer(500 + 573 * step(t, 0.05, 0.89), 683 - 37 * Math.sin(t * 2), t - 0.89);
  });
  group(0, 15 * (1 - k), 1, k >= 0.5 ? 1 : 0, () => {
    words(t - 1.53, 111, 293, ['主成分分析', '29 个样本'], 'GSE125184   /   仅中心化', 77);
    groups.forEach((s, i) => {
      const x = 119 + (i % 3) * 200,
        y = 640 + Math.floor(i / 3) * 62;
      spot(x + 12, y, 11, palette[i]);
      ui(s, x + 37, y, 33, ink, 565);
    });
    card(785, 151, 1032, 649, 26);
    scatter(0, t - 1.55, 864, 261, 879, 421);
  });
}
function compare(t) {
  for (let i of [0, 1]) {
    const x = 110 + i * 869,
      r = study.runs[i];
    const v = step(t, i * 0.32, i * 0.32 + 0.38);
    group(x, 168 + (1 - v) * 60, 1, v, () => {
      card(0, 0, 814, 533);
      ui(i ? '再按特征标准化' : '仅中心化', 60, 70, 48, ink, 650);
      scatter(i, t + 0.5, 65, 169, 684, 269);
      line(60, 115, 743, 115, rule, 2.3);
      const focus = step(t, 0.89 + i * 0.48, 1.33 + i * 0.48);
      outline(545, 455, 216, 55, focus);
      ui('scale = ' + (i ? 'True' : 'False'), 555, 71, 29, accent, 550);
      rise(t - 1.82 - i * 0.11, 405, 601, () => center(r.file, 0, 0, 34, muted, 545));
    });
  }
  const u = step(t, 1.54, 2.32);
  pointer(764 + 869 * u, 664 - 68 * Math.sin(u * Math.PI), t - 2.27);
}
function report(t) {
  const k = step(t, 0.92, 1.32);
  group(0, -9 * k, 1, k < 0.5 ? 1 : 0, () => {
    center('起草图注，注明出处', 960, 219, 62, ink, 650);
    layer('caption', 1280, [403, 355, 755, 213], 960, 538, 1519, 1 + 0.02 * t);
  });
  group(0, 15 * (1 - k), 1, k >= 0.5 ? 1 : 0, () => {
    const slide = step(t, 1.65, 2.67);
    layer('report0', 400, [13, 14 + 144 * slide, 376, 162], 960, 465, 1512, 1 + 0.01 * t);
    pointer(1529 - 542 * slide, 402 + 120 * slide, t - 2.79);
  });
}
function ending(t) {
  const k = ease(t / 0.57);
  group(960, 467 + 62 * (1 - k), 0.948 + 0.052 * k, k, () => {
    c.drawImage(icon, -106, -264, 212, 212);
    center('ZeroWall Science', 0, 62, 113, ink, 704);
    center('zerowallscience.org', 0, 205, 52, blue, 590);
  });
}

// Both plots use the same samples. The interpretation follows at 80 seconds.
const pc1 = study.runs.map((r) => r.variance[0]);
const fmt = (x) => x.toFixed(1) + '%';
function question(t) {
  const cut = step(t, 1.65, 2.08);
  group(0, -40 * cut, 1, 1 - cut, () => {
    group(1000 - 66 * t, -143 + 31 * t, 1.51, 1, () => helix(c, 2.8 * t + 0.6, -0.09 * t));
    const fade = c.createLinearGradient(0, 640, 0, 870);
    fade.addColorStop(0, '#edf5ff00');
    fade.addColorStop(1, '#edf5ff');
    box(0, 640, W, H - 600, fade);
    c.drawImage(icon, 112, 156, 118, 118);
    ui('ZeroWall Science', 107, 385, 113, ink, 710);
    ui('医学与生命科学 AI 科研工作台', 113, 522, 58, blue, 630);
    rise(t + 0.04, 115, 685, () => {
      line(0, 0, 64, 0, accent, 5);
      ui('GSE125184    /    29 个样本', 92, 0, 37, muted, 535);
    });
  });
  group(0, 64 * (1 - cut), 1, cut, () => {
    header('GSE125184', t);
    center('同一批样本，为什么结果不同？', 960, 220, 72, ink, 660);
    for (const i of [0, 1]) {
      const k = ease((t - 1.72 - i * 0.24) / 0.64);
      group(530 + i * 856, 552 + 40 * (1 - k), 0.96 + 0.04 * k, k, () => {
        card(-401, -223, 802, 446, 30);
        scatter(i, (t - 1.73 - i * 0.24) * 1.46, -330, -142, 660, 276);
        ui('分析 ' + (i + 1), -332, 176, 32, ink, 620);
      });
    }
  });
}
function search(t) {
  const p = step(t, 0.66, 1.28);
  center('从一篇论文追踪研究脉络', 960, 196, 62, ink, 675);
  layer('skills', 1280, [416, 214, 724, 179], 960, 464, 1450, 1 + 0.014 * t);
  pointer(667 + 388 * p, 398 - 47 * p, t - 1.34);
  const u = step(t, 1.37, 2.38);
  line(960 - 536 * u, 752, 960 + 536 * u, 752, '#91b8f7', 4);
  ['前期工作', '关键文献', '后续研究'].forEach((s, i) => {
    const k = i === 1 ? 1 : step(t, 1.8 + 0.24 * i, 2.33 + 0.24 * i);
    group(960 + (i - 1) * 557, 752, 1, k, () => {
      box(-163, -48, 326, 96, i === 1 ? blue : '#fff', 48);
      center(s, 0, 0, 42, i === 1 ? '#fff' : ink, 630);
    });
  });
}
function evidence(t) {
  visual('literature', 952, 428, 1.63, t * 0.62);
  const v = step(t, 0.1, 1.08);
  for (const i of [-1, 1]) {
    const x = 960 + i * 555,
      color = i === -1 ? blue : accent;
    line(960 + i * 240, 429, 960 + i * (240 + 175 * v), 429, color, 4);
    spot(960 + i * (240 + 175 * v), 429, 10, color);
    rise(t - (i === 1 ? 0.48 : 0.08), x, 345, () =>
      center(i === -1 ? '支持证据' : '相反证据', 0, 0, 62, color, 670),
    );
    rise(t - 0.55, x, 510, () =>
      center(i === -1 ? '适用于哪些人群？' : '方法有何不同？', 0, 0, 42, ink, 550),
    );
  }
  rise(t - 1.22, 960, 755, () => center('对照纳入标准、观察时间与结局定义', 0, 0, 49, ink, 610));
}
function ledger(t, x, y, w, rows, h = 114) {
  const size = h * rows.length + 74;
  group(x, y, 1, 1, () => {
    card(0, 0, w, size);
    const row = (rows.length - 1) * step(t, 0.63, 2.92);
    rows.forEach(([a, b], j) => {
      const dy = 37 + h * (j + 0.5);
      if (j) line(48, dy - h / 2, w - 48, dy - h / 2, rule, 2);
      const active = clamp(1 - Math.abs(j - row));
      group(0, 0, 1, active, () => box(25, dy - h / 2 + 4, w - 50, h - 8, '#edf4ff', 12));
      rise(t + 0.12 - 0.087 * j, 53, dy, () => {
        ui(a, 0, 0, 41, muted, 540);
        ui(b, w - 106, 0, 43, active > 0.5 ? blue : ink, 625, 'right');
      });
    });
  });
}
function survey(t) {
  visual('surface', 483, 434, 1.97, t * 0.63);
  ui('NHANES', 877, 221, 84, blue, 690);
  ui('跨周期合并前', 877, 330, 61, ink, 645);
  ledger(
    t,
    876,
    416,
    910,
    [
      ['调查周期', '可用年份'],
      ['变量字典', '定义与单位'],
      ['缺失编码', '拒答或未知'],
    ],
    102,
  );
}
function weights(t) {
  words(t, 115, 271, ['复杂抽样', '加权回归'], '以两年体检样本权重为例', 77);
  rise(t - 1.5, 115, 704, () => ui('线性回归    /    逻辑回归', 0, 0, 43, accent, 620));
  ledger(
    t,
    865,
    206,
    934,
    [
      ['体检权重', 'WTMEC2YR'],
      ['分层变量', 'SDMVSTRA'],
      ['初级抽样单元', 'SDMVPSU'],
    ],
    146,
  );
}
function signals(t) {
  visual('molecule', 1447, 443, 1.91, t * 0.67);
  ui('FAERS', 108, 219, 84, blue, 690);
  rise(t, 111, 334, () => ui('药物不良事件报告', 0, 0, 63, ink, 640));
  ledger(
    t,
    109,
    411,
    860,
    [
      ['筛选范围', '药物角色 · 时段'],
      ['结果比较', '报告信号的变化'],
    ],
    111,
  );
  rise(t - 1.25, 118, 777, () => ui('自发报告无法估算发生率', 0, 0, 41, muted, 550));
}
function counts(t) {
  const samples = study.samples;
  center('P1、P2 各有 4 个样本，其余各有 3 个', 960, 206, 59, ink, 650);
  groups.forEach((g, i) => {
    const arr = samples.filter((s) => s.group === g);
    const n = arr.length,
      x = 206 + i * 188;
    arr.forEach((s, j) => {
      const p = ease((t - 0.087 * i - 0.105 * j + 0.12) / 0.43);
      group(x, 645 - j * 105 + 20 * (1 - p), p, p, () => {
        spot(0, 0, 42, palette[i]);
        center('R' + s.repeat, 0, 0, 32, paper, 650);
      });
    });
    center(g, x, 757, 37, ink, 645);
    if (n === 4) outline(x - 80, 267, 160, 537, step(t, 1.63 + 0.2 * (i - 3), 2.13 + 0.2 * (i - 3)));
  });
}
function scaling(t) {
  words(t, 110, 260, ['保持 29 个样本', '只改变缩放方式'], '同一矩阵   /   12,003 个特征', 73);
  const v = step(t, 1.05, 2.23);
  const eq = (s, y, a) => group(0, 0, 1, a, () => txt(s, 115, y, 47, blue, 540, 'left', 'Menlo'));
  eq('x = x - x.mean(axis=0)', 630, 1);
  eq('x /= x.std(axis=0)', 711, step(t, 0.94, 1.23));
  card(880, 167, 928, 600);
  ui('各特征标准差的分位数', 940, 250, 48, ink, 650);
  spread.forEach((a, i) => {
    const b = interp(a, 1, v),
      y = 384 + i * 109;
    ui(['25%', '50%', '75%'][i], 943, y, 37, muted, 610);
    box(1060, y - 18, 526, 36, '#e8eff8', 12);
    box(1060, y - 18, 338 * b, 36, v > 0.67 ? accent : blue, 12);
    ui(b.toFixed(2), 1741, y, 40, ink, 625, 'right');
  });
  ui(v > 0.5 ? '标准化后' : '仅中心化', 939, 701, 34, muted, 550);
}
function variance(t) {
  center('第一主成分的方差解释率', 960, 211, 62, ink, 660);
  const max = 35;
  pc1.forEach((value, i) => {
    const y = 373 + i * 160;
    ui(i ? '标准化后' : '仅中心化', 128, y, 51, ink, 620);
    const w = (1000 * value) / max;
    box(430, y - 36, 1000, 72, '#dfeafb', 14);
    const v = ease((t - 0.3 * i + 0.03) / 1.39);
    if (v) box(430, y - 36, w * v, 72, i ? accent : blue, 14);
    rise(t - 0.41 - i * 0.31, 1516, y, () => ui(fmt(value), 0, 0, 77, i ? accent : blue, 690));
  });
  const mark = step(t, 1.27, 1.88);
  for (const v of pc1) line(430 + (1000 * v) / max, 628, 430 + (1000 * v) / max, 628 + 60 * mark, blue, 3);
  group(0, 0, 1, mark, () => {
    line(430 + (1000 * pc1[0]) / max, 659, 430 + (1000 * pc1[1]) / max, 659, blue, 3);
    ui('下降 ' + (pc1[0] - pc1[1]).toFixed(1) + ' 个百分点', 1448, 658, 40, blue, 640);
  });
  rise(t - 2.25, 960, 795, () => center('GSE125184   /   29 个样本', 0, 0, 39, muted, 570));
}
function interpret(t) {
  words(t, 106, 257, ['变化来自', '特征的相对权重'], '两次都保留了全部样本', 72);
  rise(t - 0.55, 110, 678, () => ui('29  /  29', 0, 0, 80, accent, 680));
  card(870, 177, 952, 579);
  const v = step(t, 1.32, 2.3);
  // The dots stand for actual samples, in original input order.
  study.samples.forEach((s, j) => {
    const x = 985 + (j % 6) * 147,
      y = 266 + Math.floor(j / 6) * 99;
    const k = step(t, 0.02 * j, 0.24 + 0.02 * j);
    spot(x, y, k * (28 + 6 * Math.sin(v * Math.PI)), palette[groups.indexOf(s.group)]);
    if (k > 0.95) center(String(j + 1), x, y, 26, paper, 620);
  });
}
function files(t) {
  center('两次分析共用同一份输入', 960, 203, 61, ink, 670);
  center('GSE125184_CCAB_RPKM_ExpMatrix.csv.gz', 960, 338, 45, blue, 600);
  const q = step(t, 0.18, 1.17);
  line(960, 393, 960, 453, blue, 4);
  line(960 - 430 * q, 453, 960 + 430 * q, 453, blue, 4);
  study.runs.forEach(({ file, variance, scale }, j) => {
    const x = 530 + j * 860;
    line(x, 453, x, 458 + 48 * q, blue, 4);
    rise(t - 0.65 - j * 0.24, x, 516, () => {
      card(-383, 0, 766, 246);
      center(file, 0, 71, 49, ink, 645);
      line(-322, 120, 322, 120, rule, 2);
      center(
        'scale = ' + (scale ? 'True' : 'False') + '      PC1   ' + fmt(variance[0]),
        0,
        180,
        40,
        j ? accent : blue,
        610,
      );
    });
  });
}
function audit(t) {
  const v = step(t, 1.05, 1.72);
  group(0, 0, 1, 1 - v, () => {
    layer('report0', 400, [18, 154, 362, 92], 960, 413, 1555, 1 + 0.01 * t);
    outline(1451, 365, 157, 94, step(t, 0.1, 0.45));
    pointer(1533, 453, t - 0.68);
    center('正文中的解释率来自哪次计算？', 960, 747, 55, ink, 640);
  });
  group(0, 20 * (1 - v), 1, v, () => {
    words(t - 1.26, 106, 249, ['方差解释率', '28.6%'], 'variance.csv   /   标准化后', 80);
    ui('GSE125184', 112, 691, 43, blue, 625);
    card(819, 164, 1004, 620);
    scatter(1, t - 0.91, 892, 267, 854, 403);
    outline(1524, 686, 254, 70, step(t, 2.05, 2.51));
  });
}
function citation(t) {
  words(t, 114, 245, ['核对引用', '返回原始文献'], '文内引文与参考文献逐一对应', 73);
  rise(t - 0.67, 114, 691, () => ui('Li et al.  (2018)', 0, 0, 49, blue, 630));
  ledger(
    t,
    840,
    195,
    953,
    [
      ['期刊', 'Genes & Development'],
      ['卷页', '32, 96–111'],
      ['PMID', '29440261'],
      ['DOI', '10.1101/gad.309583.117'],
    ],
    117,
  );
}
function reuse(t) {
  // Show the same crop in two views. This is a review illustration, not a finding about the paper.
  center('从相似区域回看整张图', 960, 199, 61, ink, 650);
  for (const j of [0, 1]) {
    const x = 537 + 845 * j;
    group(x, 497, 1, 1, () => {
      card(-364, -220, 728, 440);
      if (!j) {
        still(-339, -209, 678, 418, art.figure);
        outline(113, -172, 210, 286, step(t, 0.13, 0.61));
      } else {
        const z = 1 + 0.065 * step(t, 0.51, 2.34);
        group(0, 0, z, step(t, 0.31, 0.66), () => {
          cut(art.figure, 405, 270, 25, 126, 169, -138, -185, 276, 370, 8);
          outline(-144, -189, 288, 378, step(t, 0.65, 1.2), accent);
        });
      }
      center(j ? '同一图例局部放大' : '文献原图  ·  Li et al., 2018', 0, 286, 39, muted, 565);
    });
  }
  const m = step(t, 0.51, 1.46);
  pointer(785 + 685 * m, 490 - 85 * Math.sin(m * Math.PI), t - 1.51);
}
function archive(t) {
  visual('project', 472, 460, 1.99, t * 0.62);
  ui('可复核的研究档案', 866, 211, 62, ink, 670);
  ledger(
    t,
    866,
    307,
    943,
    [
      ['数据来源', 'GSE125184'],
      ['分析脚本', 'study.py'],
      ['依赖版本', 'requirements.txt'],
      ['结果与报告', 'CSV   /   DOCX'],
    ],
    102,
  );
}
function finale(t) {
  visual('models', 1440, 451, 1.96, t * 0.45);
  ui('ZeroWall Science', 105, 260, 83, ink, 675);
  rise(t - 0.08, 109, 391, () => ui('从研究问题到论文定稿', 0, 0, 66, blue, 640));
  const labels = ['教授 · 评估证据', '博士研究生 · 复现分析', '医学研究者 · 核查结论'];
  labels.forEach((s, i) =>
    rise(t - 0.32 - i * 0.35, 119, 546 + 83 * i, () => {
      spot(0, 0, 8, i === 1 ? accent : blue);
      ui(s, 33, 0, 43, ink, 575);
    }),
  );
}
const directors = {
  question,
  product,
  project,
  search,
  evidence,
  literature,
  legend,
  sources,
  survey,
  weights,
  signals,
  cells,
  remote,
  inputs,
  counts,
  tools,
  compute,
  charts,
  scaling,
  compare,
  variance,
  interpret,
  files,
  report,
  audit,
  citation,
  reuse,
  archive,
  finale,
  ending,
};
function frame(t, burn) {
  const i = shots.findLastIndex((s) => t >= s[0]);
  const [start, key, chapter] = shots[i],
    end = shots[i + 1]?.[0] ?? seconds;
  const u = t - start;
  c.save();
  c.lineCap = 'round';
  c.imageSmoothingQuality = 'high';
  backdrop(t * 0.38);
  if (chapter && key !== 'question') header(chapter, t);
  const enter = i ? step(u, -0.068, 0.135) : 1;
  const exit = key === 'ending' ? 1 : 1 - step(t, end - 0.118, end + 0.039);
  group(0, 15 * (1 - enter) - 9 * (1 - exit), 1, enter * exit, () => directors[key](u));
  const cue = cues[i];
  if (burn && cue && t >= cue.a && t < cue.b) {
    center(cue.zh, 960, 906, 51, ink, 625);
    center(cue.en, 960, 978, 39, muted, 525);
  }
  c.restore();
}
if (process.argv[2] === 'poster') {
  frame(0.85, false);
  writeFileSync(process.argv[3], canvas.toBuffer('image/webp', 94));
} else if (process.argv[2] === 'movie') {
  for (let i = 0; i < seconds * 30; i++) {
    frame(i / 30, process.env.BURN === '1');
    if (i % 150 === 0) console.error(i / 30 + ' seconds');
    if (!process.stdout.write(Buffer.from(canvas.data()))) await once(process.stdout, 'drain');
  }
} else {
  for (const [i, [start]] of shots.entries()) {
    const len = (shots[i + 1]?.[0] ?? seconds) - start;
    for (const [j, u] of [0.85, len / 2, len - 0.65].entries()) {
      frame(start + u, true);
      writeFileSync(root + 'frames/f' + i + '-' + j + '.jpg', canvas.toBuffer('image/jpeg', 94));
    }
  }
}
