// All dialogue comes from the same original Mandarin performance used in edition 5.
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { cues, seconds } from './timeline.mjs';

const root = 'artifacts/bright6/';
const out = 'public/media/workbench-v3/';
const stamp = (t) => new Date(Math.round(t * 1000)).toISOString().slice(11, 23);
for (const lang of ['mul', 'zh', 'en']) {
  const lines = cues.map(
    (q) => stamp(q.a) + ' --> ' + stamp(q.b) + '\n' + (lang === 'mul' ? q.zh + '\n' + q.en : q[lang]),
  );
  writeFileSync(out + lang + '.vtt', 'WEBVTT\n\n' + lines.join('\n\n') + '\n');
}
const ff = (...args) =>
  execFileSync('ffmpeg', ['-nostdin', '-v', 'error', '-y', ...args], { maxBuffer: 16 * 1024 * 1024 });
const base = 'artifacts/workbench5/';
const raw = base + 'private/narrator.wav';
// In/out times are in the dry vocal stems, before pitch-preserving tempo adjustment.
const cuts = [
  [3.814, 5.598, 1.23],
  [5.827, 8.81, 1.22],
  [9.316, 11.435, 1.18],
  [11.939, 14.94, 1.2],
  [15.71, 17.379, 1.2],
  [18.085, 20.285, 1.23],
  [20.65, 22.48, 1.2],
  [22.81, 25.56, 1.21],
  [31.067, 32.28, 1.14, raw],
  [26.124, 29.36, 1.225],
  [29.91, 33.36, 1.205],
];
function retime() {
  const output = Buffer.alloc(seconds * 48000 * 4);
  assert.equal(cuts.length, cues.length);
  let end = 0;
  for (const [i, [a, b, speed, input = base + 'voice.wav']] of cuts.entries()) {
    const audio = ff(
      '-ss',
      String(a),
      '-t',
      String(b - a),
      '-i',
      input,
      '-af',
      'afade=t=in:d=0.009,afade=t=out:st=' + (b - a - 0.035) + ':d=0.032,atempo=' + speed,
      '-ar',
      '48000',
      '-ac',
      '2',
      '-f',
      's16le',
      'pipe:1',
    );
    const start = 4 * Math.round(48000 * cues[i].a);
    assert(start >= end && start + audio.length <= output.length, 'Overlapping clip ' + i);
    audio.copy(output, start);
    end = start + audio.length;
  }
  const wav = Buffer.concat([readFileSync(raw).subarray(0, 44), output]);
  wav.writeUInt32LE(wav.length - 8, 4);
  wav.writeUInt32LE(output.length, 40);
  writeFileSync(root + 'voice.wav', wav);
  return root + 'voice.wav';
}
const voice = process.env.STUDIO_WAV || retime();
ff(
  '-i',
  voice,
  '-i',
  'artifacts/film/source/score.wav',
  '-filter_complex',
  '[0:a]highpass=f=68,acompressor=threshold=0.089:ratio=2.1:attack=6:release=110,volume=4.18,aresample=48000,aformat=channel_layouts=stereo[v];' +
    '[1:a]atrim=start=50:end=81,asetpts=PTS-STARTPTS,atempo=1.185,volume=0.50,afade=t=in:d=0.3,afade=t=out:st=24.5:d=1.45[m];' +
    '[v][m]amix=inputs=2:normalize=0,alimiter=limit=0.87:level=false,atrim=duration=' +
    seconds +
    '[mix]',
  '-map',
  '[mix]',
  root + 'master.wav',
);
