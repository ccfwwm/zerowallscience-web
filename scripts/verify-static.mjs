import { filmPath, originalPath } from '../src/lib/film-assets.mjs';
import { cues, seconds } from '../design/film/edition8/timeline.mjs';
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
const backup = await readFile(join(root, 'dist', originalPath, 'overview.mp4'));
assert(backup.equals(await readFile(join(root, 'dist', filmPath, 'science-mobile.mp4'))), 'Old preview link must play the current feature');
assert.match(filmPath, /^\/media\/research-[a-f0-9]{16}\/$/);
for (const [language, file, canonical] of [['zh-CN','index.html','https://zerowallscience.org/'],['en','en/index.html','https://zerowallscience.org/en/']]) {
  const html = await readFile(join(root, 'dist', file), 'utf8');
  assert(html.includes(`<html lang="${language}">`));
  assert(html.includes(`rel="canonical" href="${canonical}"`));
  if (language === 'zh-CN') assert(html.includes('href="/docs/"'), 'Chinese homepage links to the manual');
  assert(html.includes('hreflang="zh-CN"') && html.includes('hreflang="en"'));
  assert(html.includes('/assets/v2/share-') && html.includes('property="og:image"'));
  assert(html.includes('rel="icon" type="image/png" sizes="512x512" href="/assets/v2/zerowall-icon.png"'));
  assert(!html.includes('brand.svg'), 'The substitute brand must not be referenced');
  assert.equal((html.match(/data-cellgemma-tab/g)||[]).length,4);
  assert((html.match(/data-reveal/g)||[]).length>=6);
  assert.equal((html.match(/data-task=/g)||[]).length,6);
  assert(html.includes('data-watch') && html.includes('data-teaser') && html.includes('data-contact'))
  for (const asset of ['tour.mp4','tour.webp','science.mp4','science-mobile.mp4','zh.vtt','en.vtt','mul.vtt']) {
    const name=filmPath+asset
    assert(html.includes(name), name)
    const media=await readFile(join(root,'dist',name))
    assert(media.equals(await readFile(join(root,'public',originalPath,asset))), name)
    assert(media.length > (asset.endsWith(".mp4") ? 1000000 : 600))
    if(asset.endsWith('.vtt')){
      const vtt=media.toString()
      assert(vtt.startsWith('WEBVTT'))
      const lang = asset.slice(0,-4)
      const blocks = vtt.trim().split(/\n\n/).slice(1)
      assert.equal(blocks.length, cues.length)
      assert.equal(cues[0].zh, '同一批样本，为什么两次分析的结果不同？')
      assert(cues[2].a - cues[1].b > 1)
      assert.doesNotMatch(vtt,/组会|lab meeting/i)
      assert.match(vtt,/论文|paper/i)
      assert.match(vtt,/标准化|scaling/i)
      assert.match(vtt,/远程 R|remote R/i)
      assert.match(vtt,/抽样|sampling units/i)
      assert.match(vtt,/引文|citations/i)
      assert.equal(seconds,120)
      const stamp = t => new Date(Math.round(t*1000)).toISOString().slice(11,23)
      for (const [i, cue] of cues.entries()) {
        assert(cue.a >= (cues[i-1]?.b ?? 0) && cue.b > cue.a && cue.b <= seconds)
        const text = lang === 'mul' ? cue.zh+'\n'+cue.en : cue[lang]
        assert.equal(blocks[i],stamp(cue.a)+' --> '+stamp(cue.b)+'\n'+text)
      }
      assert(!/模拟数据|sample data|M01|体温/i.test(vtt))
    }
    if(asset.endsWith('.mp4'))assert(media.indexOf('moov')>0 && media.indexOf('moov')<media.indexOf('mdat'))
  }
  assert(!html.includes('观看宣传片') && !html.includes('Watch film') && !html.includes('01:30'))
  assert(html.includes('class="helix"') && html.includes('srclang="mul"'))
  assert(!/模拟数据|体温|M01|example_cohort|data-dialogue|community-section|sample data|data-cc/i.test(html))
  assert(!/data-watch|data-motion-toggle/.test(html.match(/<nav [\s\S]*?<\/nav>/)?.[0] || ''))
  assert(!/<dialog[^>]*class="cinema"/.test(html))
  const film = html.match(/<section id="film"[\s\S]*?<\/section>/)?.[0] || ''
  assert(film.includes('data-preview') && film.includes('data-watch') && film.includes('id="feature"'))
  assert.equal((html.match(/data-watch/g)||[]).length,1)
  assert.equal((html.match(/data-scene=/g)||[]).length,11)
  assert(/<h1[^>]*>\s*ZeroWall Science/.test(html))
  const hero = html.match(/<section id="hero"[\s\S]*?<\/section>/)?.[0] || ''
  assert.match(hero, /href="#workflow"/)
  assert.match(hero, language === 'zh-CN' ? /同一个项目/ : /one project/)
  assert.match(hero, language === 'zh-CN' ? /分析结果/ : /compare results/)
  assert.doesNotMatch(html,/组会|lab meeting/i)
  assert.doesNotMatch(film, /data-quick|overview\.mp4|id="overview"|0:23|workbench-v3/)
  assert.equal((film.match(/<a\s/g)||[]).length,1)
  assert.doesNotMatch(hero, /zerowallrmcp|GEO|NHANES|FAERS/i)
  const analysis = html.match(/<article id="data"[\s\S]*?<\/article>/)?.[0] || ''
  for (const name of ['Python','SSH','zerowallrmcp','GEO','NHANES']) assert(analysis.includes(name),name)
  // Case URLs retain their original identifiers. Check the copy, including inactive tabs.
  const main = html.match(/<main\b[\s\S]*?<\/main>/)?.[0] || ''
  assert.doesNotMatch(main.replace(/<[^>]+>/g, ''), /Zotero|FigureYa/i)
  assert.match(main, /FAERS/)
  assert.equal((html.match(/data-flow=/g)||[]).length,11)
  assert.equal((html.match(/class="legend"/g)||[]).length,33)
  const photos=[...html.matchAll(/data-photo="([^"]+)"/g)]
  assert.equal(photos.length,6)
  for (const [,src] of photos) await access(join(root,'dist',src))
  const footer=html.match(/<footer [\s\S]*?<\/footer>/)?.[0]||''
  assert(footer.includes('data-contact') && footer.includes('href="https://github.com/ccfwwm/zerowallscience"') && (footer.match(/<a /g)||[]).length===3)
  assert(/<dialog[^>]*id="community"/.test(html))
  let previous = -1;
  for (const id of ['hero','film','workflow','research','platform','capabilities','cellgemma','download','community']) { const index = html.indexOf(`id="${id}"`); assert(index > previous, `${file}: ${id} order`); previous = index; }
  const imageTags = [...html.matchAll(/<img\b[^>]*>/g)].map(match => match[0]);
  const usages = [];
  for (const tag of imageTags) {
    const src = /\ssrc="([^"]+)"/.exec(tag)?.[1]; if (!src) continue;
    assert(src.startsWith('/assets/v2/') || src.startsWith('/assets/v3/') || src.startsWith('/assets/portal/') || src.startsWith('/figureya/'), `Legacy visible image: ${src}`);
    await access(join(root, 'dist', src));
    const alt = /\salt="([^"]*)"/.exec(tag)?.[1]; assert.notEqual(alt, undefined);
    usages.push({ path: src, alt, language, page: `/${file === 'index.html' ? '' : 'en/'}` });
  }
  const native = [...html.matchAll(/<a\b[^>]*data-platform="([^"]+)"[^>]*>/g)];
  assert.equal(native.length, 4);
  const version = html.match(/data-desktop-version="([\d.]+)"/)[1];
  for (const suffix of ['win-x64.exe', 'mac-arm64.dmg', 'mac-x64.dmg', 'linux-x64.AppImage']) {
    const filename = 'zerowall-science-' + version + '-' + suffix;
    const target = suffix.split('.')[0];
    const tag = native.find(([, value]) => value === target)?.[0];
    assert(tag?.includes('href="https://zerowall.chengxunkeji.cn/newui/releases/' + version + '/' + target + '/' + filename + '"'));
    assert(tag.includes('download="' + filename + '"'));
  }
  assert(html.match(/href="#download"/g)?.length >= 2);
  for (const item of manifest.assets) item.usages = [...(item.usages || []).filter(use => use.language !== language), ...usages.filter(use => use.path === item.path)];
  pages.push({ file, language, canonical, nativeDownloads: native.length, visibleImages: usages.length, legacyReferences: 0 });
}
const art = JSON.parse(await readFile(join(root, 'design/portal-prompts.json'), 'utf8'));
const illustrations = Object.keys({...art.prompts, ...art.directions}).map(name => '/assets/portal/' + name + '.webp');
assert.deepEqual(manifest.assets.map(a => a.path).filter(path => path.startsWith('/assets/portal/')).sort(), illustrations.sort());
for (const item of manifest.assets) {
  const bytes = await readFile(join(root, 'public', item.path));
  assert.equal(createHash('sha256').update(bytes).digest('hex'), item.sha256, item.path);
  if (illustrations.includes(item.path)) assert(bytes.equals(await readFile(join(root, 'dist', item.path))), item.path);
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
const snapshot=JSON.parse(await readFile(join(root,'src/data/platform-catalog.json'),'utf8'));
const retired=/\bpptx?\b|powerpoint|视频创作|音乐创作|zerowall-promo|\/showcase\/api\//i;
const routes=['','platform/','showcase/',...snapshot.modules.map(m=>'showcase/'+m.module_id+'/')];
for(const prefix of ['/','/en/']) for(const path of routes){
  const href=prefix+path;
  const html=await readFile(join(root,'dist',href,'index.html'),'utf8');
  assert(!retired.test(html),href);
  assert(html.includes('rel="canonical" href="https://zerowallscience.org'+href+'"'),href);
  assert.equal((html.match(/<h1\b/g)||[]).length,1,href);
  if(path==='platform/') assert(html.includes('id="cellgemma"') && html.includes('id="cap-client"'));
  if(path==='showcase/') assert.equal((html.match(/<a\b[^>]* data-module-detail\b/g)||[]).length,snapshot.modules.length);
  if(path.startsWith('showcase/FigureYa')) assert(html.includes('data-copy'),href);
}
const {readdir}=await import('node:fs/promises');
for(const file of await readdir(join(root,'dist/docs'),{recursive:true})){
  if(file.endsWith('.html')) assert(!retired.test(await readFile(join(root,'dist/docs',file),'utf8')),file);
}
const assets=new Set(snapshot.modules.flatMap(m=>[m.preview_image,m.preview_html]).filter(Boolean));
for(const asset of assets){
  const bytes=await readFile(join(root,'dist',asset));
  assert.equal(createHash('sha256').update(bytes).digest('hex'),asset.slice(10,74));
  if(asset.endsWith('.html')) assert(!/<(script|iframe|object|form|embed)\b/i.test(bytes.toString()),asset);
}
console.log('Verified',routes.length*2,'portal routes and',assets.size,'unique previews');
await mkdir(join(root, 'artifacts/verification'), { recursive: true });
await writeFile(join(root, 'artifacts/verification/static-report.json'), JSON.stringify({ checkedAt: new Date().toISOString(), pages, portalRoutes:routes.length*2, uniquePreviews:assets.size, assets: manifest.assets.length, hashesVerified: true, originalBrandPreserved: true, originalBrandSha256, legacyRedirect: true, passed: true }, null, 2));
console.log(JSON.stringify({ pages: pages.length, assets: manifest.assets.length, legacyReferences: 0, passed: true }));
