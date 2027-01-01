import { canvas, c, icon, txt, box, line, group, spot, ease, smooth, clamp, W, H } from '../stage.mjs';
import { makeHelix, makeMaterials } from '../../../src/lib/helix.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
import { once } from 'node:events';
import { createRequire } from 'node:module';
import { cues, seconds } from './timeline.mjs';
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
const root = 'artifacts/bright6/';
const keys = ['desk', 'query0', 'query', 'remote0', 'remote'];
const assets = Object.fromEntries(
  await Promise.all(
    keys.map(async (key) => [key, await loadImage('artifacts/narration/shots/' + key + '.png')]),
  ),
);
const catalog = JSON.parse(readFileSync('src/data/platform-catalog.json', 'utf8')).modules;
const pca = catalog.find((x) => x.module_id === 'FigureYa101PCA');
const reportHTML = readFileSync('public' + pca.preview_html, 'utf8');
const plot = await loadImage(
  Buffer.from(reportHTML.match(/<img[^>]*?src="data:image\/png;base64,([^"]+)"/)[1], 'base64'),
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

const chart = async (id) => loadImage('public' + catalog.find((m) => m.module_id === id).preview_image);
const [heat, roc, cover] = await Promise.all([
  chart('FigureYa103coAbundant'),
  chart('FigureYa102multipanelROC'),
  loadImage('public/assets/docs/image-generation-04-9.1.14.png'),
]);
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
function chapter(label, n) {
  c.drawImage(icon, 90, 55, 59, 59);
  ui('ZeroWall Science', 159, 84, 34, ink, 700);
  ui(label, 1810, 85, 33, muted, 560, 'right');
  for (let i = 0; i < 6; i++) box(780 + i * 63, 79, 48, 7, i < n ? blue : '#c2d5ef', 3.5);
}
function visual(name, x, y, scale, t) {
  group(x, y, scale, 1, () => {
    c.translate(-320, -152);
    drawScene(c, materials, name, t * 1.68, 0.22 * Math.sin(t), 0);
  });
}
function phrase(t, x, y, top, bottom, sub) {
  const sz = Math.min(82, 725 / Math.max(top.length, bottom.length));
  rise(t + 0.16, x, y, () => ui(top, 0, 0, sz, ink, 670));
  rise(t + 0.05, x, y + 120, () => ui(bottom, 0, 0, sz, blue, 670));
  rise(t - 0.08, x, y + 262, () => ui(sub, 0, 0, 39, muted, 510));
}
function detail(img, x, y, w, h, left, top, width, ratio = 2) {
  const height = (width * h) / w;
  card(left, top, width, height, 26);
  c.save();
  c.beginPath();
  c.roundRect(left, top, width, height, 26);
  c.clip();
  c.drawImage(img, x * ratio, y * ratio, w * ratio, h * ratio, left, top, width, height);
  c.restore();
}
const skills = await loadImage('public/assets/docs/skills-03-9.1.14.png');
function open(t) {
  backdrop(t);
  group(984 - 26 * t, -57 + 17 * t, 1.53 - 0.044 * t, 1, () => helix(c, 3.2 * t + 0.27, -0.04 * t));
  const fog = c.createLinearGradient(0, 681, 0, 933);
  fog.addColorStop(0, '#edf6ff00');
  fog.addColorStop(1, '#e9f4ff');
  box(0, 681, W, H - 681, fog);
  c.drawImage(icon, 110, 176, 111, 111);
  ui('ZeroWall Science', 109, 399, 108, ink, 700);
  rise(t - 0.03, 115, 550, () => ui('医学与生命科学 AI 科研工作台', 0, 0, 60, blue, 650));
  rise(t - 0.25, 118, 685, () => ui('检索文献　·　分析数据　·　绘图汇报', 0, 0, 39, muted));
}
function workspace(t) {
  backdrop(t);
  chapter('项目工作区', 1);
  const zoom = 1 + 0.042 * smooth(t / 1.18);
  group(960, 467, zoom, 1, () => detail(assets.desk, 393, 206, 765, 242, -815, -258, 1630));
  pointer(960 + 222 * Math.cos(t * 2.6), 525 - 126 * Math.sin(t * 2.6), -1);
}
function files(t) {
  backdrop(t);
  chapter('项目与会话', 1);
  phrase(t, 115, 307, '用 @ 引用文件', '继续上次对话', '对照论文、数据和上次的讨论');
  visual('project', 1345, 454, 2.33, t + 0.35);
}
function tools(t) {
  backdrop(t);
  chapter('模型与技能', 2);
  phrase(t, 115, 310, '切换模型', '用 / 调用技能', '复用文献整理和绘图流程');
  group(1310, 471, 1 + 0.03 * t, 1, () => {
    detail(skills, 160, 24, 320, 173, -502, -271, 1004, skills.width / 530);
    pointer(-55 + 158 * (1 - smooth(t / 0.9)), 105 - 250 * (1 - smooth(t / 0.96)), -1);
  });
}
function prompt(t, id, title, step) {
  backdrop(t);
  chapter(title, step);
  // The two lines are separate in-app captures. Do not animate a send or invent a reply.
  const img = assets[id + (t < 0.46 ? '0' : '')];
  const x = 389,
    y = 274,
    w = 776;
  const width = 1600,
    height = 626;
  const h = (w * height) / width;
  const zoom = 1 + 0.041 * smooth(t / 1.6);
  group(960, 480, zoom, 1, () => detail(img, x, y, w, h, -800, -310, width));
  const s = width / w;
  const k = ease((t - 0.08) / 0.54);
  group(960, 480, zoom, 1, () =>
    box(-800 + (434 - x) * s, -310 + (441 - y) * s, s * (id === 'query' ? 278 : 276) * k, 4, '#3366ef', 2),
  );
}
function read(t) {
  backdrop(t);
  chapter('文献精读', 3);
  ui('从 PDF 核对原始证据', 104, 249, 70, ink, 660);
  const lines = ['研究方法', '分组依据', '原图出处'];
  const values = ['主成分分析', '颜色与点形', '期刊与页码'];
  lines.forEach((title, i) => {
    rise(t + 0.08 - i * 0.11, 110, 395 + 112 * i, () => {
      ui(title, 0, 0, 42, muted);
      line(213, 0, 276, 0, '#a7bde6', 3);
      ui(values[i], 321, 0, 47, blue, 620);
    });
  });
  group(1320, 453, 1 + 0.023 * t, 1, () => {
    card(-456, -306, 912, 613);
    still(-450, -292, 900, 550, plot);
    center('Genes & Development   ·   32 (2), 96', 0, 251, 28, muted);
    pointer(163, -138 + 212 * smooth((t - 0.32) / 1.07), -0.5);
  });
}
function samples(t) {
  backdrop(t);
  chapter('数据分析', 4);
  rise(t + 0.14, 110, 311, () => ui('导入数据表', 0, 0, 78, ink, 700));
  rise(t + 0.02, 110, 443, () => ui('检查分组与缺失值', 0, 0, 72, blue, 660));
  rise(t - 0.14, 112, 600, () => {
    ui('RNA 测序   /   PCA 案例', 0, 0, 38, muted);
    ui('4 组样本，每组 2 个重复', 0, 70, 39, muted);
  });
  group(1298, 470, 1 + 0.012 * t, 1, () => {
    card(-493, -314, 986, 628);
    ui('样本分组', -414, -222, 38, muted);
    center('重复 1', 80, -222, 38, muted);
    center('重复 2', 330, -222, 38, muted);
    const palette = ['#50ac89', '#ed8255', '#8389bf', '#d96d9e'];
    ['0 hrs', '24 hrs', '72 hrs', 'pro-B'].forEach((name, i) => {
      const y = -110 + i * 110;
      line(-415, y - 55, 414, y - 55, rule, 2);
      rise(t - i * 0.062, -408, y, () => {
        ui(name, 0, 0, 49, ink, 600);
        spot(488, 0, 21, palette[i]);
        c.fillStyle = palette[i];
        c.beginPath();
        c.moveTo(738, -24);
        c.lineTo(762, 21);
        c.lineTo(714, 21);
        c.closePath();
        c.fill();
      });
    });
  });
}
function compute(t) {
  backdrop(t);
  chapter('计算环境', 4);
  phrase(t, 112, 303, '本地用 Python', '远程连 SSH', '用自己的电脑或服务器执行代码');
  visual('data', 1350, 456, 2.42, t + 0.45);
}
function sources(t) {
  backdrop(t);
  chapter('科研数据库', 4);
  [
    ['omics', 'GEO', '基因表达'],
    ['surface', 'NHANES', '健康调查'],
    ['molecule', 'FAERS', '药物安全'],
  ].forEach(([name, tag, detail], i) => {
    const x = 390 + 570 * i;
    group(x, 393, 1 + 0.031 * Math.sin(t * 2 + i), 1, () => {
      visual(name, 0, 0, 1.66, t + 0.5 * i);
      center(tag, 0, 280, 54, ink, 640);
      center(detail, 0, 355, 43, blue, 560);
    });
  });
}
function gallery(t) {
  backdrop(t);
  chapter('科研绘图', 5);
  center(catalog.length + ' 个绘图案例', 960, 195, 63, ink, 650);
  const cards = [
    [heat, '相关性热图'],
    [plot, 'PCA 散点图'],
    [roc, 'ROC 曲线'],
  ];
  const active = smooth((t - 0.65) / 0.68);
  cards.forEach(([img, label], i) => {
    const k = i === 0 ? 1 - active : i === 1 ? active : 0;
    group(389 + i * 571, 560 - k * 25, 0.977 + 0.047 * k, 1, () => {
      card(-268, -228, 536, 456, 26);
      group(0, 0, 1, k, () => box(-268, -228, 536, 456, null, 26, '#4679ed', 4));
      still(-237, -210, 474, 315, img);
      center(label, 0, 156, 41, ink, 620);
    });
  });
  pointer(540 + 510 * active, 697 + 27 * Math.sin(active * Math.PI), t - 1.32);
}
function trace(t) {
  backdrop(t);
  chapter('任务记录', 5);
  phrase(t, 114, 304, '核对参数与日志', '比对两次运行', '从结果文件回看分析过程');
  visual('figures', 1363, 442, 2.36, t + 0.4);
}
function coverArt(t) {
  backdrop(t);
  chapter('科研插图', 6);
  phrase(t, 110, 303, '生成封面插图', '再按需要修改', '用于论文配图和组会汇报');
  group(1330, 454, 1 + 0.024 * t, 1, () => {
    detail(cover, 155, 42, 226, 122, -471, -257, 942, cover.width / 454);
    rise(t - 0.11, -390, -100, () => ui('组会汇报', 0, 0, 35, blue, 620));
    rise(t - 0.21, -390, 5, () => ui('RNA 测序分析', 0, 0, 57, ink, 680));
    line(-390, 93, -293, 93, blue, 5);
  });
}
function report(t) {
  backdrop(t);
  chapter('研究报告示例', 6);
  group(960, 472, 1 + 0.011 * t, 1, () => {
    card(-804, -336, 1608, 672);
    ui('RNA 测序样本的主成分分析', -725, -236, 57, ink, 650);
    line(-725, -158, 725, -158, rule, 2);
    still(-742, -130, 633, 404, plot);
    ui('分析方法', -24, -64, 39, blue, 650);
    ui('对表达矩阵做主成分分析。', -24, 7, 40, ink);
    ui('图 1    样本在前两个主成分上的分布', -24, 115, 38, blue, 650);
    const n = 'PC1 和 PC2 分别解释 81% 和 13% 的变异。';
    ui(n.slice(0, Math.floor(clamp((t - 0.04) / 0.42) * n.length)), -24, 189, 36, ink);
    ui('原图   Genes & Development  32 (2), 96', -24, 268, 27, muted);
  });
}
function end(t) {
  backdrop(t);
  const k = ease(t / 0.44);
  group(960, 446 + 43 * (1 - k), 0.97 + 0.03 * k, k, () => {
    c.drawImage(icon, -100, -250, 200, 200);
    center('ZeroWall Science', 0, 53, 110, ink, 700);
    center('zerowallscience.org', 0, 184, 53, blue, 550);
    center(process.env.STUDIO_WAV ? '普通话旁白' : '普通话男声  ·  AI 合成旁白', 0, 336, 31, muted, 500);
  });
}
function slides(t) {
  backdrop(t);
  chapter('可编辑演示文稿  ·  示例', 6);
  group(960, 456, 0.989 + 0.011 * t, 1, () => {
    const k = smooth((t - 0.58) / 0.31);
    const slides = [
      ['01', '研究问题'],
      ['02', '分析方法'],
      ['03', '结果解读'],
    ];
    slides.forEach(([n, title], i) => {
      rise(t - 0.084 * i, -599, -202 + i * 222, () => {
        const on = i === 2 ? k : i === 0 ? 1 - k : 0;
        card(-181, -96, 362, 190, 17);
        group(0, 0, 1, on, () => box(-181, -96, 362, 190, null, 17, blue, 5));
        ui(n, -145, -47, 29, blue, 600);
        ui(title, -145, 23, 40, ink, 640);
      });
    });
    group(237, 19, 1, 1, () => {
      card(-580, -324, 1160, 648, 23);
      group(0, 0, 1, 1 - k, () => {
        box(-580, -324, 1160, 648, '#f7fcff', 23);
        ui('RNA 测序   /   组会汇报', -496, -216, 35, blue, 500);
        ui('不同分组的样本', -496, -45, 82, ink, 660);
        ui('在图上如何分布？', -496, 69, 82, ink, 660);
        line(-493, 219, -318, 219, '#6ce8fc', 6);
        for (let i = 0; i < 44; i++) {
          const a = i * 0.19 + t * 0.68;
          spot(396 + 99 * Math.cos(a), -234 + 11 * i, 8 + 4 * Math.sin(a), '#15abcf');
          spot(396 - 99 * Math.cos(a), -234 + 11 * i, 8 - 4 * Math.sin(a), '#739fff');
        }
      });
      group(0, 0, 1, k, () => {
        ui('样本在前两个主成分上的分布', -505, -229, 53, ink, 650);
        line(-501, -152, 499, -152, rule, 2);
        still(-508, -132, 573, 382, plot);
        ui('24 小时与 72 小时', 90, -35, 42, blue, 670);
        ui('两组样本在图上相邻', 90, 45, 39, ink, 600);
        ui('Genes & Development  32 (2), 96', 90, 186, 25, muted);
      });
    });
    pointer(-496, -121 + 407 * smooth((t - 0.15) / 0.49), t - 0.59);
  });
}
const shots = [
  [0, open],
  [1.56, workspace],
  [2.74, files],
  [4.09, tools],
  [5.33, (t) => prompt(t, 'query', '文献检索', 3)],
  [6.67, read],
  [8.84, samples],
  [10.6, compute],
  [12.56, (t) => prompt(t, 'remote', '远程 R 分析', 4)],
  [14.18, sources],
  [15.91, gallery],
  [18.25, trace],
  [19.67, report],
  [21.21, coverArt],
  [22.51, slides],
  [24.39, end],
];
function frame(t, burn) {
  const [start, draw] = shots.findLast(([s]) => t >= s);
  c.save();
  c.lineCap = 'round';
  c.imageSmoothingQuality = 'high';
  draw(t - start);
  if (burn) {
    const cue = cues.find((q) => q.a <= t && q.b > t);
    if (cue) {
      center(cue.zh, 960, 897, 53, ink, 620);
      center(cue.en, 960, 965, 40, muted, 510);
    }
  }
  c.restore();
}
if (process.argv[2] === 'movie') {
  for (let i = 0; i < seconds * 30; i++) {
    frame(i / 30, process.env.BURN === '1');
    if (!process.stdout.write(Buffer.from(canvas.data()))) await once(process.stdout, 'drain');
  }
} else {
  for (const [index, [start]] of shots.entries()) {
    frame(start + 0.87, true);
    writeFileSync(root + 'review/shot' + index + '.jpg', canvas.toBuffer('image/jpeg', 94));
  }
}
