import { createRequire } from 'node:module';
import { writeFile } from 'node:fs/promises';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser = await chromium.launch({ channel: 'chrome' });
const runs = [];
try {
  for (let i = 0; i < 3; i++) {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
    });
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
    await cdp.send('Network.emulateNetworkConditions', {
      offline: false,
      latency: 80,
      downloadThroughput: 625000,
      uploadThroughput: 125000,
    });
    await page.addInitScript(() => {
      window.vitals = { cls: 0, lcp: 0 };
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.vitals.cls += entry.value;
      }).observe({ type: 'layout-shift', buffered: true });
      new PerformanceObserver((list) => {
        window.vitals.lcp = list.getEntries().at(-1).startTime;
      }).observe({ type: 'largest-contentful-paint', buffered: true });
    });
    let requests = 0,
      bytes = 0;
    page.on('request', () => requests++);
    cdp.on('Network.dataReceived', (e) => (bytes += e.encodedDataLength));
    await page.goto(process.env.SITE_PREVIEW_URL || 'http://127.0.0.1:4323/', { waitUntil: 'commit' });
    await page.waitForTimeout(6500);
    runs.push({ ...(await page.evaluate(() => window.vitals)), requests, bytes });
    await page.close();
  }
  const medians = Object.fromEntries(
    Object.keys(runs[0]).map((key) => [key, runs.map((r) => r[key]).sort((a, b) => a - b)[1]]),
  );
  console.log(medians);
  await writeFile(process.argv[2], JSON.stringify({ medians, runs }, null, 2));
} finally {
  await browser.close();
}
