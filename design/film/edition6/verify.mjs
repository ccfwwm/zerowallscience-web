// Inspect decoded frames, including every cut, without buffering full-resolution video.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { seconds } from './timeline.mjs';
const path = 'public/media/workbench-v3/';
const frameSize = 64 * 36;
function verify(file, duration) {
  const gray = execFileSync(
    'ffmpeg',
    [
      '-v',
      'error',
      '-xerror',
      '-i',
      file,
      '-vf',
      'scale=64:36:flags=area,format=gray',
      '-f',
      'rawvideo',
      'pipe:1',
    ],
    { maxBuffer: 4 * 1024 ** 2 },
  );
  const frames = gray.length / frameSize;
  assert.equal(frames, Math.round(duration * 30), file);
  const luma = Array.from({ length: frames }, (_, i) => {
    const pixels = gray.subarray(frameSize * i, frameSize * (i + 1));
    return pixels.reduce((sum, p) => sum + p, 0) / frameSize;
  });
  console.log(file, { frames, min: Math.round(Math.min(...luma)), dark: luma.filter((v) => v < 100).length });
  assert(Math.min(...luma) >= 175, 'Unexpected dark frame in ' + file);
}
verify(path + 'science.mp4', seconds);
verify(path + 'science-mobile.mp4', seconds);
verify(path + 'tour.mp4', 9.7);
verify('artifacts/bright6/delivery/ZeroWall-Science-1440p-CN-EN.mp4', seconds);
