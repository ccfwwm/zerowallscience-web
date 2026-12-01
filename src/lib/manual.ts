import { getCollection, render } from 'astro:content';
import { screenshotManifest } from '../data/manual-screenshots';

const order = [
  'install', 'cloud-account', 'setup', 'models', 'chat', 'files', 'sidebars', 'references',
  'prompting', 'skills', 'plugins', 'claude-mode', 'mcp', 'zerowall-mcp', 'powerpoint', 'image-generation', 'image-models',
  'troubleshooting', 'cloud-routing', 'update', 'release-notes',
];
export const groups = ['快速开始', '日常使用', '进阶功能', '更新与帮助'];

export const manual = (await getCollection('manual')).sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
export const docUrl = (id: string) => '/docs/' + id + '/';

export const articleHeadings = new Map(await Promise.all(manual.map(async item => [item.id, (await render(item)).headings.map(heading => heading.text)] as const)));

export function stepImage(id: string, step: number) {
  const name = id + '-' + String(step).padStart(2, '0');
  const photo = screenshotManifest[name];
  if (!photo) return undefined;
  const path = '/assets/docs/' + photo.file;
  return { ...photo, url: path + '-detail.webp?v=3', full: path + '.png?v=3' };
}
