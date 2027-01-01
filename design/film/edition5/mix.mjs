// One Mandarin performance. All pickups below are from that same take.
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { seconds, cues } from './timeline.mjs';

const root = 'artifacts/workbench5/';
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
    '请由同一位男声以自然对话语速录制，保留问句语气。按下方时间入句，33.5 秒起留给片尾。',
    'ZeroWall Science 读作 Zero Wall Science。R 读英文字母。',
    '请交付 48 kHz WAV 干声，从片头开始计时，包含开头和结尾留白。',
    '',
    ...cues.map((q) => time(q.a).slice(3) + ' – ' + time(q.b).slice(3) + '   ' + q.zh),
  ].join('\n') + '\n',
);

function cutVoice() {
  const wav = readFileSync(root + 'private/narrator.wav');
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
  place(0.26, [0.27, 3.54]);
  place(3.77, [3.88, 5.82]);
  place(5.87, [5.986, 6.402], 0.022, [41.853, 43.38], 0.17, [43.69, 44.59]);
  place(9.36, [9.01, 9.267, 1.1], 0.048, [9.469, 10.109, 1.1], 0.16, [28.2, 28.629, 1.22], [14.106, 14.63]);
  place(11.94, [14.924, 17.96]);
  place(15.72, [18.29, 20]);
  place(18.1, [22.66, 24.06], 0.005, [24.5, 25.22]);
  place(20.67, [26.259, 28.04]);
  place(22.8, [28.12, 30.9, 1.17]);
  place(26.12, [32.43, 35.75]);
  place(29.89, [35.903, 39.45]);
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
  'atrim=start=45:end=81,asetpts=PTS-STARTPTS,volume=0.49,afade=t=in:d=0.65,afade=t=out:st=34.6:d=1.35',
  delivery + 'score.wav',
);
ff(
  '-i',
  voice,
  '-i',
  delivery + 'score.wav',
  '-filter_complex',
  '[0:a]highpass=f=68,acompressor=threshold=0.085:ratio=2.3:attack=7:release=130,volume=3.93,aresample=48000,aformat=channel_layouts=stereo[v];[v][1:a]amix=inputs=2:normalize=0,alimiter=limit=0.88:level=false,atrim=duration=36[a]',
  '-map',
  '[a]',
  root + 'master.wav',
);
