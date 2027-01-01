import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { cues, seconds, shots } from './timeline.mjs';
const root = 'artifacts/research8/';
for (const name of ['web', 'recording', 'frames', 'assets', 'delivery', 'work', 'log'])
  mkdirSync(root + name, { recursive: true });
const stamp = (t) => new Date(Math.round(t * 1000)).toISOString().slice(11, 23);
const ff = (...args) =>
  execFileSync('ffmpeg', ['-nostdin', '-y', '-v', 'error', ...args], { maxBuffer: 18 * 1024 * 1024 });
assert.equal(shots[0][0], 0);
for (const [i, cue] of cues.entries()) {
  assert(cue.a >= shots[i][0] && cue.b < shots[i + 1][0] && cue.a < cue.b);
  assert(!/组会|模拟数据|lab meeting/i.test(cue.zh + cue.en));
}
assert.equal(shots.at(-1)[0], 117);
for (const lang of ['mul', 'zh', 'en']) {
  const lines = cues.map(
    (q) => stamp(q.a) + ' --> ' + stamp(q.b) + '\n' + (lang === 'mul' ? q.zh + '\n' + q.en : q[lang]),
  );
  writeFileSync(root + 'web/' + lang + '.vtt', 'WEBVTT\n\n' + lines.join('\n\n') + '\n');
  writeFileSync(
    root + 'recording/' + lang + '.srt',
    lines.map((s, i) => i + 1 + '\n' + s.replace(/(\d\d)\.(\d{3})/g, '$1,$2')).join('\n\n') + '\n',
  );
}
writeFileSync(
  root + 'recording/普通话录音稿.txt',
  [
    'ZeroWall Science     研究工作流     02:00',
    '由一位普通话男声以专业、自然的语气连贯录制。逐句按下方中文读稿。AI 逐字母读，R 读英文字母 R。末尾留三秒配乐。',
    '请使用获准用于宣传片及网站的独立人声录音。建议 WAV 48 kHz。',
    '',
    ...cues.map(({ a, b, zh }) => stamp(a).slice(3) + ' --> ' + stamp(b).slice(3) + '    ' + zh),
  ].join('\n') + '\n',
);
writeFileSync(
  root + 'recording/分镜.tsv',
  ['开始\t镜头\t章节\t中文\tEnglish', ...shots.map(([a, ...rest]) => [stamp(a), ...rest].join('\t'))].join(
    '\n',
  ),
);
const catalog = JSON.parse(readFileSync('src/data/platform-catalog.json', 'utf8')).modules;
const pca = catalog.find((m) => m.module_id === 'FigureYa101PCA');
const file = readFileSync('public' + pca.preview_html, 'utf8');
writeFileSync(
  root + 'assets/figure.png',
  Buffer.from(file.match(/<img[^>]*?src="data:image\/png;base64,([^"]+)"/)[1], 'base64'),
);

const score = root + 'recording/score.wav';
ff(
  '-i',
  'artifacts/film/source/score.wav',
  '-filter_complex',
  '[0:a]asplit[a][b];[a]atrim=0:69,asetpts=PTS-STARTPTS[x];[b]atrim=35:90,asetpts=PTS-STARTPTS[y];[x][y]acrossfade=d=4:c1=qsin:c2=qsin,afade=in:d=0.36,afade=out:st=116:d=3.9,loudnorm=I=-18:LRA=9:TP=-2',
  '-ar',
  '48000',
  '-ac',
  '2',
  score,
);
