import { readFile, writeFile, access, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve, join } from 'node:path';
import assert from 'node:assert/strict';
const root = resolve(import.meta.dirname, '..');
const manifest = JSON.parse(await readFile(join(root, 'design/manifest.json'), 'utf8'));
const originalBrand = await readFile(join(root, 'design/branding/zerowall-icon.png'));
const publicBrand = await readFile(join(root, 'public/assets/v2/zerowall-icon.png'));
const builtBrand = await readFile(join(root, 'dist/assets/v2/zerowall-icon.png'));
assert(originalBrand.equals(publicBrand) && originalBrand.equals(builtBrand), 'Supplied icon must be preserved byte for byte');
const originalBrandSha256 = createHash('sha256').update(originalBrand).digest('hex');
const fontManifest = JSON.parse(await readFile(join(root, 'design/font-manifest.json'), 'utf8'));
for (const font of fontManifest.fonts) {
  const bytes = await readFile(join(root, 'dist', font.file));
  assert.equal(createHash('sha256').update(bytes).digest('hex'), font.sha256, font.family + ' local font hash');
  await access(join(root, 'dist', font.licenseFile));
}
const pages = [];
for (const [language, file, canonical] of [['zh-CN','index.html','https://zerowallscience.org/'],['en','en/index.html','https://zerowallscience.org/en/']]) {
  const html = await readFile(join(root, 'dist', file), 'utf8');
  assert(html.includes(`<html lang="${language}">`));
  assert(html.includes(`rel="canonical" href="${canonical}"`));
  if (language === 'zh-CN') assert(html.includes('href="/docs/"'), 'Chinese homepage links to the manual');
  assert(html.includes('hreflang="zh-CN"') && html.includes('hreflang="en"'));
  assert(html.includes('/assets/v2/share-') && html.includes('property="og:image"'));
  assert(html.includes('rel="icon" type="image/png" sizes="512x512" href="/assets/v2/zerowall-icon.png"'));
  assert(!html.includes('brand.svg'), 'The substitute brand must not be referenced');
  assert(html.includes('id="film"') && html.includes('/assets/v3/video/zerowall-promo.mp4'), 'User film is embedded');
  assert(!html.includes('film-caption') && !html.includes('ppt-sample-link') && !html.includes('href="/samples/zerowall-editable-research.pptx"'), 'Removed visible captions and PPTX sample download');
  let previous = -1;
  for (const id of ['agent','knockout','medical','reproduce','presentation','creative','download']) { const index = html.indexOf(`id="${id}"`); assert(index > previous, `${file}: ${id} order`); previous = index; }
  const imageTags = [...html.matchAll(/<img\b[^>]*>/g)].map(match => match[0]);
  const usages = [];
  for (const tag of imageTags) {
    const src = /\ssrc="([^"]+)"/.exec(tag)?.[1]; if (!src) continue;
    assert(src.startsWith('/assets/v2/') || src.startsWith('/assets/v3/'), `Legacy visible image: ${src}`);
    await access(join(root, 'dist', src));
    const alt = /\salt="([^"]*)"/.exec(tag)?.[1]; assert.notEqual(alt, undefined);
    usages.push({ path: src, alt, language, page: `/${file === 'index.html' ? '' : 'en/'}` });
  }
  const native = [...html.matchAll(/<a\b[^>]*data-platform="([^"]+)"[^>]*>/g)];
  assert.equal(native.length, 4);
  const version = html.match(/data-desktop-version="([\d.]+)"/)[1];
  for (const suffix of ['win-x64.exe', 'mac-arm64.dmg', 'mac-x64.dmg', 'linux-x64.AppImage']) {
    const filename = 'zerowall-science-' + version + '-' + suffix;
    const tag = native.find(([, target]) => target === suffix.split('.')[0])?.[0];
    assert(tag?.includes('href="https://zerowall.chengxunkeji.cn/stable/releases/' + version + '/' + filename + '"'));
    assert(tag.includes('download="' + filename + '"'));
  }
  assert(html.match(/href="#download"/g)?.length >= 2);
  for (const item of manifest.assets) item.usages = [...(item.usages || []).filter(use => use.language !== language), ...usages.filter(use => use.path === item.path)];
  pages.push({ file, language, canonical, nativeDownloads: native.length, visibleImages: usages.length, legacyReferences: 0 });
}
for (const item of manifest.assets) {
  const bytes = await readFile(join(root, 'public', item.path));
  assert.equal(createHash('sha256').update(bytes).digest('hex'), item.sha256, item.path);
}
for (const [slug, count] of [['install', 7], ['cloud-account', 12], ['references', 4], ['plugins', 4], ['claude-mode', 3], ['cloud-routing', 3]]) {
  const html = await readFile(join(root, 'dist/docs', slug, 'index.html'), 'utf8');
  const photos = [...html.matchAll(/<section class="doc-step" id="step-(\d+)">([\s\S]*?)<\/section>/g)];
  assert.equal(photos.length, count, `Unexpected step count on ${slug}`);
  for (const [, number, step] of photos) {
    const inline = step.match(/<img src="(\/assets\/docs\/[a-z0-9.-]+\.webp)(?:\?[^"]*)?"/);
    const full = step.match(/href="(\/assets\/docs\/[a-z0-9.-]+\.png)(?:\?[^"]*)?"/);
    assert(inline && full, `Missing screenshot or original for ${slug} step ${number}`);
    await access(join(root, 'dist', inline[1]));
    await access(join(root, 'dist', full[1]));
  }
}
const redirect = await readFile(join(root, 'dist/zh/index.html'), 'utf8'); assert(redirect.includes('url=/'));
manifest.inlineVisuals = [
  { purpose: 'Knockout network comparison', format: 'SVG', source: 'Original illustrative topology, no scientific data', language: 'zh/en' },
  { purpose: 'Research steps, medical study inputs, paper reproduction, PPTX objects and media timeline', format: 'HTML/CSS', source: 'Original bilingual workflow demonstrations', language: 'zh/en' },
  { purpose: 'Workflow progress and controls', format: 'HTML/CSS and Motion JS', source: 'Original pine green interface, native scrolling and reduced-motion fallback', language: 'zh/en' }
];
await writeFile(join(root, 'design/manifest.json'), JSON.stringify(manifest, null, 2));
await mkdir(join(root, 'artifacts/verification'), { recursive: true });
await writeFile(join(root, 'artifacts/verification/static-report.json'), JSON.stringify({ checkedAt: new Date().toISOString(), pages, assets: manifest.assets.length, hashesVerified: true, originalBrandPreserved: true, originalBrandSha256, legacyRedirect: true, passed: true }, null, 2));
console.log(JSON.stringify({ pages: pages.length, assets: manifest.assets.length, legacyReferences: 0, passed: true }));
