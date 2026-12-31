// The edit list and subtitles share a single clock. Keep all masters outside public.
import { writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../../', import.meta.url));
process.chdir(root);
const audio = 'artifacts/film/source/',
  media = 'public/media/fieldnotes-v1/';
mkdirSync(media, { recursive: true });
// segment, in, out, destination, spoken line, translation
const cuts = [
  [
    1,
    0.82,
    5.68,
    0.8,
    '一张图里的变化，能追溯到哪一条原始记录？',
    'Can you trace a change in a chart\nback to its source?',
  ],
  [
    1,
    5.88,
    11.83,
    6.1,
    '在 ZeroWall Science，把研究问题、文献和数据，\n放进同一个工作台。',
    'Bring your questions, papers and data together\nin ZeroWall Science.',
  ],
  [1, 11.9, 13.64, 13.1, '从一个问题出发。', 'Start with a question.'],
  [1, 15.34, 16.5, 16.4, '回到原文。', 'Return to the original paper.'],
  [
    2,
    0.2,
    5.22,
    18.6,
    '把需要进一步验证的想法，留在这次会话里。',
    'Keep ideas that need further testing\nin the conversation.',
  ],
  [2, 8.65, 11.48, 26, '六个样本，九个时间点。', 'Six samples. Nine time points.'],
  [3, 0.18, 2.1, 36.6, '确认计算方法，', 'Confirm the method.'],
  [3, 4.94, 7.1, 38.58, '就可以开始分析。', 'Then run the analysis.'],
  [3, 9.35, 12.19, 45.6, '有一个细节值得注意。', 'One detail stands out.'],
  [4, 2.25, 6.51, 54.7, '最后两个时间点，确实没有记录。', 'The last two observations are indeed missing.'],
  [
    4,
    6.52,
    12.62,
    60.7,
    '把图表、分析方法和需要说明的局限，\n整理成报告提纲。',
    'Organize figures, methods and limitations\ninto a report outline.',
  ],
  [4, 15.19, 17.95, 68.35, '找到适合自己数据的图形。', 'Find the right chart for your data.'],
  [5, 0.17, 1.94, 73.05, '在细胞研究中，', 'In cell research,'],
  [5, 3.94, 6.98, 75, '提出需要实验验证的假设。', 'form hypotheses to test experimentally.'],
  [
    5,
    7,
    11.94,
    79.1,
    '从第一篇论文，到每一张有据可查的图表。',
    'From your first paper to figures\nyou can trace back to their sources.',
  ],
  [
    5,
    12.34,
    17.33,
    84.1,
    'ZeroWall Science，你的智能科研工作台。',
    'ZeroWall Science. Your AI research workspace.',
  ],
];
const stamps = (s) => new Date(Math.round(s * 1000)).toISOString().slice(11, 23);
const contexts = [
  [29.3, 34.9, '检查分组、时间点和缺失值', 'Check groups, time points and missing values.'],
  [49, 53.65, '样本 M01 只有七次有效测量', 'Sample M01 has only seven valid measurements.'],
];
const cues = cuts
  .map(([, a, b, t, z, e]) => [t, t + b - a, z, e])
  .concat(contexts)
  .sort((a, b) => a[0] - b[0]);
writeFileSync('design/film/narration.json', JSON.stringify(cues, null, 2) + '\n');
for (const [i, lang] of ['zh', 'en'].entries()) {
  writeFileSync(
    media + lang + '.vtt',
    'WEBVTT\n\n' + cues.map((c) => stamps(c[0]) + ' --> ' + stamps(c[1]) + '\n' + c[i + 2] + '\n').join('\n'),
  );
}
function ff(...args) {
  execFileSync('ffmpeg', ['-y', '-v', 'error', ...args], { stdio: 'inherit' });
}
const work = 'artifacts/film/';
const layers = [];
// Normalize each spoken phrase before mixing, with short fades at edit points.
for (const [i, [n, a, b, t]] of cuts.entries()) {
  const dst = work + 'line' + i + '.wav';
  ff(
    '-ss',
    String(a),
    '-t',
    String(b - a),
    '-i',
    audio + 'clean' + n + '.wav',
    '-af',
    'highpass=f=70,' +
      (i === 7 ? 'volume=21dB' : i === 11 ? 'volume=16dB' : 'loudnorm=I=-17:LRA=8:TP=-2') +
      ',afade=t=in:d=0.045,afade=t=out:st=' +
      (b - a - 0.065) +
      ':d=0.055',
    '-ar',
    '48000',
    dst,
  );
  layers.push([dst, t]);
}
const foley = [
  [0, 1.85, 0],
  [7, 9.95, 4.83],
  [2.25, 3.4, 10.48],
  [5.1, 6.4, 16.04],
  [0, 1.8, 22.9],
  [2.25, 3.4, 32.8],
  [5.1, 6.4, 38.52],
  [7, 9.94, 41.7],
  [2.25, 3.45, 54],
  [5.1, 6.45, 60.08],
  [0, 1.86, 66.36],
  [7, 9.96, 71],
  [0, 2, 82.65],
];
function mix(rows, dst) {
  let args = [],
    g = '';
  rows.forEach(([src, t, a = 0, b = 90], i) => {
    args.push('-ss', String(a), '-t', String(b - a), '-i', src);
    g += '[' + i + ':a]adelay=' + Math.round(t * 1000) + '|' + Math.round(t * 1000) + '[s' + i + '];';
  });
  g +=
    rows.map((_, i) => '[s' + i + ']').join('') +
    'amix=inputs=' +
    rows.length +
    ':normalize=0,apad=whole_dur=90[out]';
  ff(...args, '-filter_complex', g, '-map', '[out]', '-t', '90', '-ar', '48000', dst);
}
mix(layers, audio + 'mandarin.wav');
mix(
  foley.map(([a, b, t]) => [audio + 'foley.wav', t, a, b]),
  audio + 'effects.wav',
);
ff(
  '-i',
  audio + 'mandarin.wav',
  '-i',
  audio + 'score.wav',
  '-i',
  audio + 'effects.wav',
  '-filter_complex',
  '[0:a]aformat=sample_fmts=dbl:channel_layouts=stereo,asplit[vox][key];[1:a]volume=1.45,aformat=sample_fmts=dbl:channel_layouts=stereo[bed];[bed][key]sidechaincompress=threshold=0.025:ratio=2:attack=30:release=550,aformat=sample_fmts=dbl:channel_layouts=stereo[ducked];[2:a]volume=0.32[fx];[vox][ducked][fx]amix=inputs=3:normalize=0,alimiter=limit=0.87:level=false,afade=t=out:st=89:d=1[mix]',
  '-map',
  '[mix]',
  '-t',
  '90',
  '-ar',
  '48000',
  audio + 'master.wav',
);
