// Usage: node scripts/shot.mjs <path> <name> [width] [height] [--at=<selector or pixels>]
// Saves a full-page screenshot of http://localhost:3000<path> to .qa/<name>.png
// With --at it scrolls there first and saves only what fits on the screen. Use
// it for the website's dark sections: the orb is fixed and the cards are
// sticky, so a full-page picture can't show them properly.
//   node scripts/shot.mjs / pricing 1440 900 --at=#pricing
//   node scripts/shot.mjs / steps 1440 900 --at=7200
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const args = process.argv.slice(2);
const at = args.find((arg) => arg.startsWith('--at='))?.slice(5);
const [rawPath = '/', name = 'shot', width = '1440', height = '900'] = args.filter((arg) => !arg.startsWith('--'));
// Git Bash on Windows turns "/signin" into "C:/Program Files/Git/signin".
const path = rawPath.replace(/^[A-Z]:\/Program Files\/Git/i, '') || '/';

mkdirSync('.qa', { recursive: true });
// Playwright's own Chromium, or the Edge that comes with Windows.
const browser = await chromium.launch().catch(() => chromium.launch({ channel: 'msedge' }));
try {
  const page = await browser.newPage({ viewport: { width: +width, height: +height }, hasTouch: +width < 768 });
  page.on('console', (message) => { if (message.type() === 'error') console.log('console error:', message.text()); });
  page.on('pageerror', (error) => console.log('page error:', error.message));
  await page.goto(`http://localhost:3000${path}`, { waitUntil: 'load' });
  await page.waitForTimeout(1500);
  if (at) {
    await page.evaluate((target) => {
      const top = /^\d+$/.test(target)
        ? +target
        : document.querySelector(target).getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top, behavior: 'instant' });
    }, at);
    await page.waitForTimeout(2000);
  } else {
    // scroll through once so scroll-triggered content renders, then back to top
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo({ top: y, behavior: 'instant' }); await new Promise(r => setTimeout(r, 120)); }
      window.scrollTo({ top: 0, behavior: 'instant' });
    });
    await page.waitForTimeout(800);
  }
  await page.screenshot({ path: `.qa/${name}.png`, fullPage: !at });
  console.log(`.qa/${name}.png`, await page.evaluate(() => `scroll width ${document.documentElement.scrollWidth} of ${window.innerWidth}`));
} finally {
  await browser.close();
}
