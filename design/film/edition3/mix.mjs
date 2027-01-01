// Source in / out (seconds), timing and bilingual copy share one timeline.
import { execFileSync } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
const dir = 'artifacts/v3/',
  media = 'public/media/workbench-v3/';
mkdirSync(media, { recursive: true });
const cues = [
  [
    0.26,
    2.06,
    '现在，打开科研工作台。',
    'Open your research workbench.',
    [
      [20, 4.757, 5.354],
      [0, 11.47, 12.14],
      [0, 12.37, 13.52],
    ],
  ],
  [
    2.21,
    4.22,
    '从你的文献库里直接提问。',
    'Ask questions across your library.',
    [
      [20, 8.93, 10.42],
      [20, 12.003, 12.941],
    ],
  ],
  [
    4.43,
    6.58,
    '对照多篇文献，找到相关段落。',
    'Compare papers and find key passages.',
    [
      [20, 14.305, 15.54],
      [1, 6.21, 7.91],
    ],
  ],
  [
    6.77,
    8.55,
    '回到原文，逐条核对。',
    'Check each claim against the text.',
    [
      [1, 8.45, 9.72],
      [1, 10.05, 11.42],
    ],
  ],
  [9.62, 10.82, '接入专业工具。', 'Connect specialist tools.', [[21, 4.749, 6.03]]],
  [
    11.35,
    12.62,
    '确认分析方法。',
    'Review the analysis plan.',
    [
      [2, 11.94, 12.65],
      [2, 12.81, 13.64],
    ],
  ],
  [14.03, 14.95, '需要绘图？', 'Ready to plot?', [[22, 0.29, 1.17]]],
  [15.16, 16.83, '找到适合你的图表。', 'Find the right chart.', [[22, 3.29, 4.74]]],
  [
    17.26,
    19.5,
    '把图表、分析方法写进报告。',
    'Include figures and methods in your report.',
    [
      [4, 0.31, 1.13],
      [4, 1.56, 2.55],
      [4, 4.58, 5.56],
    ],
  ],
  [
    19.95,
    21.65,
    '每一步，都有据可查。',
    'Trace every step back to its source.',
    [
      [4, 9.42, 10.16],
      [4, 10.44, 11.62],
    ],
  ],
  [
    22.18,
    23.86,
    'ZeroWall Science',
    'ZeroWall Science',
    [
      [14, 12.44, 13.35],
      [14, 13.66, 14.34],
    ],
  ],
];
const length = 25;
function ff(...args) {
  execFileSync('ffmpeg', ['-v', 'error', '-y', ...args]);
}
// Match the average power of voiced 40 ms frames, excluding pauses and breaths.
function level(take, a, b) {
  const raw = execFileSync('ffmpeg', [
    '-v',
    'error',
    '-ss',
    String(a),
    '-t',
    String(b - a),
    '-i',
    dir + take + '.wav',
    '-ac',
    '1',
    '-ar',
    '24000',
    '-f',
    'f32le',
    '-',
  ]);
  const signal = new Float32Array(raw.buffer, raw.byteOffset, raw.byteLength / 4);
  const energy = [];
  for (let k = 0; k < signal.length; k += 960) {
    const frame = signal.subarray(k, k + 960);
    energy.push(frame.reduce((sum, x) => sum + x * x, 0) / frame.length);
  }
  const active = energy.filter((x) => x > Math.max(...energy) * 0.024);
  return Math.sqrt((0.018 * active.length) / active.reduce((a, b) => a + b, 0));
}
const filters = [],
  streams = [];
cues.forEach(([start, end, cn, en, parts], i) => {
  const labels = [];
  let total = 0;
  parts.forEach(([id, a, b], j) => {
    const take =
      id >= 20
        ? 'private/edition' + (id - 20) + 'a'
        : '../v2/source/' + (id < 10 ? 'male' : 'retake') + (id % 10);
    const label = 'cut' + i + 'p' + j;
    streams.push('-ss', String(a), '-t', String(b - a), '-i', dir + take + '.wav');
    filters.push(
      '[' +
        (streams.length / 6 - 1) +
        ':a]volume=' +
        level(take, a, b) +
        ',afade=t=in:d=0.014,afade=t=out:st=' +
        (b - a - 0.022) +
        ':d=.02[' +
        label +
        ']',
    );
    labels.push('[' + label + ']');
    total += b - a;
  });
  const rate = Math.max(1.02, (total - 0.02) / (end - start));
  filters.push(
    labels.join('') +
      'concat=n=' +
      labels.length +
      ':v=0:a=1,highpass=f=65,atempo=' +
      rate +
      ',aformat=sample_rates=48000:channel_layouts=stereo,adelay=' +
      Math.round(start * 1000) +
      ':all=1[v' +
      i +
      ']',
  );
});
filters.push(
  cues.map((_, i) => '[v' + i + ']').join('') +
    'amix=inputs=' +
    cues.length +
    ':normalize=0,apad=whole_dur=25[out]',
);
ff(
  ...streams,
  '-filter_complex',
  filters.join(';').replaceAll('d=.02', 'd=0.02'),
  '-map',
  '[out]',
  '-ar',
  '48000',
  dir + 'speech.wav',
);
ff(
  '-i',
  dir + 'speech.wav',
  '-i',
  'artifacts/film/source/score.wav',
  '-i',
  'artifacts/film/source/foley.wav',
  '-filter_complex',
  '[1:a]atrim=32:45,asetpts=PTS-STARTPTS[a];[1:a]atrim=76:90,asetpts=PTS-STARTPTS[b];[a][b]acrossfade=d=2,volume=1.25[music];[2:a]atrim=0:1.7,volume=0.18,adelay=12235:all=1[fx];[0:a]volume=1.05[v];[v][music][fx]amix=inputs=3:normalize=0,alimiter=limit=0.89:level=false,afade=t=out:st=23.9:d=1.1[out]',
  '-map',
  '[out]',
  '-t',
  String(length),
  '-ar',
  '48000',
  dir + 'master.wav',
);
const stamp = (n) => new Date(n * 1000).toISOString().slice(11, 23);
for (const lan of ['zh', 'en', 'mul']) {
  const vtt = cues
    .map(
      ([s, e, zh, en]) =>
        stamp(s) +
        ' --> ' +
        stamp(e) +
        '\n' +
        (lan === 'zh' || en === zh ? zh : lan === 'en' ? en : zh + '\n' + en) +
        '\n',
    )
    .join('\n');
  writeFileSync(media + lan + '.vtt', 'WEBVTT\n\n' + vtt);
}
