import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
const { chromium, webkit } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.SITE_PREVIEW_URL || 'http://127.0.0.1:4323';
const out = process.env.BROWSER_OUTPUT_DIR || 'artifacts/review/film';
await mkdir(out, { recursive: true });
const issues = [];
for (const engine of [chromium, webkit]) {
  const browser = await engine.launch(engine === chromium ? { channel: 'chrome' } : {});
  try {
    for (const width of [390, 1440, 320, 768, 1280]) {
      const en = width === 1440 || width === 768;
      const page = await browser.newPage({
        viewport: { width, height: 844 },
        isMobile: width <= 390,
        hasTouch: width <= 390,
      });
      const id = engine.name() + '-' + width;
      page.setDefaultTimeout(9000);
      let media = [];
      page.on('request', (r) => {
        if (/\.mp4/.test(r.url())) media.push(r.url());
      });
      page.on('pageerror', (e) => issues.push([id, e.message]));
      try {
        await page.goto(base + (en ? '/en/' : '/'));
        await page.waitForTimeout(800);
        const film = page.locator('.cinema video');
        const watch = page.locator('[data-watch]');
        const tracks = () =>
          film.evaluate((v) => [...v.textTracks].filter((t) => t.mode === 'showing').map((t) => t.language));
        const playing = () =>
          page.waitForFunction(() => {
            const v = document.querySelector('.cinema video');
            return v.currentTime > 0 && !v.paused && v.readyState >= 2;
          });
        assert(!media.some((url) => /science(-mobile)?\.mp4/.test(url)));
        assert.equal(media.length, 0);
        assert.equal((await watch.innerText()).trim(), '');
        assert(await watch.getAttribute('aria-label'));
        await watch.click();
        await playing();
        assert(await page.locator('[data-teaser]').evaluate((v) => v.classList.contains('at-rest')));
        assert(
          await film.evaluate(
            (v) =>
              !v.muted &&
              v.volume > 0 &&
              Math.abs(v.duration - 25) < 0.1 &&
              v.videoWidth === (innerWidth <= 700 ? 1920 : 2560),
          ),
        );
        assert.deepEqual(await tracks(), ['mul']);
        await film.evaluate((v) => (v.currentTime = 15.58));
        await page.waitForFunction(() =>
          [...document.querySelector('.cinema video').textTracks].some((t) => t.activeCues?.length),
        );
        assert(
          await film.evaluate((v) =>
            [...v.textTracks].find((t) => t.mode === 'showing').activeCues[0].text.includes('\n'),
          ),
        );
        assert.equal(
          await page
            .locator('.cinema header,.cinema footer,.cinema [data-dialogue],.cinema select,.cinema a')
            .count(),
          0,
        );
        assert.match(
          await film.evaluate((v) => [...v.textTracks].find((t) => t.mode === 'showing').activeCues[0].text),
          /找到适合你的图表/,
        );
        assert.equal(await film.evaluate((v) => v.playbackRate), 1);
        if (width <= 768) {
          const layout = await film.evaluate((v) => [v.clientWidth, v.clientHeight]);
          assert.equal(layout[0], width);
          assert(layout[1] >= Math.floor((width * 9) / 16) + 140);
        }
        await page.screenshot({ path: out + '/' + id + '.png' });
        assert(
          await page
            .locator('.cinema')
            .evaluate(
              (d) =>
                d.scrollWidth <= d.clientWidth + 1 &&
                d.querySelector('video').clientHeight === d.clientHeight,
            ),
        );
        await film.evaluate(
          (v, lang) => {
            for (const t of v.textTracks) t.mode = t.language === lang ? 'showing' : 'disabled';
          },
          en ? 'zh' : 'en',
        );
        assert.deepEqual(await tracks(), [en ? 'zh' : 'en']);
        await film.evaluate((v) => {
          for (const t of v.textTracks) t.mode = 'disabled';
        });
        assert.deepEqual(await tracks(), []);
        await page.keyboard.press('Escape');
        await page.waitForFunction(() => !document.querySelector('.cinema').open);
        assert(await film.evaluate((v) => v.paused));
        if (engine === chromium) assert(await watch.evaluate((a) => document.activeElement === a));
        await watch.click();
        await playing();
        await film.evaluate((v) => (v.currentTime = 24.8));
        await page.waitForFunction(() => document.querySelector('.cinema video').ended);
        await film.evaluate((v) => v.play());
        await playing();
        assert(await film.evaluate((v) => v.currentTime < 4));
        await page.locator('[data-close]').click();
        await page.locator('.cinema').waitFor({ state: 'hidden' });
        await page.locator('.hero [data-download-trigger]').click();
        await page.waitForURL('**/#download');
        assert(await film.evaluate((v) => v.paused));
        await page.locator('[data-platform-choice="mac-x64"]').click();
        await page.locator('.nav-download').click();
        assert.match(await page.locator('[data-download-primary]').getAttribute('href'), /mac-x64\.dmg$/);
        console.log(id, 'passed');
      } catch (e) {
        issues.push([id, e.message.slice(0, 210)]);
        console.log(
          id,
          e.message.slice(0, 230),
          await page.evaluate(() => [
            document.querySelector('.cinema [role=status]')?.innerText,
            document.querySelector('.cinema video')?.error?.message,
          ]),
        );
      } finally {
        await page.close();
      }
    }
    if (engine === chromium) {
      const page = await browser.newPage({ reducedMotion: 'reduce' });
      page.setDefaultTimeout(7000);
      await page.route('**/science.mp4', (r) => r.abort());
      await page.goto(base);
      await page.locator('[data-watch]').click();
      await page.locator('[data-replay]').waitFor();
      await page.unroute('**/science.mp4');
      await page.locator('[data-replay]').click();
      await page.waitForFunction(() => document.querySelector('.cinema video').currentTime > 0);
      await page.locator('[data-close]').click();
      await page.locator('.cinema').waitFor({ state: 'hidden' });
      await page.close();
      console.log('Media failure and retry passed');
    }
  } finally {
    await browser.close();
  }
}
assert.deepEqual(issues, []);
