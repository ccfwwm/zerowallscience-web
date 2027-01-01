import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
const base = process.env.SITE_PREVIEW_URL || 'http://127.0.0.1:4323';
const dir = 'artifacts/review/interactions';
await mkdir(dir, { recursive: true });
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 920 },
    permissions: ['clipboard-read', 'clipboard-write'],
  });
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'platform', { value: 'MacIntel' });
    Object.defineProperty(navigator, 'userAgentData', {
      value: {
        getHighEntropyValues: () =>
          new Promise((resolve) => {
            window.resolveArchitecture = resolve;
          }),
      },
    });
  });
  await page.goto(base + '/#data');
  await page.waitForTimeout(900);
  const task = page.locator('#data');
  await task.waitFor();
  await page.screenshot({ path: dir + '/data.png' });
  await page.locator('[data-motion-toggle]').click();
  await page.locator('[data-platform-choice="mac-x64"]').click();
  await page.evaluate(() => window.resolveArchitecture({ architecture: 'arm' }));
  await page.locator('[data-copy-download]').click();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), base + '/#download');
  assert.match(await page.locator('[data-download-primary]').getAttribute('href'), /mac-x64.dmg/);
  await page.locator('.language-link').click();
  await page.waitForURL('**/en/#data');
  await page.locator('#data').waitFor();
  assert.equal(await page.locator('[data-motion-toggle]').getAttribute('aria-pressed'), 'true');
  assert.equal(await page.locator('[data-teaser]').getAttribute('src'), null);
  await page.goto(base + '/en/showcase/?family=heatmap&page=2');
  const card = page.locator('.module-card:visible').nth(1);
  const id = await card.getAttribute('data-case');
  await card.click();
  await page.locator('[data-next-module]').click();
  await page.locator('[data-directory]').click();
  await page.waitForURL('**/showcase/?family=heatmap&page=2#case-' + id);
  await page.waitForTimeout(320);
  assert.equal(await page.locator('.module-card:focus').getAttribute('data-case'), id);
  await page.goto(base + '/platform/');
  assert.equal(await page.locator('.nav-links a').nth(2).getAttribute('href'), '#cellgemma');
  await page.locator('.nav-links a').nth(2).click();
  assert(await page.locator('#cellgemma').evaluate((el) => el.getBoundingClientRect().top >= 64));
  assert.deepEqual(errors, []);
  console.log(
    'Deep links, delayed Mac detection, copy, language, motion, multi-step history and focus passed',
  );
  const mobile = await browser.newPage({
    isMobile: true,
    hasTouch: true,
    userAgent: 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Mobile',
    viewport: { width: 390, height: 844 },
  });
  await mobile.addInitScript(() => Object.defineProperty(navigator.connection, 'saveData', { value: true }));
  await mobile.goto(base);
  await mobile.waitForTimeout(500);
  assert.equal(await mobile.locator('[data-teaser]').getAttribute('src'), null);
  assert.equal(await mobile.locator('[data-download-primary]').getAttribute('aria-disabled'), 'true');
  await mobile.goto(base + '/#writing');
  await mobile.waitForSelector('html[data-ready]');
  assert(await mobile.locator('#writing').isVisible());
  assert(
    await mobile
      .locator('.task-tabs')
      .evaluate(
        (el) => el.getBoundingClientRect().top >= 60 && el.getBoundingClientRect().bottom < innerHeight,
      ),
  );
  await mobile.goto(base + '/#film');
  await mobile.locator('[data-preview]').scrollIntoViewIfNeeded();
  assert(await mobile.locator('[data-preview]').evaluate((v) => !v.src));
  const noJs = await browser.newPage({ javaScriptEnabled: false });
  await noJs.goto(base);
  assert.equal(await noJs.locator('[data-download-card][download]').count(), 4);
  assert.equal(await noJs.locator('.task:visible').count(), 6);
  assert.match(await noJs.locator('[data-watch]').getAttribute('href'), /science.mp4/);
  console.log('Mobile, save data and script-free fallbacks passed');
} finally {
  await browser.close();
}
