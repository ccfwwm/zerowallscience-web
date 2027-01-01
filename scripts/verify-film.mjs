import { cues, seconds } from '../design/film/edition8/timeline.mjs';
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
          film.evaluate((v) => [...v.textTracks].filter((t) => t.mode === 'hidden').map((t) => t.language));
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
                e.clientWidth < document.documentElement.clientWidth &&
                e.clientWidth <= 1024 &&
                e.clientWidth >= Math.min(850, document.documentElement.clientWidth * 0.83) &&
                Math.abs(e.clientHeight - (e.clientWidth * 9) / 16) < 1 &&
                Math.abs(
                  e.getBoundingClientRect().left * 2 + e.clientWidth - document.documentElement.clientWidth,
                ) <= 1,
            ),
        );
        assert.equal((await watch.innerText()).trim(), '');
        assert(await watch.getAttribute('aria-label'));
        assert.equal(await page.locator('#film a, #film [data-quick]').count(), 1);
        assert.equal(await page.locator('#overview').count(), 0);
        // Simulate a late native cuechange. Inline captions should still follow
        // the video clock on first play, across gaps and after seeking.
        if (width === 390)
          await film.evaluate((v) =>
            v.textTracks[0].addEventListener('cuechange', (e) => e.stopImmediatePropagation(), true),
          );
        const before = await page.locator('.player').boundingBox();
        await watch.click();
        await playing();
        assert.equal(await page.locator('dialog[open]').count(), 0);
        assert(await page.locator('[data-preview]').evaluate((v) => v.paused && v.hidden));
        assert(await film.evaluate((v) => !v.controls && v.playsInline && v.currentTime < 3));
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
        const subtitles = page.locator('[data-subtitles]');
        await page.waitForFunction(
          (line) => document.querySelector('[data-subtitles]')?.textContent.includes(line),
          cues[0].zh,
        );
        assert.deepEqual(await subtitles.locator('div').allTextContents(), [cues[0].zh, cues[0].en]);
        if (width === 390) {
          await film.evaluate((v, time) => (v.currentTime = time), cues[0].b - 0.24);
          await page.waitForFunction(() => {
            const v = document.querySelector('#feature');
            return !v.seeking && !document.querySelector('[data-subtitles]').textContent.trim();
          });
          assert((await film.evaluate((v) => v.currentTime)) < cues[1].a);
        }
        // The second line ends well before the next shot. Seeking into the
        // pause must clear both lines, including any previous active cue.
        await film.evaluate((v, time) => (v.currentTime = time), cues[1].b + 0.2);
        await page.waitForFunction(() => {
          const v = document.querySelector('#feature');
          return !v.seeking && !document.querySelector('[data-subtitles]').textContent.trim();
        });
        assert((await film.evaluate((v) => v.currentTime)) < cues[2].a);
        await film.evaluate((v, time) => (v.currentTime = time), cues[1].a + 0.4);
        await page.waitForFunction(() =>
          [...document.querySelector('#feature').textTracks].some((t) =>
            t.activeCues?.[0]?.text.includes('Trace a figure'),
          ),
        );
        assert(
          await film.evaluate((v) =>
            [...v.textTracks].find((t) => t.mode === 'hidden').activeCues[0].text.includes('\n'),
          ),
        );
        assert.equal(
          await page.locator('#film header,#film footer,#film [data-dialogue],#film a:visible').count(),
          0,
        );
        assert.match(
          await film.evaluate((v) => [...v.textTracks].find((t) => t.mode === 'hidden').activeCues[0].text),
          /从图表，追到原始数据。\nTrace a figure back to its source data\./,
        );
        assert.equal(await film.evaluate((v) => v.playbackRate), 1);
        const after = await film.boundingBox();
        assert.equal(after.width, before.width);
        assert.equal(after.height, before.height);
        assert(after.y + after.height <= 845);
        assert(after.y >= 60);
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
        const controls = page.locator('[data-controls]');
        assert(await controls.isVisible());
        assert.match(await controls.locator('[data-subtitles]').innerText(), /Trace a figure/);
        assert(
          await controls.evaluate(
            (el) =>
              el.scrollWidth <= el.clientWidth + 1 && el.getBoundingClientRect().bottom <= innerHeight + 1,
          ),
        );
        await controls.locator('[data-toggle]').click();
        assert(await film.evaluate((v) => v.paused));
        await controls.locator('[data-volume]').click();
        assert(await film.evaluate((v) => v.muted));
        const lang = en ? 'zh' : 'en';
        await controls.locator('select').selectOption(lang);
        assert.deepEqual(await tracks(), [lang]);
        await page.waitForFunction(
          (l) => document.querySelector('[data-subtitles] [lang^=' + l + ']').textContent.length > 1,
          lang,
        );
        await controls.locator('select').selectOption('off');
        assert.deepEqual(await tracks(), []);
        await controls.locator('[data-toggle]').click();
        await playing();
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
        // Even the former quick-tour corner must now start the full, narrated film.
        await watch.click({ position: { x: 55, y: Math.floor(before.height) - 36 } });
        await playing();
        assert(await film.evaluate((v) => v.duration === 120 && v.currentTime < 3 && v.playsInline));
        assert(!media.some((url) => url.includes('overview.mp4')));
        await page.keyboard.press('Escape');
        assert(await film.evaluate((v) => v.paused && v.hidden));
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
