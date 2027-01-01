import { cues, seconds } from '../design/film/edition6/timeline.mjs';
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
        const film = page.locator('#feature');
        const watch = page.locator('[data-watch]');
        const tracks = () =>
          film.evaluate((v) => [...v.textTracks].filter((t) => t.mode === 'showing').map((t) => t.language));
        const playing = () =>
          page.waitForFunction(() => {
            const v = document.querySelector('#feature');
            return v.currentTime > 0 && !v.paused && v.readyState >= 2;
          });
        assert(!media.some((url) => /science(-mobile)?\.mp4/.test(url)));
        assert.equal(await page.locator('#hero [data-watch], dialog video,nav [data-watch]').count(), 0);
        await watch.scrollIntoViewIfNeeded();
        await page.waitForFunction(() => document.querySelector('[data-preview]').currentTime > 0.08);
        assert(
          await page
            .locator('[data-preview]')
            .evaluate((v) => v.loop && v.muted && !v.paused && v.playsInline),
        );
        assert(media.length && media.every((url) => new URL(url).pathname.endsWith('/tour.mp4')));
        await page.screenshot({ path: out + '/' + id + '-preview.png' });
        assert(
          await page
            .locator('.player')
            .evaluate(
              (e) =>
                e.clientWidth === document.documentElement.clientWidth &&
                getComputedStyle(e).borderRadius === '0px' &&
                getComputedStyle(e).boxShadow === 'none',
            ),
        );
        assert.equal((await watch.innerText()).trim(), '');
        assert(await watch.getAttribute('aria-label'));
        await watch.click();
        await playing();
        assert.equal(await page.locator('dialog[open]').count(), 0);
        assert(await page.locator('[data-preview]').evaluate((v) => v.paused && v.hidden));
        assert(await film.evaluate((v) => v.controls && v.playsInline && v.currentTime < 3));
        assert(
          await film.evaluate(
            (v, duration) =>
              !v.muted &&
              v.volume > 0 &&
              Math.abs(v.duration - duration) < 0.1 &&
              v.videoWidth === (innerWidth <= 700 ? 1920 : 2560),
            seconds,
          ),
        );
        assert.deepEqual(await tracks(), ['mul']);
        await film.evaluate((v, time) => (v.currentTime = time), cues[1].a + 0.4);
        await page.waitForFunction(() =>
          [...document.querySelector('#feature').textTracks].some((t) => t.activeCues?.[0]?.text.includes('left off')),
        );
        assert(
          await film.evaluate((v) =>
            [...v.textTracks].find((t) => t.mode === 'showing').activeCues[0].text.includes('\n'),
          ),
        );
        assert.equal(
          await page
            .locator('#film header,#film footer,#film [data-dialogue],#film select,#film a:visible')
            .count(),
          0,
        );
        assert.match(
          await film.evaluate((v) => [...v.textTracks].find((t) => t.mode === 'showing').activeCues[0].text),
          /你可以从上次的记录接着做。\npick up where you left off\./,
        );
        assert.equal(await film.evaluate((v) => v.playbackRate), 1);
        assert.equal(await film.evaluate((v) => v.clientWidth), width);
        if (width <= 768) {
          const layout = await film.evaluate((v) => [v.clientWidth, v.clientHeight]);
          assert.equal(layout[0], width);
          assert(layout[1] >= Math.floor((width * 9) / 16) + 140);
        }
        await page.screenshot({ path: out + '/' + id + '.png' });
        assert(
          await page
            .locator('.player')
            .evaluate(
              (d) =>
                d.scrollWidth <= d.clientWidth + 1 &&
                d.querySelector('#feature').clientHeight === d.clientHeight,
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
        await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
        await page.waitForFunction(() => document.querySelector('#feature').paused);
        await film.scrollIntoViewIfNeeded();
        assert(await film.evaluate((v) => v.paused));
        await film.evaluate((v) => {
          v.currentTime = v.duration - 0.3;
          return v.play();
        });
        await watch.waitFor();
        assert(await film.evaluate((v) => v.hidden && v.ended));
        await page.waitForFunction(() => !document.querySelector('[data-preview]').paused);
        await watch.click();
        await playing();
        assert(await film.evaluate((v) => v.currentTime < 3));
        assert.deepEqual(await tracks(), []);
        await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
        await page.waitForFunction(() => document.querySelector('#feature').paused);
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
          e.stack.slice(0, 420),
          await page.evaluate(() => [
            document.querySelector('[data-preview]')?.currentTime,
            document.querySelector('#feature')?.error?.message,
          ]),
        );
      } finally {
        await page.close();
      }
    }
    if (engine === chromium) {
      const page = await browser.newPage({ reducedMotion: 'reduce' });
      page.setDefaultTimeout(7000);
      const fullMovie = (url) => url.pathname.endsWith('/science.mp4');
      await page.route(fullMovie, (r) => r.abort());
      await page.goto(base);
      await page.locator('[data-watch]').click();
      await page.locator('[data-replay]').waitFor();
      await page.unroute(fullMovie);
      await page.locator('[data-replay]').click();
      await page.waitForFunction(() => document.querySelector('#feature').currentTime > 0);
      assert(await page.locator('[data-preview]').evaluate((v) => !v.src));
      await page.close();
      console.log('Media failure and retry passed');
    }
  } finally {
    await browser.close();
  }
}
assert.deepEqual(issues, []);
