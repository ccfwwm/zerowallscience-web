// 1920 logical units. Render vector layers directly into a 2560 x 1440 master.
// Keep the lower 20 percent free of labels for selectable bilingual subtitles.
import {
  canvas,
  c,
  icon,
  txt,
  group,
  line,
  box,
  spot,
  smooth,
  ease,
  clamp,
  series,
  ids,
  W,
  H,
} from '../stage.mjs';
import { once } from 'node:events';
import { writeFileSync } from 'node:fs';
const ink = '#102342',
  mid = '#506580',
  blue = '#2356e6',
  teal = '#09766d',
  rule = '#d4dfef',
  white = '#ffffff';
const tags = ['#2356e6', '#77aeda', '#579c95', '#98a6d6', '#689da1', '#6eade4'];
const text = (s, x, y, size, color = ink, bold = 500, align = 'left') =>
  txt(s, x, y, size, color, bold, align);
function card(x, y, w, h, fill = 'white', r = 28) {
  c.save();
  c.shadowOffsetY = 18;
  c.shadowBlur = 46;
  c.shadowColor = '#17347718';
  box(x, y, w, h, fill, r);
  c.restore();
  box(x, y, w, h, null, r, '#cbd8ec', 1.5);
}
function appear(t, x, y, draw) {
  const k = smooth(t / 0.56);
  group(x, y + 24 * (1 - k), 1, k, draw);
}
function background(t) {
  const b = c.createLinearGradient(140, 45, 1410, 886);
  b.addColorStop(0, '#fcfdff');
  b.addColorStop(0.54, '#f1f6ff');
  b.addColorStop(1, '#deeaff');
  box(0, 0, W, H, b);
  for (let i = 0; i < 21; i++) {
    c.beginPath();
    c.moveTo(-10, 720 + i * 16);
    c.bezierCurveTo(800, 520 + i * 9 + 20 * Math.sin(t / 3), 1350, 1020 - i * 19, 1930, 102 + i * 18);
    c.strokeStyle = '#6894f52b';
    c.lineWidth = 1.1;
    c.stroke();
  }
}
function bar(title) {
  c.drawImage(icon, 74, 48, 48, 48);
  text('ZeroWall Science', 137, 72, 32, ink, 700);
  text(title, 1835, 74, 26, mid, 500, 'right');
}
function cursor(x, y, t) {
  group(x, y, 1, 1, () => {
    if (t > 0 && t < 0.5) group(0, 0, 1, 1 - t * 2, () => spot(0, 0, 13 + 100 * t, '#2259de45'));
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(9, 46);
    c.lineTo(20, 30);
    c.lineTo(40, 27);
    c.closePath();
    c.strokeStyle = white;
    c.lineWidth = 7;
    c.stroke();
    c.fillStyle = ink;
    c.fill();
  });
}
const X = (i) => 110 + i * 135,
  Y = (v) => 46 + 100 * (38 - v);
function plot(t, progress = 1, focus = 0, highlight = false) {
  for (let i = 0; i < 5; i++) {
    const y = Y(38 - i);
    line(98, y, 1210, y, rule, 1.8);
    text(38 - i + '°', 65, y, 26, mid, 500, 'right');
  }
  for (let i = 0; i < 9; i++) text('D' + (i - 1), X(i), 494, 25, mid, 500, 'center');
  for (let i = 5; i >= 0; i--) {
    const data = series[i],
      col = tags[i];
    const amount = progress * 8;
    group(0, 0, 1, i ? 0.8 - 0.63 * focus : 1, () => {
      c.lineCap = 'round';
      c.lineJoin = 'round';
      for (let j = 0; j <= amount && j < data.length; j++) {
        if (data[j] === null) continue;
        const x = X(j),
          y = Y(data[j]),
          k = clamp(amount - j);
        if (data[j + 1] != null) line(x, y, x + 135 * k, y + (Y(data[j + 1]) - y) * k, col, i ? 3.6 : 7.7);
        spot(x, y, i ? 5 : 10, col);
        if (!i) spot(x, y, 5, white);
      }
    });
  }
  const a = X(6),
    b = Y(series[0][6]);
  if (highlight)
    group(0, 0, 1, focus, () => {
      spot(a, b, 20 + 6 * Math.sin(t * 3), '#2653ee23');
      spot(a, b, 10, blue);
      spot(a, b, 5, white);
      box(a - 70, b - 88, 140, 54, blue, 12);
      text('34.47°C', a, b - 60, 29, white, 600, 'center');
      box(X(7) - 52, 30, 241, 430, '#d8e4f54f', 14);
      text('缺测', X(7) + 68, b, 34, mid, 600, 'center');
    });
}
function chart(t, first = false) {
  const d = first ? 1 : smooth((t - 2) / 1.4);
  const scale = first ? 1.21 - 0.13 * smooth(t / 3.6) : 1.06 - 0.18 * d;
  group(960 - 650 * scale - (first ? 0 : 207 * d), 199 + (first ? 0 : 90 * d), scale, 1, () => {
    card(-32, -60, 1336, 623);
    plot(t, first ? ease((t + 0.2) / 2.74) : smooth((t + 0.56) / 2.66), d, first ? t > 2.04 : t > 3.52);
  });
  if (!first)
    appear(t - 2.6, 1443, 388, () => {
      text('样本 M01', 0, 0, 42, blue, 600);
      text('7 / 9', -5, 119, 110, ink, 700);
      text('有效测量次数', 0, 238, 35, mid);
    });
}
function workspace(t) {
  const f = smooth((t - 0.5) / 1.22);
  group(960, 494, 1 + 0.038 * f, 1, () => {
    card(-790, -339, 1580, 678);
    box(-784, -333, 314, 666, '#eef3fa', 24);
    for (let i = 0; i < 3; i++) spot(-743 + 26 * i, -294, 8, ['#f48176', '#f5c658', '#61c887'][i]);
    box(-755, -230, 252, 61, white, 13);
    text('＋   新会话', -727, -201, 24, ink, 600);
    ['插件', '自动化任务', '免费搜索', '工作区', '默认工作区'].forEach((s, i) =>
      text(s, -711, -112 + 75 * i, 24, i === 3 ? mid : ink),
    );
    c.drawImage(icon, 112, -236, 85, 85);
    text('ZeroWall Science', 154, -87, 58, ink, 700, 'center');
    ['文献分析', '数据分析', '科研创作'].forEach((s, i) => {
      box(
        -321 + 322 * i,
        0,
        303,
        98,
        i || t < 1.51 ? '#f6f9fc' : '#e9efff',
        16,
        i || t < 1.51 ? rule : blue,
        2,
      );
      text(s, -170 + 322 * i, 48, 32, i || t < 1.51 ? ink : blue, 600, 'center');
    });
    box(-321, 150, 947, 118, white, 23, rule, 2);
    text('＋    输入研究问题', -283, 209, 28, mid);
    spot(565, 209, 30, blue);
    text('↑', 565, 207, 36, white, 600, 'center');
    cursor(500 - 646 * f, 245 - 181 * f, t - 1.79);
  });
}
function paper(t) {
  const k = smooth((t - 1.11) / 1.36);
  group(745 + 143 * k, 467, 1.03 + 0.04 * k, 1, () => {
    group(-568, -270, 1, 1, () => {
      card(-26, -45, 1041, 577);
      text('研究方法', 46, 44, 54, ink, 600);
      for (let j = 0; j < 3; j++) box(48, 128 + j * 37, j === 2 ? 490 : 872, 11, '#dce4ee', 5);
      box(33, 251, 924 * ease((t - 0.16) / 1.72), 84, '#ccf2e6', 8);
      text('缺失的体温记录保留为空值，不作填补。', 48, 293, 43, ink);
      for (let j = 0; j < 3; j++) box(48, 376 + j * 37, j === 2 ? 371 : 882, 11, '#dce4ee', 5);
    });
    appear(t - 1.82, 378, -89, () => {
      card(0, 0, 437, 208);
      text('原文核对', 37, 48, 30, mid, 500);
      text('缺测值如何处理？', 37, 115, 41, ink, 600);
      box(38, 166, 346 * ease((t - 2.36) / 1.38), 5, blue, 2);
    });
  });
  cursor(311 + 766 * smooth((t - 0.12) / 1.7), 509 + 25 * k, t - 1.65);
}
function grid(t, inspect = false) {
  const k = inspect ? 1 : smooth((t - 2.74) / 1.5);

  group(960, 488, 1 + 0.043 * smooth(t / 4), 1, () => {
    card(-784, -316, 1568, 636);
    text('example_cohort.csv', -705, -241, 34, ink, 600);
    text('体温   /   °C', 710, -241, 31, mid, 500, 'right');
    line(-712, -185, 713, -185, rule, 2);
    const pos = (j) => -650 + j * 144;
    for (let i = 0; i < 10; i++) text(i === 0 ? 'ID' : 'D' + (i - 2), pos(i), -132, 27, mid, 600, 'center');
    series.forEach((data, i) => {
      const y = -65 + i * 63;
      const amount = inspect ? 1 : ease(t * 2.2 - i * 0.17);
      group(0, 0, 1, amount, () => {
        if (!i) box(-714, y - 29, 1426 * (inspect ? 1 : ease(t - 0.46)), 58, '#e8efff', 9);
        text(ids[i], pos(0), y, 30, i ? mid : blue, 600, 'center');
        data.forEach((v, j) => {
          const x = pos(j + 1);
          if (v === null && i === 0 && inspect) box(x - 63, y - 27, 126, 54, blue, 9);
          text(
            v === null ? '—' : v.toFixed(2),
            x,
            y,
            29,
            v === null && !i && inspect ? white : ink,
            i ? 400 : 600,
            'center',
          );
        });
      });
    });
    if (!inspect) cursor(-651 + 1290 * smooth((t - 1) / 4.22), -100 + 83 * k, t - 4.75);
    else cursor(378 + 284 * smooth(t / 2.33), -43, t - 1.83);
  });
}
function method(t) {
  const k = smooth((t - 1.69) / 0.52);
  group(960, 484, 0.976 + 0.007 * t, 1, () => {
    card(-624, -287, 1248, 574);
    text('按观测日绘制体温曲线', -539, -192, 54, ink, 600);
    ['核对测量时间', '保留缺测记录'].forEach((s, i) =>
      appear(t - 0.24 * i, -532, -64 + 102 * i, () => {
        spot(25, 0, 24, teal);
        line(14, -1, 23, 7, white, 4);
        line(23, 8, 36, -9, white, 4);
        text(s, 82, 0, 43, ink);
      }),
    );
    box(201, 125, 345, 91, k > 0.8 ? teal : blue, 45);
    text(k > 0.8 ? '开始分析' : '确认方案', 374, 169, 37, white, 600, 'center');
    const u = smooth((t - 0.35) / 1.36);
    cursor(-40 + 493 * u, 28 + 155 * u, t - 1.98);
  });
}
function report(t) {
  const k = smooth((t - 2.8) / 2.7);
  group(960, 480, 1 - 0.14 * k, 1, () => {
    card(-759, -327, 1518, 667);
    text('体温变化研究', -669, -232, 54, ink, 600);
    line(-665, -157, 660, -157, rule, 2);
    group(-693, -97, 0.58, 1, () => plot(2, ease(t / 1.86), 0.4));
    [
      ['方法', '按观测日绘制体温曲线'],
      ['结果', 'M01 有 7 次测量记录'],
      ['局限', '第 6、7 天的变化未知'],
    ].forEach(([key, value], i) =>
      appear(t - 0.32 - i * 0.52, 128, -86 + i * 125, () => {
        text(key, 0, 0, 27, blue, 600);
        text(value, 0, 50, 39, ink, 500);
      }),
    );
    appear(t - 2.7, -627, 257, () => text('↳   example_cohort.csv', 0, 0, 30, mid));
  });
  const m = smooth((t - 5.4) / 1.53);
  if (m > 0)
    group(960, 468, 1, m, () => {
      box(-960, -468, W, H, '#eff5ff');
      ['原始记录', '分析方法', '研究图表'].forEach((s, i) => {
        const x = -532 + 532 * i;
        text(s, x, 0, 63, i === 1 ? blue : ink, 600, 'center');
        if (i !== 2) line(x + 169, 1, x + 358, 1, '#7198ed', 3);
      });
    });
}
function draw(t) {
  background(t);
  if (t < 39.85) {
    const tag =
      t < 3.94
        ? '示例数据'
        : t < 6.26
          ? '界面示意'
          : t < 10.75
            ? '文献分析   /   示例文本'
            : t < 31
              ? '数据分析   /   模拟数据'
              : '科研创作   /   示意';
    if (t < 3.94) chart(t, true);
    else if (t < 6.26) workspace(t - 3.94);
    else if (t < 10.75) paper(t - 6.26);
    else if (t < 16.62) grid(t - 10.75);
    else if (t < 19.49) method(t - 16.62);
    else if (t < 25.36) chart(t - 19.49);
    else if (t < 28.44) grid(t - 25.36, true);
    else if (t < 31) chart(t - 25.19);
    else report(t - 31);
    bar(tag);
  } else {
    const f = t - 39.85;
    appear(f - 0.04, 960, 352, () => c.drawImage(icon, -94, -94, 188, 188));
    appear(f - 0.14, 960, 552, () => text('ZeroWall Science', 0, 0, 101, ink, 700, 'center'));
    appear(f - 0.25, 960, 708, () => text('zerowallscience.org', 0, 0, 43, blue, 500, 'center'));
  }
}
const cuts = [3.94, 6.26, 10.75, 16.62, 19.49, 25.36, 28.44, 31, 39.85];
// Cross blends keep the previous chart visible until the next shot takes its place.
const previous = canvas.constructor;
let held;
function frame(t) {
  const cut = cuts.find((v) => t >= v && t < v + 0.22);
  if (cut !== undefined) {
    if (held?.cut !== cut) {
      draw(cut - 0.001);
      const buffer = new previous(canvas.width, canvas.height);
      buffer.getContext('2d').drawImage(canvas, 0, 0);
      held = { cut, buffer };
    }
    draw(t);
    group(0, 0, 1, 1 - smooth((t - cut) / 0.22), () => c.drawImage(held.buffer, 0, 0, W, H));
  } else {
    held = null;
    draw(t);
  }
}
if (process.argv[2] === 'movie') {
  for (let i = 0; i < 43 * 30; i++) {
    frame(i / 30);
    if (!process.stdout.write(Buffer.from(canvas.data()))) await once(process.stdout, 'drain');
  }
} else
  for (const t of [2.84, 5.72, 8.94, 14, 18.95, 24, 26.86, 33.8, 38.65, 41.7, 4.2, 31.18]) {
    frame(t);
    writeFileSync('artifacts/v2/review/shot' + t + '.jpg', canvas.toBuffer('image/jpeg', 94));
  }
