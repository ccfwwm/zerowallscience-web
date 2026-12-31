// Film "一张图的来处". Timeline in seconds. All measurements come from the synthetic CSV.
import { createRequire } from 'node:module';
import { once } from 'node:events';
import { writeFileSync } from 'node:fs';
import {
  W,
  H,
  canvas,
  c,
  txt,
  box,
  spot,
  group,
  space,
  ribbons,
  cell,
  helix,
  chart,
  icon,
  ids,
  series,
  smooth,
  ease,
  clamp,
  mint,
  gold,
  ice,
  snow,
  blue,
  line,
  glow,
  tau,
} from './stage.mjs';
const { loadImage } = createRequire(import.meta.url)('@napi-rs/canvas');
const pca = await loadImage(
  'public/figureya/314887ece3b854219e36a9a99dd801ef553670eb7848a458f69136c3a47b72f2.webp',
);
const ink = '#11243c',
  sea = '#007967',
  slate = '#486084';
function pointer(x, y, f) {
  group(x, y, 1, 1, () => {
    if (f >= 0 && f < 0.65)
      group(0, 0, 1, 1 - f / 0.65, () => {
        spot(0, 0, 12 + 60 * f, '#13d4ac66');
      });
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(6, 34);
    c.lineTo(14, 23);
    c.lineTo(29, 21);
    c.closePath();
    c.strokeStyle = snow;
    c.lineWidth = 5;
    c.stroke();
    c.fillStyle = ink;
    c.fill();
  });
}
function enter(x, y, t, draw) {
  let p = ease(t * 1.24);
  group(x, y + 40 * (1 - p), 1, p, draw);
}
function title(label, name, x, y, f, sz = 76) {
  enter(x, y, f, () => {
    line(0, -68, 38, -68, mint, 3);
    txt(label, 56, -68, 23, mint, 600);
  });
  enter(x, y + 14, f - 0.2, () => txt(name, 0, 0, sz, snow, 600));
}
function studio(f) {
  group(
    960,
    500,
    0.95 + 0.03 * f,
    1,
    () => {
      box(-750, -360, 1500, 720, '#eaf1fb', 32, '#fff', 2);
      box(-744, -354, 300, 708, '#f7fbff', 27);
      for (let i = 0; i < 3; i++) spot(-715 + i * 24, -322, 7, ['#f17975', '#ffbf47', '#57ce8a'][i]);
      c.drawImage(icon, -717, -274, 40, 40);
      txt('ZeroWall Science', -665, -254, 23, ink, 700);
      box(-718, -205, 248, 56, '#e3edf8', 15);
      txt('＋  新会话', -694, -178, 23, ink, 600);
      ['插件', '自动化任务', '免费搜索', '更多', '工作区', '默认工作区'].forEach((s, i) => {
        if (i !== 4) box(-691, -100 + i * 56, 18, 18, null, 5, slate, 2);
        txt(s, i === 4 ? -694 : -657, -91 + i * 56, i === 4 ? 17 : 22, i === 4 ? slate : ink);
      });
      txt('文档      设置', -694, 307, 20, slate);
      enter(0, 0, f, () => {
        c.drawImage(icon, 112, -280, 84, 84);
        txt('ZeroWall Science', 154, -145, 51, ink, 700, 'center');
      });
      ['文献分析', '数据分析', '科研创作', '使用手册'].forEach((s, i) =>
        enter(-367 + i * 263, -64, f - 0.32 - 0.1 * i, () => {
          let on = i === 0 && f > 3.46;
          box(0, 0, 250, 115, on ? '#dcfff7' : '#ffffffda', 20, on ? sea : '#d3e0ea', 2);
          txt(s, 22, 34, 26, on ? sea : ink, 600);
          txt(['梳理证据与分支', '检查数据并绘图', '生成报告提纲', '了解常用操作'][i], 22, 79, 20, slate);
        }),
      );
      txt('默认工作区      /      智能体模式', -348, 102, 20, slate);
      box(-370, 147, 1045, 167, 'white', 26);
      txt(
        f > 4.22 ? '帮我梳理文献中的研究方法。' : '输入任务或添加文件…',
        -333,
        195,
        23,
        f > 4.22 ? ink : slate,
      );
      txt('＋      完全权限', -335, 274, 21, slate);
      spot(622, 271, 24, sea);
      txt('↑', 622, 268, 28, snow, 600, 'center');
      let u = smooth((f - 2.2) / 1.55);
      if (f > 1.92) pointer(581 - 760 * u, 234 - 236 * u, f - 4.12);
    },
    -0.025 + 0.006 * f,
  );
}
function paper(f) {
  const k = smooth((f - 3) / 2);
  group(1490 - 246 * k, 452, 1 + 0.026 * f, 1, () => {
    for (let i = 2; i >= 0; i--) {
      group(
        -260 + i * 26,
        -286 - i * 12,
        1,
        1,
        () => {
          box(0, 0, 497, 604, i === 0 ? snow : '#b6d9ed', 15, ice);
          txt('METHODS', 35, 56, 22, sea, 700);
          txt('研究方法', 35, 118, 36, ink, 600);
          for (let j = 0; j < 8; j++) box(35, 170 + j * 46, j === 2 || j === 7 ? 250 : 424, 12, '#c1d1e2', 6);
          box(25, 297, 448 * ease((f - 3.3) / 1.2), 85, '#00dfae55', 5);
        },
        0.12 * i - 0.07 + 0.008 * f,
      );
    }
  });
  const end = smooth((f - 6.2) / 1.1);
  group(125 - 210 * end, 310, 1 - 0.28 * end, 1 - end, () => {
    title('01     LITERATURE', '文献分析', 0, 0, f);
    box(0, 145, 782, 178, '#0d273df7', 28, '#458397', 2);
    const msg = '这几篇论文，是怎么处理缺失值的？';
    const n = Math.floor(clamp((f - 0.6) / 2.76) * msg.length);
    txt(msg.slice(0, n), 33, 202, 37);
    if (f < 3.5) line(38 + 37 * n, 183, 38 + 37 * n, 227, mint, 3);
    txt('＋     PDF     /     Zotero', 36, 278, 21, ice);
    spot(721, 274, 26, mint);
    txt('↑', 721, 270, 28, ink, 600, 'center');
    const v = smooth((f - 2) / 1.4);
    if (f > 2) pointer(474 + 245 * v, 374 - 98 * v, f - 3.46);
    enter(0, 389, f - 4.1, () => txt('对照原文，核实每篇论文的处理方法', 0, 0, 31, mint));
  });
  enter(134, 285, f - 6.98, () => {
    txt('会话笔记', 0, 0, 55, snow, 600);
    for (const [j, s] of ['哪些时间点缺少记录？', '原文有没有说明原因？', '这会影响组间比较吗？'].entries()) {
      enter(0, 131 + j * 102, f - 7.27 - j * 0.72, () => {
        spot(16, 0, 7, mint);
        txt(s, 52, 0, 38);
      });
    }
  });
}
function sheet(f, focus = false) {
  const s = focus ? smooth(f / 1.3) : 0;
  group(960 - 62 * s, 500, 1 + s * 0.206, 1, () => {
    box(-734, -310, 1468, 607, '#0b1f34f5', 30, '#34546e', 2);
    txt('example_cohort.csv', -680, -254, 29, snow, 600);
    txt('TEMP   /   °C', 678, -254, 24, mint, 500, 'right');
    line(-680, -205, 680, -205, '#355375');
    const head = ['ID', ...Array.from({ length: 9 }, (_, i) => 'D' + (i - 1))];
    head.forEach((h, k) => txt(h, -611 + k * 136, -160, 24, ice, 500, 'center'));
    series.forEach((a, j) =>
      enter(0, -95 + j * 66, f - 0.076 * j, () => {
        line(-680, 32, 680, 32, '#223e59');
        if (j === 0) box(-682, -30, 1364 * ease(f - 1), 60, '#74ffc719', 8);
        [ids[j], ...a].forEach((v, k) => {
          const x = -611 + k * 136;
          if (v === null) box(x - 56, -28, 112, 56, '#fc94492e', 10);
          txt(
            v === null ? '—' : String(v),
            x,
            0,
            27,
            v === null ? gold : k === 0 ? mint : snow,
            500,
            'center',
          );
        });
      }),
    );
    if (!focus) {
      const u = smooth((f - 1) / 2.3);
      pointer(-595 + 1200 * u, -65 + 20 * Math.sin(u * 3.14), f - 3.4);
    }
  });
}
function analyze(f) {
  title('02     DATA ANALYSIS', '数据分析', 140, 320, f);
  enter(140, 512, f - 0.65, () => txt('确认分析方案', 0, 0, 40, ice));
  group(750, 156, 1 + f * 0.009, 1, () => {
    box(0, 0, 932, 636, '#eff7fe', 32);
    txt('按样本绘制体温曲线', 58, 82, 44, ink, 600);
    ['按样本编号与观测日排序', '保留空值，不补齐缺测记录', '逐一绘制有记录的时间点'].forEach((label, i) => {
      enter(64, 195 + i * 100, f - 0.1 - i * 0.45, () => {
        spot(20, 0, 18, sea);
        line(11, 0, 18, 7, snow, 3);
        line(18, 7, 30, -7, snow, 3);
        txt(label, 65, 0, 34, ink);
      });
    });
    box(525, 491, 341, 86, f > 3.5 ? '#0b5c62' : sea, 43);
    txt(f > 3.5 ? '正在绘图…' : '确认方案', 695, 533, 33, snow, 600, 'center');
    const u = smooth((f - 2.2) / 1.1);
    pointer(393 + 368 * u, 398 + 148 * u, f - 3.57);
    box(54, 604, 801 * smooth((f - 3.62) / 2.2), 5, sea, 3);
  });
}

function graph(f) {
  const k = smooth((f - 5) / 2.5);
  group(240 - 150 * k, 198, 1.26 - 0.18 * k, 1, () => {
    chart(smooth(f / 4.45), k);
    if (f > 3.6) pointer(364 + 455 * smooth((f - 4) / 3.3), 98 + 260 * smooth((f - 4) / 3.3), f - 7.4);
  });
  enter(1385, 304, f - 6.28, () => {
    txt('M01', 0, 0, 59, mint, 600);
    txt('7 / 9', 0, 130, 108, snow, 600);
    txt('有效体温记录', 0, 235, 38, ice);
    txt('第 6、7 天缺测', 0, 326, 31, gold);
  });
}
function report(f) {
  title('03     WRITING', '科研创作', 143, 320, f);
  enter(148, 498, f - 0.42, () => txt('把分析写进报告', 0, 0, 39, ice));
  enter(148, 606, f - 0.91, () => txt('附上图表和原始记录', 0, 0, 31, mint));
  group(
    835,
    116,
    1 + 0.012 * f,
    1,
    () => {
      box(0, 0, 790, 689, '#eff7fe', 26);
      txt('体温变化   /   报告提纲', 52, 66, 39, ink, 600);
      line(52, 120, 731, 120, '#c7d4df', 2);
      enter(52, 170, f - 0.2, () =>
        txt('01     方法       以样本为单位，按观测日绘图', 0, 0, 28, slate, 500),
      );
      enter(52, 230, f - 0.64, () => {
        txt('02     结果       各样本的体温变化', 0, 0, 28, slate, 500);
        box(0, 42, 685, 304, '#052337', 17);
        group(43, 62, 0.52, 1, () => chart(ease((f - 1) / 1.67)));
      });
      enter(52, 628, f - 2.74, () =>
        txt('03     局限       M01 末两次观测缺失，原因待核实', 0, 0, 27, sea, 600),
      );
    },
    0.044 - 0.009 * f,
  );
}
function example(f) {
  title('FIGUREYA', '科研绘图', 145, 350, f);
  enter(145, 475, f - 0.39, () => txt('浏览图例，核对输入格式', 0, 0, 36, ice));
  const a = Math.min(765 / pca.width, 619 / pca.height),
    w = a * pca.width,
    h = a * pca.height;
  group(
    1300,
    467,
    0.91 + 0.045 * f,
    1,
    () => {
      box(-w / 2 - 24, -h / 2 - 24, w + 48, h + 48, 'white', 24);
      c.drawImage(pca, -w / 2, -h / 2, w, h);
    },
    -0.047 + 0.012 * f,
  );
}
function film(t) {
  space(t * 0.28);
  const arc = (start, end) => smooth((t - start) / 0.62) * smooth((end - t) / 0.54);
  const label = (name, right = '操作示意    /    模拟数据') => {
    txt(name, 104, 74, 23, ice, 600);
    txt(right, 1816, 74, 22, ice, 500, 'right');
  };
  if (t < 6) {
    const u = smooth(t / 6);
    ribbons(t * 0.6, 668, -0.2);
    cell(1542 - 165 * u, 473, 660 - 296 * u, t * 0.46);
    enter(130, 365, t - 0.43, () => txt('一张图的变化', 0, 0, 80, snow, 600));
    enter(130, 483, t - 1.46, () => txt('能追溯到哪里？', 0, 0, 80, mint, 600));
    enter(140, 650, t - 2.41, () => {
      line(0, 0, 73, 0, mint, 2);
      txt('ZEROWALL SCIENCE     /     FIELD NOTES', 96, 0, 22, ice, 600);
    });
  } else if (t < 12.5) {
    ribbons(t * 0.57, 545, -0.14);
    label('ZEROWALL SCIENCE', '工作台界面示意');
    studio(t - 6);
  } else if (t < 24) {
    label('01     /     LITERATURE', '操作示意');
    paper(t - 12.5);
  } else if (t < 29) {
    ribbons(t * 0.7, 670, -0.12, 0.62);
    ids.forEach((id, j) => {
      enter(277 + j * 275, 400, t - 24 - 0.115 * j, () => {
        txt(id, 0, -143, 31, ice, 600, 'center');
        txt('0' + (j + 1), 0, 0, 144, j === 0 ? mint : snow, 500, 'center');
      });
    });
    for (let i = 0; i < 9; i++)
      enter(264 + i * 174, 692, t - 25.3 - 0.115 * i, () => {
        spot(0, 0, 8, mint);
        txt('D' + (i - 1), 0, 58, 28, snow, 500, 'center');
      });
    label('02     /     DATA ANALYSIS');
  } else if (t < 35) {
    label('02     /     DATA ANALYSIS');
    sheet(t - 29);
  } else if (t < 41.5) {
    label('02     /     DATA ANALYSIS');
    analyze(t - 35);
  } else if (t < 54) {
    label('02     /     DATA ANALYSIS');
    graph(t - 41.5);
  } else if (t < 60) {
    label('02     /     SOURCE RECORDS');
    group(0, 40, 1, 1, () => sheet(t - 52, true));
    enter(102, 826, t - 55, () => {
      box(-18, -45, 1735, 92, '#0a243a', 19, '#398989');
      txt('M01', 25, 0, 40, mint, 600);
      txt('第 5 天     34.47 °C', 401, 0, 37, snow);
      txt('第 6 天     缺测', 943, 0, 37, gold);
      txt('第 7 天     缺测', 1370, 0, 37, gold);
    });
  } else if (t < 67.5) {
    label('03     /     WRITING');
    ribbons(t * 0.58, 743, 0.19, 0.57);
    report(t - 60);
  } else if (t < 72.42) {
    label('FIGUREYA', '独立绘图案例');
    example(t - 67.5);
  } else if (t < 79) {
    const u = t - 72.42;
    cell(1381, 467, 306 + 77 * smooth(u / 6), u * 0.82);
    title('COMPUTATIONAL PREDICTION', 'CellGemma', 125, 350, u, 97);
    enter(130, 493, u - 1, () => txt('细胞状态与扰动预测', 0, 0, 44));
    enter(130, 627, u - 2.6, () => txt('计算预测仍需实验验证', 0, 0, 31, mint));
  } else if (t < 84) {
    helix(t * 1.14, 0.87);
    box(0, 0, W, H, '#00142c69');
    ['文献', '数据', '图表'].forEach((s, i) => {
      enter(433 + i * 522, 467, t - 79 - 0.73 * i, () => {
        txt(s, 0, 0, 76, snow, 600, 'center');
        if (i !== 2) line(156, 0, 369, 0, mint, 3);
      });
    });
  } else {
    ribbons(t * 0.56, 806, 0.045, 0.73);
    enter(960, 283, t - 84, () => c.drawImage(icon, -78, -78, 156, 156));
    enter(960, 469, t - 84.2, () => txt('ZeroWall Science', 0, 0, 110, snow, 700, 'center'));
    enter(960, 621, t - 84.66, () => txt('你的 AI 科研工作台', 0, 0, 48, mint, 500, 'center'));
    enter(960, 779, t - 85.12, () => txt('zerowallscience.org', 0, 0, 32, snow, 500, 'center'));
  }
  const grad = c.createLinearGradient(0, 800, 0, 1080);
  grad.addColorStop(0, '#02091700');
  grad.addColorStop(1, '#020917e8');
  box(0, 800, W, 280, grad);
  for (const cut of [6, 12.5, 24, 29, 35, 41.5, 54, 60, 67.5, 72.42, 79, 84]) {
    const f = (t - cut) / 0.41;
    if (Math.abs(f) < 1) {
      group(0, 0, 1, (1 - Math.abs(f)) ** 2, () => {
        box(0, 0, W, H, '#031426');
        glow(960 + f * 1120, 440, 1350, '#2cdccb80');
      });
    }
  }
  group(0, 0, 1, 1 - arc(0, 90), () => box(0, 0, W, H, '#030c1b'));
}
if (process.argv[2] === 'full') {
  for (let i = 0; i < 90 * 24; i++) {
    film(i / 24);
    if (!process.stdout.write(Buffer.from(canvas.data()))) await once(process.stdout, 'drain');
  }
} else {
  for (const t of [4, 10, 16, 21, 27, 33, 38, 44, 51, 57, 65, 70, 76, 82, 87]) {
    film(t);
    writeFileSync('artifacts/film/frame' + t + '.jpg', canvas.toBuffer('image/jpeg', 94));
  }
}
