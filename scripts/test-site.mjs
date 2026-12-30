// Checks the page in Chrome: node scripts/test-site.mjs . <outDir for screenshots>. Needs `npm i playwright-core`.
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
const errs = [], mails = []; // headless Chrome has no mail app: a mailto it could not open is the proof one was asked for
// The panes read each app's What's new from the live app. Here every app answers with the same three lines (oldest first, to see
// the page sort them), and Laboratorio Mellis with its own shape (a title, and `icon` as it was before its news moved to JSON).
const NEWS = [1, 2, 3].map((id) => ({ id, version: `0.${id}.0`, date: `2020-01-0${id}`, emoji: '★', text: { es: `novedad ${id} <b>ya</b>`, ca: `novetat ${id}`, en: `news ${id} <b>now</b>` } }));
const MELLIS = [{ id: 9, date: '2020-02-03', icon: '♥', title: { es: '¡Juego nuevo!', en: 'New game!' }, text: { es: 'Memory de los meses', en: 'Months Memory' } }];
const newsRoute = (r) => r.fulfill({ json: /\/\/mellis\./.test(r.request().url()) ? MELLIS : NEWS, headers: { 'access-control-allow-origin': '*' } });
async function page(w, h, opts = {}) { const c = await br.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, ...opts }); await c.route('https://*.rvlabs.app/data/news.json', newsRoute); const p = await c.newPage(); p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('requestfailed', (r) => r.url().startsWith('mailto:') ? mails.push(r.url()) : errs.push('failed ' + r.url())); return p; }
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
ok((await p.locator('.pane.on h3').textContent()) === await p.evaluate(() => RV_PROJECTS[2].name), 'key 3 selects the third project');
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
  ok((await p.locator('.pane.on h3').textContent()) === await p.evaluate(() => RV_PROJECTS[4].name), `parade tap selects a project at ${w}px`);
  await p.screenshot({ path: join(out, `mobile-${w}.png`), fullPage: true });
}
// share image: the hero, without the CRT flicker
p = await page(1200, 630);
await p.addInitScript(() => { sessionStorage.setItem('rvlabs.intro', '1'); });
await p.goto(U); await p.waitForTimeout(600);
await p.addStyleTag({ content: '.crt{animation:none}.status{display:none}main{padding-top:6px}.hero{margin-top:22px}#typed:after{content:"dir /projects"}#typed{font-size:0}#typed:after{font-size:24px}' });
await p.waitForTimeout(200);
await p.screenshot({ path: join(out, 'og.png') });

// ---------- the shelf follows projects.js ----------
const projects = await (async () => { const q = await page(1280, 800); await q.goto(U); return q.evaluate(() => window.RV_PROJECTS); })();
p = await page(1280, 800);
await p.addInitScript(() => sessionStorage.setItem('rvlabs.intro', '1'));
await p.goto(U); await p.waitForTimeout(300);
ok((await p.locator('#count').textContent()).trim() === `${projects.length} file(s)`, 'the window title counts the projects');
ok((await p.locator('#numKeys').textContent()) === `1-${Math.min(projects.length, 9)}${projects.length > 9 ? ', 0' : ''}`, 'the status hint gives the right number keys');
for (const [i, pr] of projects.entries()) {
  const how = i < 10 ? `key ${(i + 1) % 10}` : 'a click'; // the number keys reach ten projects
  if (i < 10) await p.keyboard.press(String((i + 1) % 10)); else await p.locator('#files li').nth(i).evaluate((e) => e.click()); // no real click: the focus check below starts from the top
  await p.waitForTimeout(350);
  ok((await p.locator('.pane.on h3').textContent()) === pr.name, `${how} opens ${pr.name}`);
  const imgs = await p.locator('.pane.on img').evaluateAll((els) => els.map((e) => ({ ok: e.complete && e.naturalWidth > 0, alt: e.alt, w: e.getAttribute('width'), src: e.src })));
  ok(imgs.length === 3 && imgs.every((m) => m.ok), `${pr.name}: mascot and both screenshots load`);
  ok(imgs.slice(1).every((m) => m.w && !/screen \d$/.test(m.alt)), `${pr.name}: screenshots have a size and say what they show`);
  ok(pr.shots && pr.shots.length === 2 && pr.blurb.length <= 180, `${pr.name}: projects.js entry has two shot captions and a short blurb`);
  ok((pr.tv ? /^https:\/\/github\.com\/grojasv\// : /^https:\/\/[a-z0-9-]+\.rvlabs\.app\/$/).test(pr.url || '') && await p.locator('.pane.on .btn').first().getAttribute('href') === pr.url, `${pr.name}: Play opens its own address, ${pr.url}`);
}
// ---------- the head: title, description, link preview, icons ----------
const head = await p.evaluate(() => {
  const m = (sel) => document.querySelector(sel)?.getAttribute('content') || document.querySelector(sel)?.getAttribute('href') || '';
  return { title: document.title, desc: m('meta[name=description]'), img: m('meta[property="og:image"]'), alt: m('meta[property="og:image:alt"]'), card: m('meta[name="twitter:card"]'), canon: m('link[rel=canonical]'), icon: m('link[rel=icon]'), touch: m('link[rel=apple-touch-icon]'), lang: document.documentElement.lang };
});
ok(/RV Labs/.test(head.title) && head.desc.length > 20 && head.lang === 'en', 'title, description and language');
ok(/^https:\/\/rvlabs\.app\/assets\/og\.png\?v=\d+$/.test(head.img) && head.alt && head.card === 'summary_large_image', 'link preview tags, with a cache-busting banner URL');
ok(head.canon === 'https://rvlabs.app/' && head.icon && head.touch, 'canonical link, favicon and home-screen icon');
// ---------- contrast of every theme (WCAG AA, 4.5:1) ----------
const low = await p.evaluate(() => {
  const lum = (c) => { const v = c.match(/\d+/g).slice(0, 3).map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
  const cr = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
  const probe = document.createElement('i'); document.body.append(probe);
  const col = (v) => { probe.style.color = `var(--${v})`; return getComputedStyle(probe).color; };
  const out = [];
  for (const t of ['turbo', 'amber', 'phosphor', 'c64', 'paper', 'sunset']) {
    document.documentElement.dataset.theme = t;
    for (const [a, b] of [['fg', 'bg'], ['hi', 'bg'], ['ac', 'bg'], ['bar-fg', 'bar'], ['hot', 'bar'], ['sel-fg', 'ac'], ['btn-fg', 'btn'], ['sel-fg', 'hi']]) {
      const r = cr(col(a), col(b)); if (r < 4.5) out.push(`${t} ${a}/${b} ${r.toFixed(2)}`);
    }
  }
  probe.remove(); document.documentElement.dataset.theme = 'turbo';
  return out;
});
ok(low.length === 0, 'every theme reads at 4.5:1 or more' + (low.length ? `: ${low.join(', ')}` : ''));
// ---------- focus can be seen on the bars ----------
await p.keyboard.press('Tab');
ok(await p.evaluate(() => { const e = document.activeElement, cs = getComputedStyle(e); return e.closest('.bar') && cs.outlineStyle !== 'none' && cs.backgroundColor !== getComputedStyle(e.parentElement).backgroundColor; }), 'a focused menu link is inverted and outlined');
// ---------- the postcard: postmark, flight into the mailbox, then the mail app ----------
await p.evaluate(() => { window.__clicks = 0; document.getElementById('sendBtn').addEventListener('click', (e) => { window.__prevented = e.defaultPrevented; }); });
const stamp0 = await p.locator('#stampImg').getAttribute('src');
await p.locator('#sendBtn').click(); await p.waitForTimeout(200);
ok(await p.locator('#post.stamped').count() === 1 && await p.evaluate(() => window.__prevented), 'Send a postcard stamps the card before any mail opens');
await p.screenshot({ path: join(out, 'postcard-stamped.png') });
await p.waitForTimeout(1500);
ok(await p.locator('#post.sent').count() === 1 && /sent to info@rvlabs\.app/.test(await p.locator('#postLog').textContent()), 'the card flies off and the prompt says it was sent');
await p.screenshot({ path: join(out, 'postcard-sent.png') });
await p.waitForTimeout(2200);
ok(await p.locator('#post.sent').count() === 0 && (await p.locator('#stampImg').getAttribute('src')) !== stamp0, 'a fresh card arrives with another mascot on its stamp');
ok((await p.locator('#sendBtn').getAttribute('href')).startsWith('mailto:info@rvlabs.app') && mails.length === 1 && mails[0].startsWith('mailto:info@rvlabs.app'), 'the button is a plain mailto link, opened once after the show');
await p.screenshot({ path: join(out, 'postcard.png') });
// ---------- no JavaScript, print ----------
p = await page(390, 844, { javaScriptEnabled: false });
await p.goto(U); await p.waitForTimeout(300);
ok(await p.locator('noscript').first().evaluate(() => true) && /github\.com\/grojasv/.test(await p.content()) && !(await p.locator('.status').isVisible()), 'without JavaScript the page says where the apps are and hides dead controls');
await p.screenshot({ path: join(out, 'nojs.png'), fullPage: true });
p = await page(1280, 800);
await p.addInitScript(() => sessionStorage.setItem('rvlabs.intro', '1'));
await p.goto(U); await p.emulateMedia({ media: 'print' }); await p.waitForTimeout(300);
ok((await p.locator('.pane:visible').count()) === projects.length && !(await p.locator('.bar').isVisible()), 'print shows every project and no bars');
await p.screenshot({ path: join(out, 'print.png'), fullPage: true });
// ---------- one (and three) more projects need nothing but their entries and images ----------
for (const extra of [1, 3]) {
  p = await page(360, 640, { hasTouch: true, isMobile: true });
  await p.route('**/projects.js', async (r) => {
    const body = (await (await r.fetch()).text()).replace(/\];\s*$/, Array.from({ length: extra }, (_, k) => `{ id: 'fake-${k}', name: 'Fake ${k}', url: 'https://fake-${k}.rvlabs.app/', host: 'Testy', blurb: 'A temporary project with a rather long id.', color: '#336699', langs: 'CA ES EN', shots: ['one', 'two'] },`).join('') + '];');
    r.fulfill({ body, contentType: 'text/javascript' });
  });
  await p.route('**/assets/*/fake-*', (r) => { const u = r.request().url().replace(/fake-\d+/, projects[0].id); r.continue({ url: u }); });
  await p.addInitScript(() => sessionStorage.setItem('rvlabs.intro', '1'));
  await p.goto(U); await p.waitForTimeout(400);
  const n = projects.length + extra;
  ok((await p.locator('#files li').count()) === n && (await p.locator('.parade button').count()) === n, `${n} projects: one row in the list and one mascot in the parade each`);
  ok((await p.locator('#count').textContent()).trim() === `${n} file(s)` && (await p.locator('#numKeys').textContent()) === `1-${Math.min(n, 9)}${n > 9 ? ', 0' : ''}`, `${n} projects: the count and the number-key hint follow`);
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${n} projects: no sideways scroll at 360px`);
  await p.keyboard.press(String(Math.min(n, 9))); await p.waitForTimeout(300);
  ok((await p.locator('.pane.on h3').textContent()) === [...projects.map((x) => x.name), ...Array.from({ length: extra }, (_, k) => `Fake ${k}`)][Math.min(n, 9) - 1], `${n} projects: the last number key reaches its project`);
  await p.screenshot({ path: join(out, `projects-${n}.png`), fullPage: true });
}
// ---------- what's new: each pane shows its app's two newest lines, read from the app ----------
{
  const q = await page(1280, 800); await q.addInitScript(() => sessionStorage.setItem('rvlabs.intro', '1')); await q.goto(U); await q.waitForTimeout(600);
  const first = await q.locator('.pane.on .news').evaluate((e) => ({ shown: !e.hidden, head: e.querySelector('h4').textContent, lines: [...e.querySelectorAll('li')].map((li) => li.textContent), html: e.innerHTML }));
  ok(first.shown && /WHAT’S NEW/.test(first.head) && first.lines.length === 2 && /03 JAN 2020 · v0\.3\.0★ news 3 now/.test(first.lines[0]) && /news 2/.test(first.lines[1]), `a pane shows the app's two newest lines, newest first, with date and version: ${first.lines.join(' / ')}`);
  ok(!/<b>/.test(first.html), 'a news line is shown as text, never as markup');
  const all = await q.locator('.pane .news').evaluateAll((els) => els.filter((e) => !e.hidden && e.querySelector('li')).length);
  ok(all === projects.filter((x) => !x.tv).length, 'every web app has its news');
  const mi = projects.findIndex((x) => x.id === 'laboratorio-mellis');
  if (mi >= 0) ok(/^03 FEB 2020♥ New game! Months Memory$/.test(await q.locator('.pane').nth(mi).locator('.news li').textContent()), 'an entry with a title and no version reads right');
  await q.screenshot({ path: join(out, 'news.png') });
  await q.context().close();
  const s = await page(360, 640, { locale: 'es-ES' }); await s.addInitScript(() => sessionStorage.setItem('rvlabs.intro', '1')); await s.goto(U); await s.waitForTimeout(600);
  ok(/NOVEDADES/.test(await s.locator('.pane.on .news h4').textContent()) && /03 ENE 2020 · v0\.3\.0★ novedad 3 ya/.test(await s.locator('.pane.on .news li').first().textContent()), 'a Spanish browser gets the news in Spanish');
  ok(await s.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'the news fits at 360px');
  await s.context().close();
  // An app that cannot be read (offline, no file yet, not JSON): its pane shows no news and the page is as before.
  for (const [how, answer] of [['is offline', (r) => r.abort()], ['has no news file', (r) => r.fulfill({ status: 404, body: 'nope' })], ['answers with something else', (r) => r.fulfill({ body: '<html>', headers: { 'access-control-allow-origin': '*' } })]]) {
    const c = await br.newContext({ viewport: { width: 1280, height: 800 } }); await c.route('https://*.rvlabs.app/data/news.json', answer);
    const b = await c.newPage(); const thrown = []; b.on('pageerror', (e) => thrown.push(e.message));
    await b.addInitScript(() => sessionStorage.setItem('rvlabs.intro', '1')); await b.goto(U); await b.waitForTimeout(600);
    ok(thrown.length === 0 && (await b.locator('.pane .news:not([hidden])').count()) === 0 && (await b.locator('.pane.on .blurb').isVisible()), `an app that ${how}: no news, nothing breaks`);
    await c.close();
  }
}
// ---------- language: Spanish for Spanish browsers, English for all the others, and no selector ----------
ok(await p.evaluate(() => !document.querySelector('.bar a[href*="github.com"]') && !!document.querySelector('#about a[href*="github.com"]')), 'GitHub is in About, not in the menu');
ok(await p.evaluate(() => !!document.querySelector('#about a[href*="linkedin.com/in/grojasv"]') && /Barkibu/.test(document.querySelector('#about').textContent)), 'About names the day job and links to LinkedIn');
for (const [locale, es] of [['es-ES', true], ['es-MX', true], ['ca-ES', false], ['de-DE', false], ['en-US', false]]) {
  const q = await page(360, 640, { locale }); await q.goto(U + '?x'); await q.waitForTimeout(3600);
  const t = await q.evaluate(() => ({ lang: document.documentElement.lang, tag: document.querySelector('.tag').textContent, menu: document.querySelector('.bar a').textContent, count: document.getElementById('count').textContent, blurb: document.querySelector('.pane.on .blurb').textContent, play: document.querySelector('.pane.on .btn').textContent, send: document.getElementById('sendBtn').textContent, wide: document.documentElement.scrollWidth > innerWidth, left: [...document.querySelectorAll('[data-t]')].filter((e) => !e.textContent.trim()).length }));
  ok(es ? t.lang === 'es' && /Mascotas grandes/.test(t.tag) && t.menu === 'Proyectos' && /archivo/.test(t.count) && /pádel/.test(t.blurb) && /Abrir/.test(t.play) && /postal/.test(t.send)
    : t.lang === 'en' && /Big mascots/.test(t.tag) && t.menu === 'Projects' && /file/.test(t.count) && /padel match/.test(t.blurb) && /Play/.test(t.play) && /postcard/.test(t.send), `${locale}: the page is in ${es ? 'Spanish' : 'English'}`);
  ok(!t.wide && t.left === 0, `${locale}: no sideways scroll at 360px and no empty text`);
  if (locale === 'es-ES') { await q.screenshot({ path: join(out, 'es-360.png'), fullPage: true }); const m = await q.evaluate(() => RV_PROJECTS.filter((x) => !x.es || !x.es.blurb || x.es.blurb.length > 180 || (x.es.shots || []).length !== 2).map((x) => x.id)); ok(m.length === 0, `every project has its Spanish blurb (180 characters at most) and shots ${m}`); }
  await q.context().close();
}
{ const q = await page(1280, 800, { locale: 'es-ES' }); await q.goto(U + '?lang=en'); await q.waitForTimeout(600); ok(await q.evaluate(() => document.documentElement.lang) === 'en', '?lang=en forces English on a Spanish browser'); await q.goto(U + '?lang=es'); await q.waitForTimeout(3600); await q.screenshot({ path: join(out, 'es-desktop.png'), fullPage: true }); await q.context().close(); }
// ---------- programs and saved preferences ----------
{
  const q = await page(320, 568, { reducedMotion: 'reduce', locale: 'es-ES' });
  await q.goto(U);
  const el = selector => q.locator(selector);
  const fits = () => q.evaluate(() => [...document.querySelectorAll('dialog[open], html')].every(e => e.scrollWidth <= e.clientWidth + 1));
  ok(await el('#soundBtn').getAttribute('aria-pressed') === 'false', 'sound starts muted');
  await el('#secretsBtn').click();
  await el('.secrets summary').nth(1).click();
  ok(await el('#programTitle').innerText() === 'SECRETOS.TXT' && (await el('.secrets').innerText()).includes('↑↑↓↓←→←→ B A') && await fits(), 'footer guide shows the secrets in Spanish at 320px');
  await el('.secrets .actions button').nth(1).click();
  ok(await el('.cartridges button').count() === 4, 'guide launches the arcade directly');
  await q.keyboard.press('Escape');
  await el('#soundBtn').click();
  await el('#commandBtn').click();
  await el('#command').pressSequentially('secretos');
  await q.keyboard.press('Enter');
  ok(await el('#command').isVisible() && await el('html').getAttribute('data-theme') === 'turbo' && await fits(), 'terminal captures shortcuts and fits on a phone');
  await el('.command-keys').getByText('arcade.exe').click();
  ok(await el('.cartridges button').count() === 4 && await fits(), 'secret launches all four cartridges');
  await el('.cartridges button').nth(2).click();
  await el('.arc-actions button').last().click();
  ok(await q.evaluate(() => localStorage.getItem('rvlabs.arcade.duro')) === '1', 'cashing out saves the arcade record');
  await q.keyboard.press('Escape');
  await el('#islandBtn').click();
  ok(await el('.isle-view canvas').isVisible() && !(await el('.isle-idle input').isChecked()) && await fits(), 'island fits and idle screen defaults off with reduced motion');
  await el('#closeBtn').click();
  await el('#parade button').first().click();
  const first = await el('.pane.on .quip').textContent();
  await el('.pane.on .tile').click();
  ok(first && first !== await el('.pane.on .quip').textContent() && await el('#dexCount').textContent() === '1/' + projects.length, 'repeat visits change dialogue without double-counting');
  for (let i = 1; i < projects.length; i++) await el('#files li').nth(i).click();
  await q.reload();
  await el('#dexBtn').click();
  ok(await el('.dex-grid button:enabled').count() === projects.length && await el('html').getAttribute('data-theme') === 'sunset' && await fits(), 'collection and unlocked palette survive reload');
  await el('#closeBtn').click();
  ok(await el('#soundBtn').getAttribute('aria-pressed') === 'true', 'sound opt-in persists');
  const stamp = await el('#stampImg').getAttribute('src');
  await el('#stampBtn').click();
  ok(await el('#stampImg').getAttribute('src') !== stamp && !await el('#post.stamped').count(), 'changing stamps leaves the postcard in place');
  await q.context().close();
}
ok(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.join(' | ') : ''));
await br.close(); server.close();
