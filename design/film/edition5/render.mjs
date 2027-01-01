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
const root = 'artifacts/workbench5/';
const keys = ['desk', 'query0', 'query', 'report-in0', 'report-in'];
const assets = Object.fromEntries(
  await Promise.all(
    keys.map(async (key) => [key, await loadImage('artifacts/narration/shots/' + key + '.png')]),
  ),
);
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
  group(984 - 26 * t, -57 + 17 * t, 1.53 - 0.044 * t, 1, () => helix(c, 2.2 * t + 0.27, -0.04 * t));
  const fog = c.createLinearGradient(0, 681, 0, 933);
  fog.addColorStop(0, '#edf6ff00');
  fog.addColorStop(1, '#e9f4ff');
  box(0, 681, W, H - 681, fog);
  c.drawImage(icon, 110, 176, 111, 111);
  ui('ZeroWall Science', 109, 399, 108, ink, 700);
  rise(t - 0.03, 115, 550, () => ui('医学与生命科学 AI 科研工作台', 0, 0, 60, blue, 650));
  rise(t - 0.25, 118, 685, () => ui('文献检索    /    数据分析    /    绘图与写作', 0, 0, 39, muted));
}
function workspace(t) {
  backdrop(t);
  chapter('项目工作区', 1);
  const zoom = 1 + 0.042 * smooth(t / 2.45);
  group(960, 467, zoom, 1, () => detail(assets.desk, 393, 206, 765, 242, -815, -258, 1630));
  pointer(960 + 222 * Math.cos(t * 1.53), 525 - 126 * Math.sin(t * 1.53), -1);
}
function continuity(t) {
  backdrop(t);
  chapter('项目工作区', 1);
  rise(t + 0.05, 115, 294, () => ui('回到同一个课题', 0, 0, 78, ink, 660));
  rise(t - 0.06, 115, 431, () => ui('接着上次的讨论', 0, 0, 77, blue, 660));
  rise(t - 0.21, 115, 583, () => {
    ui('在对话里用 @ 引用项目文件', 0, 0, 42, muted);
    ui('或已保存的历史会话', 0, 69, 42, muted);
  });
  // File cards describe the project, separate from the captured desktop UI.
  group(1342, 450, 1 + 0.02 * t, 1, () => {
    for (const [i, [title, tag, col]] of [
      ['文献与笔记', 'PDF', '#1461d3'],
      ['样本分组表', 'CSV', '#068a82'],
      ['上次的讨论', '@', '#645de6'],
    ].entries()) {
      const k = ease((t - i * 0.14 + 0.05) / 0.75);
      const angle = (i - 1) * 0.05 * (1 - smooth(t / 1.65));
      group(
        (i - 1) * 27 + 180 * (1 - k),
        -192 + i * 200 + Math.sin(2 * t + i) * 6,
        1,
        k,
        () => {
          card(-372, -85, 744, 170, 26);
          box(-333, -49, 116, 98, col, 22);
          center(tag, -275, 1, tag === '@' ? 57 : 37, paper, 650);
          ui(title, -158, -1, 50, ink, 610);
          line(235, -9, 311, -9, rule, 8);
          line(235, 13, 282, 13, rule, 8);
        },
        angle,
      );
    }
  });
}
function models(t) {
  backdrop(t);
  chapter('模型与技能', 2);
  rise(t + 0.05, 108, 307, () => ui('选择 AI 模型', 0, 0, 78, ink, 670));
  rise(t - 0.04, 108, 433, () => ui('调用常用技能', 0, 0, 76, blue, 650));
  ui('输入 / 查看可用指令', 111, 587, 43, muted);
  group(1286, 468, 0.986 + 0.022 * t, 1, () => {
    detail(skills, 160, 24, 320, 173, -525, -284, 1050, skills.width / 530);
    pointer(-95 + 77 * (1 - smooth(t / 1.46)), 144 - 230 * (1 - smooth(t / 1.46)), -1);
  });
}
function prompt(t, id, title, step) {
  backdrop(t);
  chapter(title, step);
  // The two lines are separate in-app captures. Do not animate a send or invent a reply.
  const img = assets[id + (t < 0.82 ? '0' : '')];
  const x = 389,
    y = 274,
    w = 776;
  const width = 1600,
    height = 626;
  const h = (w * height) / width;
  const zoom = 1 + 0.041 * smooth(t / 3);
  group(960, 480, zoom, 1, () => detail(img, x, y, w, h, -800, -310, width));
  const s = width / w;
  const k = ease((t - 0.08) / 0.85);
  group(960, 480, zoom, 1, () =>
    box(-800 + (434 - x) * s, -310 + (441 - y) * s, s * (id === 'query' ? 278 : 219) * k, 4, '#3366ef', 2),
  );
}
function paperFigure(t) {
  backdrop(t);
  chapter('精读与比较', 3);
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
function samples(t) {
  backdrop(t);
  chapter('数据分析', 4);
  rise(t + 0.14, 110, 311, () => ui('导入表达矩阵', 0, 0, 78, ink, 700));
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
function compute(t) {
  backdrop(t, true);
  chapter('分析环境', 4, true);
  const cards = [
    ['01', '本地 Python', '清理表格，检查分组'],
    ['02', 'SSH 服务器', '连接自己的计算资源'],
    ['03', 'zerowallrmcp', '检索数据库，调用 R'],
  ];
  const motion = smooth((t - 2.29) / 0.71);
  group(960, 450, 1 + 0.008 * t, 1, () => {
    for (let i = 0; i < 3; i++) {
      const [id, name, note] = cards[i];
      const x = (i - 1) * 584;
      const phase = i === 0 ? 1 - motion : motion;
      const lift = ease((t + 0.21 - 0.14 * i) / 0.65);
      group(x, 34 * (1 - phase) + 80 * (1 - lift), 0.98 + 0.02 * phase, lift, () => {
        box(-273, -192, 546, 384, '#123372', 36, '#6598dc88', 2);
        group(0, 0, 1, phase, () => box(-273, -192, 546, 384, '#1654b9', 36, '#85ecff', 3));
        center(id, 0, -107, 36, '#aaeafe', 600);
        center(name, 0, -11, 57, paper, 660);
        center(note, 0, 90, 37, '#e3f2ff');
      });
    }
  });
  const k = smooth((t - 4.29) / 0.46);
  group(960, 758, 1, 1 - k, () => center('按项目需要选择计算环境', 0, 0, 43, '#d3eaff'));
  group(960, 758, 1, k, () =>
    center(
      'GEO  基因表达       /       NHANES  健康调查       /       FAERS  药物安全',
      0,
      0,
      38,
      '#bfe9ff',
      550,
    ),
  );
}
function graph(t) {
  backdrop(t);
  chapter('科研绘图    ·    论文原图', 5);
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
    ui(n.slice(0, Math.floor(clamp((t - 0.08) / 0.76) * n.length)), -24, 189, 36, ink);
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
  chapter('组会演示示例', 6);
  group(960, 456, 0.989 + 0.011 * t, 1, () => {
    const k = smooth((t - 1.22) / 0.68);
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
        box(-580, -324, 1160, 648, '#123c9a', 23);
        ui('RNA 测序   /   组会汇报', -496, -216, 35, '#b8dcff', 500);
        ui('不同分组的样本', -496, -45, 82, paper, 660);
        ui('在图上如何分布？', -496, 69, 82, paper, 660);
        line(-493, 219, -318, 219, '#6ce8fc', 6);
        for (let i = 0; i < 44; i++) {
          const a = i * 0.19 + t * 0.68;
          spot(396 + 99 * Math.cos(a), -234 + 11 * i, 8 + 4 * Math.sin(a), '#5cd6ff');
          spot(396 - 99 * Math.cos(a), -234 + 11 * i, 8 - 4 * Math.sin(a), '#c1eeff');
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
    pointer(-496, -121 + 407 * smooth((t - 0.42) / 0.89), t - 1.24);
  });
}
const shots = [
  [0, open],
  [3.67, workspace],
  [5.91, continuity],
  [9.19, models],
  [10.75, (t) => prompt(t, 'query', '文献检索', 3)],
  [12.53, paperFigure],
  [15.48, samples],
  [17.96, compute],
  [24.06, graph],
  [25.93, (t) => prompt(t, 'report-in', '撰写报告', 6)],
  [27.69, report],
  [29.68, slides],
  [33.58, end],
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
      const dark = t >= 17.96 && t < 24.06;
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
  for (const t of [
    0.46, 1.6, 3.6, 4.9, 7.4, 10.4, 11.9, 14.2, 17.2, 19.6, 23.6, 25.7, 27.3, 29.2, 30.72, 32.8, 35.3,
  ]) {
    frame(t, true);
    writeFileSync(root + 'review/frame' + t + '.jpg', canvas.toBuffer('image/jpeg', 93));
  }
