// Render every animated layer at master resolution. Units are 1920 x 1080.
import { canvas, c, icon, txt, box, line, group, spot, ease, smooth, clamp, W, H } from '../stage.mjs';
import { makeHelix } from '../../../src/lib/helix.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
import { once } from 'node:events';
import { createRequire } from 'node:module';
const { createCanvas, loadImage } = createRequire(import.meta.url)('@napi-rs/canvas');
const helix = makeHelix(createCanvas);
const ink = '#0c1f3e',
  muted = '#4f6280',
  blue = '#2155de',
  teal = '#008883',
  paper = '#ffffff',
  rule = '#d6e2f3';
const ui = (s, x, y, n = 36, col = ink, w = 500, align = 'left') => txt(s, x, y, n, col, w, align);
const center = (s, x, y, n = 36, col = ink, w = 500) => ui(s, x, y, n, col, w, 'center');
const media = 'public/media/workbench-v3/';
const root = 'artifacts/v3/';
const figures = JSON.parse(readFileSync('src/data/platform-catalog.json', 'utf8')).modules.filter(
  (m) => m.preview_image,
);
const ids = [
  'FigureYa101PCA',
  'FigureYa121MethCGIcluster',
  'FigureYa116supervisedCluster',
  'FigureYa103coAbundant',
  'FigureYa10chromosomeV2_update',
  'FigureYa132alteration',
];
const pics = await Promise.all(
  ids.map((id) => loadImage('public' + figures.find((m) => m.module_id === id).preview_image)),
);
const cues = readFileSync(media + 'mul.vtt', 'utf8')
  .trim()
  .split('\n\n')
  .slice(1)
  .map((v) => {
    const [range, zh, en] = v.split('\n'),
      [a, b] = range.split(' --> ').map((n) => Number(n.slice(6)));
    return { a, b, zh, en };
  });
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
function rise(t, x, y, draw, d = 0.46) {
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
function backdrop(t, dark = false) {
  const bg = c.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, dark ? '#03122d' : '#fdfefe');
  bg.addColorStop(1, dark ? '#102b73' : '#d8e9ff');
  box(0, 0, W, H, bg);
  const haze = c.createRadialGradient(1390 + Math.sin(t * 1.3) * 340, 300, 0, 1430, 320, 940);
  haze.addColorStop(0, dark ? '#1250cf88' : '#89dfff4d');
  haze.addColorStop(1, '#318dff00');
  box(0, 0, W, H, haze);
}
function chapter(label, n, dark = false) {
  const color = dark ? '#d2eaff' : muted;
  c.drawImage(icon, 89, 63, 53, 53);
  ui('ZeroWall Science', 152, 89, 32, dark ? paper : ink, 700);
  ui(label + '     /     0' + n, 1820, 90, 28, color, 550, 'right');
}
function open(t) {
  backdrop(t);
  group(821 - 36 * t, -80 + 30 * t, 1.6 - 0.102 * t, 1, () => helix(c, 3 * t + 0.28, -0.04 * t));
  const fade = c.createLinearGradient(0, 694, 0, 933);
  fade.addColorStop(0, '#eef6ff00');
  fade.addColorStop(1, '#e9f4ff');
  box(0, 694, W, H - 694, fade);
  rise(t + 0.06, 124, 274, () => {
    c.drawImage(icon, -9, -38, 79, 79);
    ui('ZeroWall Science', 88, 0, 55, ink, 700);
  });
  rise(t - 0.04, 120, 446, () => ui('医学与生命科学', 0, 0, 103, ink, 700));
  rise(t - 0.14, 120, 597, () => ui('AI 科研工作台', 0, 0, 120, blue, 700));
}
function library(t) {
  backdrop(t);
  chapter('文献检索', 1);
  rise(t, 960, 252, () => center('向你的文献库提问', 0, 0, 82, ink, 650));
  rise(t + 0.05, 960, 557, () => {
    card(-684, -177, 1368, 354, 42);
    ['文献库', '本地 PDF', '项目文件'].forEach((label, i) => {
      const x = -625 + i * 240;
      const k = t > 0.46 && i === 0;
      box(x, -125, 212, 68, k ? blue : '#eff5ff', 16);
      center(label, x + 106, -92, 34, k ? 'white' : blue, 600);
    });
    const text = '这些研究采用了哪些分析方法？';
    const chars = text.slice(0, Math.ceil(text.length * clamp((t - 0.56) / 0.94)));
    ui(chars, -617, 49, 55, ink, 550);
    const pos = c.measureText(chars).width - 606;
    if (t < 1.8) line(pos, 13, pos, 82, blue, 4);
    const s = t > 1.84;
    spot(565, 71, 55, s ? '#139a94' : blue);
    line(565, 95, 565, 47, paper, 7);
    line(565, 46, 543, 69, paper, 7);
    line(565, 46, 587, 69, paper, 7);
  });
  const a = ease((t - 0.14) / 0.36),
    b = smooth((t - 1.38) / 0.47);
  if (t > 0.14)
    pointer(
      672 - 174 * a + 1052 * b,
      635 - 148 * a + 153 * b - 140 * Math.sin(Math.PI * b),
      b > 0.7 ? t - 1.85 : t - 0.47,
    );
}
function article(t, x, y, i, accent) {
  const k = ease((t - 0.12 * i) / 0.48);
  group(
    x,
    y + (1 - k) * 84,
    1,
    k,
    () => {
      card(-206, -212, 412, 424, 18);
      ui('PDF', -165, -154, 26, accent, 700);
      ui('0' + (i + 1), 160, -154, 27, muted, 600, 'right');
      line(-170, -111, 170, -111, rule, 2);
      ui('研究方法', -161, -53, 39, ink, 650);
      for (let j = 0; j < 4; j++) {
        const w = [313, 273, 305, 187][(j + i) % 4];
        box(-164, 2 + 42 * j, w, 14, '#d2dff2', 7);
        if (j === i)
          box(-173, -5 + j * 42, (w + 20) * ease((t - 0.55 - 0.12 * i) / 0.48), 28, accent + '78', 6);
      }
    },
    (i - 1) * (0.14 - 0.12 * k),
  );
}
function compare(t) {
  backdrop(t + 2);
  chapter('文献对照', 1);
  rise(t, 960, 224, () => center('多篇对照，定位方法差异', 0, 0, 70, ink, 650));
  const zoom = smooth((t - 1.67) / 0.49);
  for (let i = 0; i < 3; i++)
    article(t, 960 + (i - 1) * (466 + zoom * 340), 553 + zoom * 28, i, [blue, teal, '#724de1'][i]);
  if (t > 1.35) pointer(1390 - 375 * ease((t - 1.35) / 0.46), 735 - 118 * ease((t - 1.35) / 0.46), t - 1.82);
}
function verify(t) {
  backdrop(t);
  chapter('原文核对', 1);
  group(610, 474, 1 + 0.024 * t, 1, () => {
    card(-412, -302, 824, 604, 24);
    ui('原文', -345, -217, 50, ink, 650);
    ui('PDF', 341, -217, 31, blue, 650, 'right');
    for (let j = 0; j < 8; j++) {
      const w = [530, 673, 600, 640, 420, 602, 650, 280][j];
      box(-340, -130 + 48 * j, w, 16, '#d6e3f5', 7);
      if (j === 2 || j === 3)
        box(-352, -140 + 48 * j, (w + 25) * ease((t - 0.1 * j) / 0.4), 36, '#0cd5b861', 6);
    }
  });
  const progress = ease((t - 0.38) / 0.63);
  line(930, 471, 930 + 305 * progress, 471, blue, 4);
  spot(930, 471, 12, blue);
  if (progress > 0.1) spot(930 + 305 * progress, 471, 10, blue);
  rise(t - 0.33, 1272, 393, () => {
    ui('引用与出处', 0, 0, 70, ink, 700);
    ui('回看原始段落', 0, 109, 42, muted);
  });
}
function connect(t) {
  backdrop(t, true);
  chapter('数据库检索', 2, true);
  // Move the signals along the same cubic curves as the database links.
  const sources = [['GEO', '基因表达'], ['NHANES', '健康调查'], ['FAERS', '不良事件']];
  const phase = t * 0.83;
  group(960, 470, 0.96 + 0.025 * t, 1, () => {
    sources.forEach(([name, detail], i) => {
      const y = (i - 1) * 210;
      const k = ease((t - 0.07 * i) / 0.45);
      const start = -437, bend = -284, end = -238;
      c.save();
      c.globalAlpha = k;
      c.beginPath();
      c.moveTo(start, y);
      c.bezierCurveTo(bend, y, bend, 0, end, 0);
      c.lineWidth = 3;
      c.strokeStyle = '#9ddfff99';
      c.stroke();
      const u = (phase + (2 - i) / 3) % 1, v = 1 - u;
      spot(start * v ** 3 + 3 * bend * v * u + end * u ** 3, y * v * v * (1 + 2 * u), 9, '#8ef8ff');
      c.restore();
      rise(t - 0.07 * i, -640, y, () => {
        box(-203, -80, 406, 160, '#11306e', 26, '#6eb9ff99', 2);
        center(name, 0, -22, 52, paper, 650);
        center(detail, 0, 36, 35, '#b2dcff');
      });
    });
    line(238, 0, 416, 0, '#9ddfff99', 3);
    spot(238 + 178 * ((phase * 3) % 1), 0, 10, '#8ef8ff');
    rise(t - 0.1, 0, 0, () => {
      box(-238, -150, 476, 300, paper, 40);
      c.drawImage(icon, -71, -104, 142, 142);
      center('zerowallrmcp', 0, 79, 57, ink, 650);
    });
    rise(t - 0.22, 632, 0, () => {
      box(-216, -150, 432, 300, '#14439b', 40, '#99dfff', 2);
      center('远程运行 R', 0, -29, 58, paper, 650);
      center('统计分析与绘图', 0, 53, 37, '#bcecff');
    });
  });
}
function analysis(t) {
  backdrop(t, true);
  chapter('专业计算', 3, true);
  center('选择分析方法', 960, 149, 54, paper, 600);
  const names = [
    ['远程 R', '统计与数据分析'],
    ['OmicVerse', '单细胞与空间组学'],
    ['CellGemma', '细胞状态预测'],
  ];
  for (let i = 0; i < 3; i++) {
    const k = ease((t - 0.16 * i) / 0.57);
    group(419 + 541 * i, 501 + (1 - k) * 64, 1, k, () => {
      box(-253, -243, 506, 486, '#102d67', 35, '#719dff9c', 2);
      const glow = clamp((t - 0.28 * i) / 0.65);
      group(0, -67, 1, glow, () => {
        if (i === 0)
          for (let j = 0; j < 9; j++) {
            const h = (75 + 57 * Math.sin(0.86 * j + 1.3 * t) + Math.abs(5 - j) * 15) * k;
            box(-135 + 31 * j, 80 - h, 22, h, j < 5 ? '#47d7f1' : '#719dff', 8);
          }
        if (i === 1)
          for (let j = 0; j < 300; j++) {
            const a = j * 2.4 + t * 0.43,
              r = Math.sqrt(j) * 5.1;
            spot(
              Math.cos(a) * r + 47 * ((j % 3) - 1),
              Math.sin(a) * r + 19 * Math.cos((j % 3) * 3),
              3.7,
              ['#68b2ff', '#84fce5', '#a9a4ff'][j % 3],
            );
          }
        if (i === 2)
          for (let j = 0; j < 38; j++) {
            const a = j * 0.064 + 2 * t;
            c.beginPath();
            c.ellipse(0, 0, 102, 33 + 6 * Math.cos(j * 0.4 + t), a, 0, Math.PI * 2);
            c.strokeStyle = j % 2 ? '#69ddff80' : '#6a85ed9c';
            c.lineWidth = 1.5;
            c.stroke();
          }
      });
      center(names[i][0], 0, 102, 54, paper, 650);
      center(names[i][1], 0, 174, 38, '#b2dcff', 500);
    });
  }
}
function gallery(t) {
  backdrop(t);
  chapter('科学绘图', 4);
  rise(t, 960, 229, () => center('从 300 多个案例中选择图表', 0, 0, 74, ink, 650));
  const scroll = ease(t / 1.9);
  for (let i = 0; i < 6; i++) {
    const x = 960 + (i - 0.25 - scroll * 2.75) * 555;
    if (x < -300 || x > 2220) continue;
    const k = Math.max(0, 1 - Math.abs(x - 960) / 550);
    group(x, 558, 0.86 + k * 0.14, 1, () => {
      card(-261, -215, 522, 430, 24);
      still(-231, -191, 462, 382, pics[i]);
    });
  }
  if (t > 1.75) {
    const click = ease((t - 1.75) / 0.64);
    pointer(1470 - 458 * click, 798 - 155 * click, t - 2.43);
  }
}
function report(t) {
  backdrop(t);
  chapter('写作与汇报', 5);
  rise(t, 606, 471, () => {
    card(-353, -323, 706, 646, 25);
    ui('研究报告', -287, -248, 52, ink, 650);
    ui('方法', -282, -142, 34, blue, 650);
    for (let i = 0; i < 3; i++)
      box(-282, -81 + 35 * i, [555, 512, 372][i] * ease((t - 0.18 * i) / 0.46), 13, rule, 6);
    rise(t - 0.42, 0, 153, () => {
      still(-244, -128, 235, 247, pics[3]);
      still(0, -119, 266, 235, pics[0]);
    });
  });
  rise(t - 0.14, 1085, 298, () => ui('从图表到文稿', 0, 0, 79, ink, 680));
  ['引用项目文件', '起草方法与结果', '整理汇报提纲'].forEach((s, i) =>
    rise(t - 0.35 - i * 0.32, 1118, 438 + 102 * i, () => {
      spot(0, 0, 25, teal);
      line(-12, -1, -3, 10, paper, 4);
      line(-3, 10, 13, -9, paper, 4);
      ui(s, 55, 0, 44, muted);
    }),
  );
}
function trace(t) {
  backdrop(t);
  chapter('研究记录', 6);
  rise(t, 960, 263, () => center('每一步，都能回看', 0, 0, 82, ink, 680));
  const labels = ['项目文件', '分析参数', '任务日志', '图表报告'];
  labels.forEach((s, i) => {
    const x = 303 + i * 438,
      k = ease((t - i * 0.25) / 0.52);
    if (i) line(x - 404, 521, x - 404 + 404 * k, 521, blue, 4);
    group(x, 521, k, k, () => {
      spot(0, 0, 56, blue);
      center('0' + (i + 1), 0, 1, 39, paper, 650);
      center(s, 0, 136, 49, ink, 600);
    });
  });
}
function end(t) {
  backdrop(t);
  const k = ease(t / 0.55);
  group(960, 422 + 60 * (1 - k), 0.97 + 0.03 * k, k, () => {
    c.drawImage(icon, -109, -243, 218, 218);
    center('ZeroWall Science', 0, 64, 118, ink, 700);
    center('医学与生命科学 AI 科研工作台', 0, 202, 53, blue, 600);
  });
  rise(t - 0.36, 960, 770, () => center('zerowallscience.org', 0, 0, 40, muted, 550));
}
const shots = [
  [0, open],
  [2.08, library],
  [4.36, compare],
  [6.56, verify],
  [8.61, connect],
  [11.08, analysis],
  [13.92, gallery],
  [17.02, report],
  [19.78, trace],
  [22, end],
];
function frame(t, burn) {
  const n = shots.findLastIndex(([s]) => t >= s),
    [start, draw] = shots[n];
  c.save();
  c.lineCap = 'round';
  c.imageSmoothingQuality = 'high';
  draw(t - start);
  // Light transition through the quick cuts between chapters.
  if (n > 0 && t - start < 0.135)
    box(0, 0, W, H, 'rgba(224,239,255,' + (1 - (t - start) / 0.135) * 0.21 + ')');
  if (burn) {
    const cue = cues.find((q) => q.a <= t && q.b > t);
    if (cue?.en) {
      const dark = t >= 8.61 && t < 13.92;
      center(cue.zh, 960, 903, 52, dark ? 'white' : ink, 600);
      center(cue.en, 960, 971, 38, dark ? '#d8eeff' : muted, 500);
    }
  }
  c.restore();
}
if (process.argv[2] === 'movie') {
  for (let i = 0; i < 750; i++) {
    frame(i / 30, process.env.BURN === '1');
    if (!process.stdout.write(Buffer.from(canvas.data()))) await once(process.stdout, 'drain');
  }
} else
  for (const t of [1.3, 3.7, 5.8, 7.82, 10.3, 12.6, 15.9, 19.1, 21.21, 23.8]) {
    frame(t, true);
    writeFileSync(root + 'review/frame' + t + '.jpg', canvas.toBuffer('image/jpeg', 93));
  }
