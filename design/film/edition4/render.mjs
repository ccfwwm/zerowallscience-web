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
  paper = '#ffffff',
  rule = '#d6e2f3';
const ui = (s, x, y, n = 36, col = ink, w = 500, align = 'left') => txt(s, x, y, n, col, w, align);
const center = (s, x, y, n = 36, col = ink, w = 500) => ui(s, x, y, n, col, w, 'center');
import { cues, seconds } from './timeline.mjs';
const root = 'artifacts/narration/';
const keys = ['desk', 'query0', 'query', 'remote0', 'remote', 'report-in0', 'report-in'];
const assets = Object.fromEntries(
  await Promise.all(keys.map(async (key) => [key, await loadImage(root + 'shots/' + key + '.png')])),
);
const mcp = await loadImage('public/assets/docs/zerowall-mcp-04-9.1.14.png');
const tools = await loadImage('public/assets/docs/zerowall-mcp-06-9.1.14.png');
const pca = JSON.parse(readFileSync('src/data/platform-catalog.json', 'utf8')).modules.find(
  (x) => x.module_id === 'FigureYa101PCA',
);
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
function connect(t) {
  backdrop(t, true);
  chapter('数据库检索', 2, true);
  // Move the signals along the same cubic curves as the database links.
  const sources = [
    ['GEO', '基因表达'],
    ['NHANES', '健康调查'],
    ['FAERS', '不良事件'],
  ];
  const phase = t * 0.83;
  group(960, 470, 0.96 + 0.014 * t, 1, () => {
    sources.forEach(([name, detail], i) => {
      const y = (i - 1) * 210;
      const k = ease((t - 0.07 * i) / 0.45);
      const active =
        i === 1 ? smooth(t / 0.4) * (1 - smooth((t - 1.88) / 0.31)) : i === 2 ? smooth((t - 1.88) / 0.31) : 0;
      const start = -437,
        bend = -284,
        end = -238;
      c.save();
      c.globalAlpha = k;
      c.beginPath();
      c.moveTo(start, y);
      c.bezierCurveTo(bend, y, bend, 0, end, 0);
      c.lineWidth = 3;
      c.strokeStyle = '#9ddfff99';
      c.stroke();
      const u = (phase + (2 - i) / 3) % 1,
        v = 1 - u;
      spot(start * v ** 3 + 3 * bend * v * u + end * u ** 3, y * v * v * (1 + 2 * u), 9, '#8ef8ff');
      c.restore();
      rise(t - 0.07 * i, -640, y, () => {
        box(-203, -80, 406, 160, '#11306e', 26, '#6eb9ff99', 2);
        group(0, 0, 1, active, () => box(-203, -80, 406, 160, '#1762bb', 26, '#8ef8ff', 4));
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
      center('远程调用 R', 0, -29, 58, paper, 650);
      center('统计分析与绘图', 0, 53, 37, '#bcecff');
    });
  });
}
// Camera windows use CSS pixels at capture time, independent of master density.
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
function open(t) {
  backdrop(t);
  group(860 - 28 * t, -50 + 15 * t, 1.48 - 0.042 * t, 1, () => helix(c, 1.95 * t + 0.22, -0.03 * t));
  const fog = c.createLinearGradient(0, 680, 0, 939);
  fog.addColorStop(0, '#eff7ff00');
  fog.addColorStop(1, '#e8f4ff');
  box(0, 680, W, H - 680, fog);
  group(116, 247, 1, 1, () => {
    c.drawImage(icon, -7, -38, 76, 76);
    ui('ZeroWall Science', 88, 0, 53, ink, 700);
  });
  group(
    1360,
    475 + 45 * (1 - ease(t / 0.85)),
    0.88 + 0.03 * ease(t / 0.7) + 0.01 * t,
    ease(t / 0.54),
    () => {
      card(-490, -314, 980, 628);
      still(-483, -301, 966, 602, plot);
    },
    -0.045 + 0.01 * t,
  );
  rise(t + 0.08, 114, 420, () => ui('从一张论文插图', 0, 0, 99, ink, 700));
  rise(t - 0.12, 114, 566, () => ui('到一份研究报告', 0, 0, 99, blue, 700));
  rise(t - 0.3, 120, 710, () => ui('RNA 测序    /    主成分分析', 0, 0, 39, muted, 500));
}
function prompt(t, id, title, step) {
  backdrop(t);
  chapter(title, step);
  const before = t < 0;
  // The two lines are separate in-app captures. Do not animate a send or invent a reply.
  const img = before ? assets.desk : assets[id + (t < 0.82 ? '0' : '')];
  const x = before ? 395 : 389,
    y = before ? 211 : 274,
    w = before ? 765 : 776;
  const width = 1600,
    height = before ? 568 : 626;
  const h = (w * height) / width;
  const zoom = before ? 1 : 1 + 0.041 * smooth(t / 3);
  group(960, 480, zoom, 1, () => detail(img, x, y, w, h, -800, -310, width));
  if (before) {
    const k = smooth((t + 1.38) / 1.22);
    pointer(
      160 + ((600 - x) * width) / w + 460 * (1 - k),
      170 + ((317 - y) * width) / w + 215 * (1 - k),
      t + 0.09,
    );
  } else {
    const s = width / w;
    const k = ease((t - 0.08) / 0.85);
    group(960, 480, zoom, 1, () =>
      box(
        -800 + (434 - x) * s,
        -310 + (441 - y) * s,
        s * (id === 'remote' ? 276 : id === 'query' ? 278 : 219) * k,
        4,
        '#3366ef',
        2,
      ),
    );
  }
}
function paperFigure(t) {
  backdrop(t);
  chapter('核对文献原图', 1);
  const k = ease(t / 0.62);
  rise(t + 0.1, 115, 278, () => ui('原图用了什么方法？', 0, 0, 63, ink, 650));
  rise(t - 0.12, 115, 403, () => ui('主成分分析   PCA', 0, 0, 65, blue, 700));
  rise(t - 0.26, 115, 548, () => {
    ui('颜色区分样本组', 0, 0, 45, ink);
    ui('形状区分重复样本', 0, 75, 45, ink);
  });
  ui('Genes & Development   ·   32 (2), 96', 116, 753, 30, muted);
  group(1330, 478 + 36 * (1 - k), 0.96 + 0.04 * k, 1, () => {
    card(-492, -326, 984, 652);
    still(-485, -303, 970, 606, plot);
    const cur = smooth((t - 0.84) / 1.14);
    pointer(160, -111 + 193 * cur, t - 2.1);
  });
}
function status(t) {
  backdrop(t);
  chapter('连接远程工具', 2);
  rise(t + 0.1, 110, 305, () => ui('zerowallrmcp', 0, 0, 78, ink, 700));
  rise(t - 0.05, 110, 450, () => ui('查数据库，调用 R', 0, 0, 61, blue, 650));
  rise(t - 0.18, 110, 585, () => {
    ui('在对话里查看可用工具', 0, 0, 40, muted);
    ui('按研究问题选择分析方法', 0, 70, 40, muted);
  });
  // Existing product documentation captures an actual tool-catalogue request only.
  group(1304, 471, 0.965 + 0.013 * t, 1, () => {
    detail(mcp, 267, 76, 155, 33, -510, -241, 1020, mcp.width / 630);
    rise(t - 0.52, 0, 0, () => detail(tools, 198, 105, 211, 35, -510, 40, 1020, tools.width / 630));
  });
}
function samples(t) {
  backdrop(t);
  chapter('数据分析', 3);
  rise(t + 0.14, 110, 311, () => ui('表达矩阵', 0, 0, 89, ink, 700));
  rise(t + 0.02, 110, 443, () => ui('核对样本分组', 0, 0, 75, blue, 660));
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
      rise(t - i * 0.1, -408, y, () => {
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
function graph(t) {
  backdrop(t);
  chapter('科研绘图    ·    论文原图', 4);
  const k = smooth((t - 0.25) / 1.32);
  group(618, 477, 1 + 0.017 * t, 1, () => {
    card(-500, -317, 1000, 634);
    still(-486, -303, 972, 606, plot);
    // Highlight original markers for 24 and 72 hours in the source figure.
    group(-158, 70, 1, 0.9 * k, () => {
      box(-72, -30, 139, 91, '#2350ed0f', 15, blue, 4);
    });
  });
  rise(t + 0.03, 1214, 260, () => ui('PCA 散点图', 0, 0, 65, ink, 700));
  rise(t - 0.1, 1214, 363, () => ui('每个点代表一个样本', 0, 0, 40, muted));
  rise(t - 0.61, 1214, 505, () => {
    ui('24 小时与 72 小时', 0, 0, 54, blue, 650);
    ui('两组样本在图上相邻', 0, 77, 49, ink, 600);
  });
  ui('原图   Genes & Development  32 (2), 96', 1216, 748, 28, muted);
}
function report(t) {
  backdrop(t);
  chapter('研究报告示例', 5);
  group(960, 472, 1 + 0.011 * t, 1, () => {
    card(-804, -336, 1608, 672);
    ui('RNA 测序样本的主成分分析', -725, -236, 57, ink, 650);
    line(-725, -158, 725, -158, rule, 2);
    still(-742, -130, 633, 404, plot);
    ui('分析方法', -24, -64, 39, blue, 650);
    ui('对表达矩阵做主成分分析。', -24, 7, 40, ink);
    ui('图 1    样本在前两个主成分上的分布', -24, 115, 38, blue, 650);
    const n = 'PC1 和 PC2 分别解释 81% 和 13% 的变异。';
    ui(n.slice(0, Math.floor(clamp((t - 0.26) / 1.1) * n.length)), -24, 189, 36, ink);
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
const shots = [
  [0, open],
  [3.56, (t) => prompt(t - 1.44, 'query', '文献检索', 1)],
  [7.42, paperFigure],
  [11.34, status],
  [14.42, connect],
  [19.55, samples],
  [21.86, (t) => prompt(t, 'remote', '远程调用 R    ·    主成分分析', 3)],
  [25, graph],
  [29.44, (t) => prompt(t, 'report-in', '撰写报告', 5)],
  [31.43, report],
  [34, end],
];
function frame(t, burn) {
  const n = shots.findLastIndex(([s]) => t >= s),
    [start, draw] = shots[n];
  c.save();
  c.lineCap = 'round';
  c.imageSmoothingQuality = 'high';
  draw(t - start);
  // Light transition through the quick cuts between chapters.
  if (n > 0 && t - start < 0.135) box(0, 0, W, H, 'rgba(224,239,255,' + (1 - (t - start) / 0.135) * 0.21 + ')');
  if (burn) {
    const cue = cues.find((q) => q.a <= t && q.b > t);
    if (cue?.en) {
      const dark = t >= 14.42 && t < 19.55;
      center(cue.zh, 960, 903, 52, dark ? 'white' : ink, 600);
      center(cue.en, 960, 971, 38, dark ? '#d8eeff' : muted, 500);
    }
  }
  c.restore();
}
if (process.argv[2] === 'movie') {
  for (let i = 0; i < seconds * 30; i++) {
    frame(i / 30, process.env.BURN === '1');
    if (!process.stdout.write(Buffer.from(canvas.data()))) await once(process.stdout, 'drain');
  }
} else
  for (const t of [1.6, 4.6, 6.4, 9.3, 13.3, 17.2, 20.82, 24.3, 27.64, 30.7, 33.55, 35.5]) {
    frame(t, true);
    writeFileSync(root + 'review/frame' + t + '.jpg', canvas.toBuffer('image/jpeg', 93));
  }
