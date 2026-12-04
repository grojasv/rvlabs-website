import { chromium } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname, normalize } from 'node:path';
const [root, out] = process.argv.slice(2);
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2' };
const server = createServer(async (q, r) => { const p = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)); try { const b = await readFile(join(root, p.endsWith('/') ? p + 'index.html' : p)); r.writeHead(200, { 'content-type': T[extname(p)] || 'text/html' }).end(b); } catch { r.writeHead(404).end(); } });
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const U = `http://127.0.0.1:${server.address().port}/`;
const br = await chromium.launch({ channel: 'chrome' });
const errs = [];
async function page(w, h, opts = {}) { const c = await br.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, ...opts }); const p = await c.newPage(); p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('requestfailed', (r) => errs.push('failed ' + r.url())); return p; }
const ok = (c, m) => { console.log(c ? 'ok  ' : 'FAIL', m); if (!c) process.exitCode = 1; };
let p = await page(1280, 800);
await p.goto(U); await p.waitForTimeout(500);
ok(await p.locator('#boot').isVisible(), 'boot screen shows on first open');
await p.screenshot({ path: join(out, 'boot.png') });
await p.waitForTimeout(2800);
ok(!(await p.locator('#boot').isVisible()), 'boot screen ends by itself');
await p.screenshot({ path: join(out, 'desktop.png'), fullPage: true });
await p.reload(); await p.waitForTimeout(300);
ok(!(await p.locator('#boot').isVisible()), 'no boot on reload in the same session');
await p.keyboard.press('3'); await p.waitForTimeout(700);
ok((await p.locator('.pane.on h3').textContent()) === 'Heladero Loco', 'key 3 selects the third project');
await p.screenshot({ path: join(out, 'desktop-3.png') });
await p.keyboard.press('t'); ok((await p.evaluate(() => document.documentElement.dataset.theme)) === 'amber', 'T switches theme');
await p.screenshot({ path: join(out, 'amber.png') });
for (const t of ['phosphor', 'c64', 'paper']) { await p.keyboard.press('t'); await p.waitForTimeout(100); await p.screenshot({ path: join(out, t + '.png') }); }
await p.keyboard.press('t'); await p.keyboard.press('c');
ok((await p.evaluate(() => document.documentElement.dataset.crt)) === 'off', 'C turns the CRT layer off');
await p.keyboard.press('c');
for (const k of ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']) await p.keyboard.press(k);
await p.waitForTimeout(900);
ok((await p.locator('.party').count()) > 0, 'Konami code starts the party');
await p.screenshot({ path: join(out, 'party.png') });
await p.goto(U + '?intro'); await p.waitForTimeout(300);
ok(await p.locator('#boot').isVisible(), '?intro forces the boot screen');
await p.mouse.click(300, 300); await p.waitForTimeout(100);
ok(!(await p.locator('#boot').isVisible()), 'a tap skips the boot screen');
p = await page(1280, 800, { reducedMotion: 'reduce' });
await p.goto(U); await p.waitForTimeout(300);
ok(!(await p.locator('#boot').isVisible()), 'no boot screen with reduced motion');
for (const [w, h] of [[390, 844], [320, 568]]) {
  p = await page(w, h, { hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  await p.goto(U); await p.waitForTimeout(3200);
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `no sideways scroll at ${w}px`);
  await p.locator('.parade button').nth(4).tap(); await p.waitForTimeout(800);
  ok((await p.locator('.pane.on h3').textContent()) === 'Economics Game', `parade tap selects a project at ${w}px`);
  await p.screenshot({ path: join(out, `mobile-${w}.png`), fullPage: true });
}
// share image: the hero, without the CRT flicker
p = await page(1200, 630);
await p.addInitScript(() => { sessionStorage.setItem('rvlabs.intro', '1'); });
await p.goto(U); await p.waitForTimeout(600);
await p.addStyleTag({ content: '.crt{animation:none}.status{display:none}main{padding-top:6px}.hero{margin-top:22px}#typed:after{content:"dir /projects"}#typed{font-size:0}#typed:after{font-size:24px}' });
await p.waitForTimeout(200);
await p.screenshot({ path: join(out, 'og.png') });
ok(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.join(' | ') : ''));
await br.close(); server.close();
