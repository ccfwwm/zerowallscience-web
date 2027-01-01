// Source in / out (seconds), timing and bilingual copy share one timeline.
import { execFileSync } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
const dir = 'artifacts/v2/',
  media = 'public/media/fieldnotes-v2/';
mkdirSync(media, { recursive: true });
const cues = [
  [
    0.55,
    3.78,
    '一条曲线，为什么在这里停了下来？',
    'Why does this line stop here?',
    [
      [0, 0.71, 1.77],
      [0, 2.14, 4.57],
    ],
  ],
  [
    4.07,
    5.87,
    '打开科研工作台。',
    'Open the research workbench.',
    [
      [0, 11.47, 12.14],
      [0, 12.37, 13.52],
    ],
  ],
  [6.43, 8.05, '找到相关段落。', 'Find the relevant passage.', [[1, 6.21, 7.91]]],
  [
    8.17,
    10.46,
    '回到原文，逐条核对。',
    'Check each point against the source.',
    [
      [1, 8.45, 9.72],
      [1, 10.05, 11.42],
    ],
  ],
  [
    10.91,
    13.62,
    '这份表格里，有九个时间点。',
    'The table covers nine time points.',
    [
      [12, 0.4, 1.44],
      [12, 1.966, 2.32],
      [12, 4.212, 5.4],
    ],
  ],
  [
    13.86,
    16.41,
    '核对每一次测量的时间。',
    'Check when each reading was taken.',
    [
      [12, 8.38, 8.99],
      [12, 9.4, 11.26],
    ],
  ],
  [
    16.87,
    19.5,
    '确认分析方法后，保留空值。',
    'Confirm the method. Keep missing values blank.',
    [
      [12, 12, 13.73],
      [2, 14.22, 15.32],
    ],
  ],
  [19.65, 21.29, '画出体温曲线。', 'Plot the temperature curves.', [[12, 15.68, 17.23]]],
  [21.64, 23.22, '再看第一个样本。', 'Look at the first sample.', [[3, 2.19, 3.38]]],
  [
    23.36,
    25.12,
    '只有七次测量。',
    'Only seven readings.',
    [
      [13, 3.34, 4.48],
      [13, 5.057, 5.5],
    ],
  ],
  [
    25.5,
    28.22,
    '最后两天，确实没有记录。',
    'The last two days have no data.',
    [
      [3, 8.36, 9.43],
      [3, 9.81, 10.87],
      [0, 10.32, 10.8],
    ],
  ],
  [
    28.56,
    30.77,
    '所以，曲线停在这里。',
    'That’s where the line ends.',
    [
      [13, 12.12, 12.65],
      [0, 1.18, 1.74],
      [13, 13.491, 14.16],
    ],
  ],
  [
    31.18,
    34.12,
    '把图表、分析方法写进报告。',
    'Include the chart and method in the report.',
    [
      [4, 0.31, 1.13],
      [4, 1.56, 2.55],
      [4, 4.58, 5.56],
    ],
  ],
  [
    34.5,
    37.23,
    '从一篇文献，到一张图表。',
    'From the first paper to the final figure.',
    [
      [4, 6.15, 7.58],
      [4, 7.85, 9.02],
    ],
  ],
  [
    37.35,
    39.58,
    '每一步，都有据可查。',
    'Trace the evidence at every step.',
    [
      [4, 9.42, 10.16],
      [4, 10.44, 11.62],
    ],
  ],
  [
    40.3,
    42.3,
    'ZeroWall Science',
    'ZeroWall Science',
    [
      [14, 12.44, 13.35],
      [14, 13.66, 14.34],
    ],
  ],
];
const length = 43;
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
    dir + 'source/' + take + '.wav',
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
    const take = (id < 10 ? 'male' : 'retake') + (id % 10);
    const label = 'cut' + i + 'p' + j;
    streams.push('-ss', String(a), '-t', String(b - a), '-i', dir + 'source/' + take + '.wav');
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
  const rate = Math.max(0.98, total / (end - start));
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
    ':normalize=0,apad=whole_dur=43[out]',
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
  '[1:a]atrim=0:31,asetpts=PTS-STARTPTS[a];[1:a]atrim=76:90,asetpts=PTS-STARTPTS[b];[a][b]acrossfade=d=2,volume=0.95[music];[2:a]atrim=0:1.7,volume=0.18,adelay=3350:all=1[fx];[0:a]volume=1.05[v];[v][music][fx]amix=inputs=3:normalize=0,alimiter=limit=0.89:level=false,afade=t=out:st=42:d=1[out]',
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
