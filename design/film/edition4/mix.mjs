// One Mandarin performance. All pickups below are from that same take.
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { seconds, cues } from './timeline.mjs';

const root = 'artifacts/narration/';
const delivery = root + 'delivery/';
const out = 'public/media/workbench-v3/';
const time = (s) => new Date(Math.round(s * 1000)).toISOString().slice(11, 23);
for (const lang of ['mul', 'zh', 'en']) {
  const lines = cues.map(
    (q) => time(q.a) + ' --> ' + time(q.b) + '\n' + (lang === 'mul' ? q.zh + '\n' + q.en : q[lang]),
  );
  writeFileSync(out + lang + '.vtt', 'WEBVTT\n\n' + lines.join('\n\n') + '\n');
}
writeFileSync(
  delivery + '真人配音台本.txt',
  [
    'ZeroWall Science  ·  36 秒普通话配音台本',
    '请由同一位男声以自然对话语速录制，保留问句语气。按下方时间入句，34 秒起留给片尾。',
    'ZeroWall Science 读作 Zero Wall Science。zerowallrmcp 读作 Zero Wall R M C P，后四个字母分别读。R 读英文字母。',
    '请交付 48 kHz WAV 干声，从片头开始计时，包含开头和结尾留白。',
    '',
    ...cues.map((q) => time(q.a).slice(3) + ' – ' + time(q.b).slice(3) + '   ' + q.zh),
  ].join('\n') + '\n',
);

function cutVoice() {
  const wav = readFileSync(root + 'private/voice1.wav');
  const rate = 48000;
  assert(
    wav.toString('ascii', 36, 40) === 'data' &&
      wav.readUInt16LE(20) === 1 &&
      wav.readUInt16LE(22) === 2 &&
      wav.readUInt32LE(24) === rate &&
      wav.readUInt16LE(34) === 16,
  );
  const output = Buffer.alloc(44 + seconds * rate * 4);
  wav.copy(output, 0, 0, 44);
  let cursor = 0;
  function place(at, ...edits) {
    assert(cursor <= Math.round(at * rate));
    cursor = Math.round(at * rate);
    for (const edit of edits) {
      if (typeof edit === 'number') {
        cursor += Math.round(edit * rate);
        continue;
      }
      const [a, b, v = 1] = edit;
      const start = Math.round(a * rate),
        n = Math.round(b * rate) - start;
      for (let i = 0; i < n; i++) {
        const amp = v * Math.sin((Math.min(1, i / 270, (n - 1 - i) / 270) * Math.PI) / 2) ** 2;
        for (let ch = 0; ch < 2; ch++) {
          const sample = wav.readInt16LE(44 + 4 * (start + i) + 2 * ch);
          output.writeInt16LE(Math.round(sample * amp), 44 + 4 * (cursor + i) + 2 * ch);
        }
      }
      cursor += n;
    }
  }
  place(0.26, [0.28, 3.44]);
  place(3.8, [3.68, 5.7], [40.276, 40.719, 0.94], 0.016, [6.327, 7.38]);
  place(7.56, [7.54, 11.2]);
  place(
    11.5,
    [11.42, 14.932],
    0.014,
    [40.276, 40.709, 0.92],
    0.04,
    [16.68, 19.557],
    0.006,
    [21.813, 22.27],
    [19.943, 20.26, 1.35],
  );
  place(19.88, [23.12, 25.05]);
  place(21.93, [25.15, 25.857], 0.025, [9.742, 9.897], 0.02, [26.276, 26.68], [28.18, 29.44]);
  place(25.09, [29.57, 33.8]);
  place(29.58, [33.98, 37.237], [31.314, 31.48], 0.008, [37.435, 38.45]);
  output.writeUInt32LE(output.length - 8, 4);
  output.writeUInt32LE(output.length - 44, 40);
  const name = root + 'voice.wav';
  writeFileSync(name, output);
  return name;
}
// A time-aligned studio recording can be substituted without changing pictures or captions.
const voice = process.env.STUDIO_WAV || cutVoice();
const ff = (...args) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...args]);
ff(
  '-i',
  'artifacts/film/source/score.wav',
  '-af',
  'atrim=start=45:end=81,asetpts=PTS-STARTPTS,volume=0.58,afade=t=in:d=0.65,afade=t=out:st=34.6:d=1.35',
  delivery + 'score.wav',
);
ff(
  '-i',
  voice,
  '-i',
  delivery + 'score.wav',
  '-filter_complex',
  '[0:a]highpass=f=68,acompressor=threshold=0.13:ratio=2:attack=10:release=120,volume=2.45,aresample=48000,aformat=channel_layouts=stereo[v];[v][1:a]amix=inputs=2:normalize=0,alimiter=limit=0.88:level=false,atrim=duration=36[a]',
  '-map',
  '[a]',
  root + 'master.wav',
);
