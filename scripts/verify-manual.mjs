import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'C:/Users/ccf/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const base = process.env.SITE_PREVIEW_URL || 'http://127.0.0.1:4323';
const output = resolve(process.env.BROWSER_OUTPUT_DIR || 'artifacts/manual');
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const errors = [];
try {
  for (const width of [1440, 1280, 768, 390, 320]) {
    const page = await browser.newPage({ viewport: { width, height: 940 }, deviceScaleFactor: width < 961 ? 2 : 1 });
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(base + '/docs/');
    assert.equal(await page.locator('html').getAttribute('lang'), 'zh-CN');
    assert.equal(await page.locator('.doc-entry-grid a').count(), 4);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.screenshot({ path: resolve(output, 'home-' + width + '.png') });
    const query = page.getByRole('searchbox', { name: '搜索文档' });
    await query.fill('上传');
    await query.press('ArrowDown');
    assert.equal(await page.evaluate(() => document.activeElement?.textContent), '添加文件和图片');
    await page.keyboard.press('Escape');
    assert.equal(await query.getAttribute('aria-expanded'), 'false');
    await query.fill('zerowallrmcp');
    assert.deepEqual(await page.locator('.doc-results a').allTextContents(), ['连接和使用 MCP', '使用 ZeroWall MCP']);
    await query.fill('ppt');
    assert.equal(await page.locator('.doc-results a').count(),0);
    await query.fill('生图模型');
    assert((await page.locator('.doc-results a').allTextContents()).includes('配置生图模型'));
    for (const [term, title] of [['香港', '云模型断流与香港节点'], ['自定义插件', '安装和管理自定义插件'], ['拖拽', '拖拽和引用会话与文件'], ['Claude 模式', '使用 Claude Code 模式']]) {
      await query.fill(term);
      assert((await page.locator('.doc-results a').allTextContents()).includes(title), term);
    }
    await page.goto(base + '/docs/install/');
    for (const step of [1, 2, 3, 4, 5, 6, 7]) {
      const photo = page.locator('#step-' + step + ' [data-doc-image] img');
      await photo.scrollIntoViewIfNeeded();
      assert(await photo.evaluate(image => image.decode().then(() => image.naturalWidth > 0)));
    }
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.goto(base + '/docs/cloud-account/');
    assert.equal(await page.locator('.doc-step').count(), 12);
    assert.equal(await page.locator('.doc-step figure').count(), 12);
    for (const step of [3, 5, 8, 9, 10]) {
      const photo = page.locator('#step-' + step + ' [data-doc-image] img');
      await photo.scrollIntoViewIfNeeded();
      assert(await photo.evaluate(image => image.decode().then(() => image.naturalWidth > 0)));
    }
    if (width < 961) {
      await page.locator('.doc-mobile-nav summary').click();
      assert(await page.getByRole('link', { name: '打开左右侧边栏' }).isVisible());
      await page.locator('.doc-mobile-nav summary').click();
      await page.locator('.doc-mobile-toc summary').click();
      await page.locator('.doc-mobile-toc').getByRole('link', { name: '登录现有账户' }).click();
      assert(page.url().endsWith('#step-2'));
    }
    const first = page.locator('[data-doc-image]').first();
    await first.click();
    assert(await page.getByRole('dialog').isVisible());
    const dialog = page.getByRole('dialog');
    const original = dialog.getByRole('img');
    assert((await first.locator('img').evaluate(image => new URL(image.src).pathname)).endsWith('-detail.webp'));
    await original.evaluate(image => image.decode());
    assert((await original.getAttribute('src')).includes('.png'));
    assert((await first.locator('img').evaluate(img => img.naturalWidth)) < (await original.evaluate(img => img.naturalWidth)));
    await dialog.getByRole('button', { name: '原始像素' }).click();
    assert.equal(await dialog.getByRole('button', { name: '适合窗口' }).getAttribute('aria-pressed'), 'true');
    assert(await original.evaluate(image => image.getBoundingClientRect().width === image.naturalWidth));
    if (width === 390) {
      assert(await dialog.locator('.doc-image-stage').evaluate(region => region.scrollWidth > region.clientWidth));
    }
    await page.keyboard.press('Escape');
    await dialog.waitFor({state:'hidden'});
    assert(await first.evaluate(el=>document.activeElement===el));
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.screenshot({ path: resolve(output, 'account-' + width + '.png') });
    await page.close();
  }
  const indexPage = await browser.newPage();
  await indexPage.goto(base + '/docs/');
  const articles = await indexPage.locator('.doc-home-group a').evaluateAll(links => links.map(link => link.href));
  assert.equal(articles.length, 20);
  for (const url of articles) {
    assert.equal((await indexPage.goto(url)).status(), 200);
    assert.equal(await indexPage.locator('h1').count(), 1);
    if (['prompting', 'skills', 'mcp', 'zerowall-mcp', 'image-generation', 'image-models', 'references', 'plugins', 'claude-mode', 'cloud-routing'].some(id => url.endsWith('/' + id + '/'))) {
      assert.equal(await indexPage.locator('.doc-step figure').count(), await indexPage.locator('.doc-step').count(), 'Every tutorial step has a screenshot on ' + url);
    }
    const articleText = await indexPage.locator('main').innerText();
    assert.doesNotMatch(articleText, /(?:^|[^\w.])v?\d+\.\d+\.\d+(?![\w.])/m, url);
    for (const alt of await indexPage.locator('.doc-shot img').evaluateAll(images => images.map(img => img.alt))) {
      assert.doesNotMatch(alt, /(?:^|[^\w.])v?\d+\.\d+\.\d+(?![\w.])/m, url);
    }
    for (const link of await indexPage.locator('.doc-toc a').evaluateAll(links => links.map(link => link.hash))) {
      assert(await indexPage.evaluate(hash => document.getElementById(decodeURIComponent(hash.slice(1))) !== null, link));
    }
    for (const url of await indexPage.locator('.doc-shot').evaluateAll(figures => figures.flatMap(figure => [figure.querySelector('a').href, figure.querySelector('img').src]))) {
      assert.equal((await indexPage.request.get(url)).status(), 200);
    }
  }
  const offline = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });
  await offline.goto(base + '/docs/update/');
  assert(await offline.getByRole('navigation', { name: '章节导航' }).isVisible());
  assert.equal(await offline.locator('.doc-step').count(), 12);
  assert.equal((await offline.request.get(base + '/docs/not-a-page/')).status(), 404);
  assert.equal((await offline.request.get(base + '/docs/samples/shapes.png')).status(), 200);
  assert.deepEqual(errors, []);
  console.log('中文手册在 1440、1280、768、390、320 像素和无脚本场景通过浏览器验证');
} finally {
  await browser.close();
}
