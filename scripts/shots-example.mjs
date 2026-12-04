// node shots.mjs <repoDir> <outDir>  — phone screenshots of padel-score (hub portrait, scoreboard landscape)
import { chromium } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname, normalize } from 'node:path';
const [root, out] = process.argv.slice(2);
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml' };
const server = createServer(async (q, r) => { const p = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)); try { const b = await readFile(join(root, p.endsWith('/') ? p + 'index.html' : p)); r.writeHead(200, { 'content-type': T[extname(p)] || 'text/html' }).end(b); } catch { r.writeHead(404).end(); } });
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const URL_ = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch({ channel: 'chrome' });
async function ctx(width, height) {
  const c = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 3, locale: 'en-GB', hasTouch: true, isMobile: true, serviceWorkers: 'block', reducedMotion: 'no-preference' });
  const page = await c.newPage();
  await page.addInitScript(() => { localStorage.setItem('padel-score.lang', 'en'); if (!localStorage.getItem('padel-score.setup')) localStorage.setItem('padel-score.setup', JSON.stringify({ muted: true, voiceInput: false })); });
  return page;
}
let p = await ctx(390, 844);
await p.goto(URL_); await p.waitForTimeout(900);
await p.screenshot({ path: join(out, 'intro.png') });
await p.waitForTimeout(3500);
await p.screenshot({ path: join(out, 'hub.png') });
await p.goto(URL_ + '#/setup'); await p.waitForTimeout(800);
await p.screenshot({ path: join(out, 'setup.png') });
p = await ctx(844, 390);
await p.goto(URL_ + '#/setup');
await p.locator('#setupForm button[type=submit]').click();
await p.locator('.board').waitFor(); await p.waitForTimeout(2500);
const tap = async (t) => { const b = await p.locator(`.half.h-${t}`).boundingBox(); await p.mouse.click(b.x + b.width / 2, b.y + b.height * 0.6); await p.waitForTimeout(700); };
for (const t of 'rrrr bbbb rrrr rbrbr'.replace(/ /g, '')) await tap(t === 'r' ? 'red' : 'blue');
await p.waitForTimeout(2500);
await p.screenshot({ path: join(out, 'board.png') });
await browser.close(); server.close();
