import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

export const filmFiles = [
  'science.mp4', 'science-mobile.mp4', 'tour.mp4', 'tour.webp', 'mul.vtt', 'zh.vtt', 'en.vtt',
];
export const originalPath = '/media/workbench-v3/';

// All variants, the poster, preview and captions belong to the same release.
const release = createHash('sha256');
for (const file of filmFiles) {
  release.update(file).update(readFileSync('public' + originalPath + file));
}
export const filmPath = '/media/research-' + release.digest('hex').slice(0, 16) + '/';
