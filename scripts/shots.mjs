// The shelf's screenshots, two per app, taken from the live apps: node scripts/shots.mjs [id…]
// Needs `npm i playwright-core` and Google Chrome. Writes assets/shots/<id>-1.jpg and <id>-2.jpg, 508 px wide
// (a 390 × 844 phone; a landscape shot, `wide` in projects.js, is 844 × 390 and comes out 1100 × 508).
// English, light theme, no seasonal costume (?season=none), on a fixed date so the shots do not age with the calendar.
// A new app: add a recipe below with its two most telling screens, the mascot in at least one. Look at the JPEGs after.
import { chromium } from 'playwright-core';
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const WIDTH = 508; // px of every portrait JPEG on the shelf
const DAY = new Date('2026-12-02T12:30:00+01:00'); // a Wednesday with a school menu, outside any season's costume
const HOUR = 3600e3;
// Each app's address is its url in projects.js (its own subdomain, https://<subdomain>.rvlabs.app/).
const shelf = {}; new Function('window', readFileSync(join(root, 'projects.js'), 'utf8'))(shelf);
const live = (id) => { const p = shelf.RV_PROJECTS.find((x) => x.id === id); if (!p?.url) throw new Error(`${id}: no url in projects.js`); return p.url; };
// Opens What's new once, so the hub shows no "new version" card.
const seen = async (p, url) => { await p.goto(`${url}?season=none#/news`); await p.waitForTimeout(800); };

// Each recipe: `store` (localStorage before the first load, values as the app saves them) and `shots`, two functions
// (page, url) that leave the screen to take; `wide: true` on a function takes it landscape.
const RECIPES = {
  'padel-score': {
    store: { 'padel-score.lang': '"en"', 'padel-score.setup': JSON.stringify({ sport: 'padel', mode: 'doubles', deuce: 'golden', superTiebreak: false, muted: true, voiceInput: false, timeLimit: 0, names: { red: ['Ana', 'Luis'], blue: ['Marta', 'Pau'] } }) },
    shots: [
      async (p, url) => { await p.goto(`${url}?season=none#/`); await p.waitForTimeout(1500); },
      Object.assign(async (p, url) => {
        await p.goto(`${url}?season=none#/`); await p.waitForTimeout(800);
        await p.evaluate(() => { // 3-3 in the first set, deuce: Golden Point
          const setup = JSON.parse(localStorage.getItem('padel-score.setup'));
          let s = Match.engine(setup).init(setup);
          const P = (t) => { s = Scoring.point(s, t).state; }, G = (t) => { for (let i = 0; i < 4; i++) P(t); };
          for (let i = 0; i < 3; i++) { G('red'); G('blue'); }
          for (let i = 0; i < 3; i++) { P('red'); P('blue'); }
          localStorage.setItem('padel-score.current', JSON.stringify({ setup, state: s, stack: [s], src: ['tr'], startedAt: Date.now() - 24 * 60e3, pausedMs: 0, pausedAt: null, warned: [] }));
        });
        await p.goto(`${url}?season=none#/match`); await p.waitForTimeout(800);
        const unlock = p.locator('.m-overlay[data-act=unlock]');
        if (await unlock.count()) { await unlock.click(); await p.locator('.m-overlay').waitFor({ state: 'detached' }); }
        await p.waitForTimeout(1200);
      }, { wide: true }),
    ],
  },
  'gym-coach': {
    store: { 'gym-coach.lang': 'en', 'gym-coach.muted': '1' },
    shots: [
      async (p, url) => { await seen(p, url); await p.goto(`${url}?season=none#/`); await p.waitForTimeout(1500); },
      async (p, url) => {
        await p.goto(`${url}?season=none#/play/ct-despertar`); await p.waitForTimeout(800);
        await p.locator('[data-act=start]').first().click(); await p.waitForTimeout(400);
        await p.locator('[data-act=skip]').click(); await p.waitForTimeout(3000);
      },
    ],
  },
  'heladero-loco': {
    store: (() => {
      const MIX = [{ ing: 'bebida-soja', amount: 280 }, { ing: 'only-whey-zero', amount: 45, flavour: 'belgian-chocolate' }, { ing: 'platano', amount: 50 }, { ing: 'goma-xantana', amount: 0.75 }, { ing: 'sal', amount: 0.5 }];
      const now = DAY.getTime();
      return {
        'heladero.lang': 'en', 'heladero.mute': '1', 'heladero.newsSeen': '99',
        'heladero.tubs': JSON.stringify([
          { state: 'frozen', mix: MIX, filledAt: now - 30 * HOUR },
          { state: 'frozen', mix: MIX, filledAt: now - 26 * HOUR },
          { state: 'frozen', mix: MIX, filledAt: now - 2 * HOUR },
        ]),
      };
    })(),
    shots: [
      async (p, url) => { await seen(p, url); await p.goto(`${url}?season=none#/`); await p.waitForTimeout(1500); },
      async (p, url) => {
        await seen(p, url); await p.goto(`${url}?season=none#/build/4`); await p.locator('.fridge').first().waitFor();
        for (const n of [0, 3, 5]) { await p.locator('[data-act=ing-add]').nth(n).click().catch(() => {}); await p.waitForTimeout(200); }
        await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(800);
      },
    ],
  },
  'laboratorio-mellis': {
    shots: [
      async (p, url) => { await p.goto(`${url}?season=none`); await p.waitForTimeout(1800); },
      async (p, url) => {
        await p.goto(`${url}games/potions/?season=none`); await p.waitForTimeout(1200);
        await p.getByText('Up to 20').first().click(); await p.waitForTimeout(1500);
      },
    ],
  },
  'economics-game': {
    shots: [
      async (p, url) => { await p.goto(`${url}?season=none`); await p.waitForTimeout(1800); },
      async (p, url) => {
        await p.goto(`${url}games/quiz/?season=none`); await p.waitForTimeout(1200);
        await p.locator('#timer-opt').uncheck(); await p.locator('#play-btn').click(); await p.waitForTimeout(1500);
        await p.locator('#ll-market').click(); await p.waitForTimeout(2000);
      },
    ],
  },
  bitacora: {
    shots: [
      async (p, url) => {
        await p.goto(`${url}?season=none#/`); await p.waitForTimeout(1000);
        await p.getByRole('button', { name: 'See an example trip' }).click(); await p.waitForTimeout(1500);
        await p.goto(`${url}?season=none#/`); await p.waitForTimeout(1200);
      },
      async (p, url) => {
        await p.goto(`${url}?season=none#/`); await p.waitForTimeout(1000);
        await p.getByRole('button', { name: 'See an example trip' }).click(); await p.waitForTimeout(1500);
      },
    ],
  },
  'school-menu': {
    shots: [
      async (p, url) => { await p.goto(`${url}?season=none`); await p.waitForTimeout(1800); },
      async (p, url) => {
        await p.goto(`${url}?season=none`); await p.waitForTimeout(1500);
        await p.getByRole('button', { name: /Share the menu/ }).click(); await p.locator('.kit-sh-img').waitFor();
        await p.locator('.kit-sh-img').evaluate((i) => i.decode()); await p.waitForTimeout(800);
      },
    ],
  },
  'cami-a-lluc': {
    // Two months of training up to DAY: the longest walk (21 km) has Llum in
    // Binissalem, mid-way to Lluc, with five towns stamped. Values as the app saves them (JSON).
    store: Object.fromEntries(Object.entries({
      lang: 'en', mute: true, since: '2026-10-04', walkId: 13,
      walks: [['2026-10-10', 5], ['2026-10-17', 9], ['2026-10-24', 7], ['2026-10-31', 14], ['2026-11-07', 10], ['2026-11-11', 5],
        ['2026-11-14', 17.5], ['2026-11-18', 6], ['2026-11-21', 21], ['2026-11-25', 8], ['2026-11-26', 6], ['2026-11-28', 12], ['2026-12-01', 7]]
        .map(([d, km], i) => ({ id: i + 1, d, km })),
      stamps: { pontdinca: '2026-10-17', figueral: '2026-10-17', santamaria: '2026-10-31', consell: '2026-11-14', binissalem: '2026-11-21' },
    }).map(([k, v]) => [`cami-a-lluc.${k}`, JSON.stringify(v)])),
    shots: [
      async (p, url) => { await seen(p, url); await p.goto(`${url}?season=none#/`); await p.locator('#logBtn').waitFor(); await p.waitForTimeout(1500); },
      async (p, url) => { await seen(p, url); await p.goto(`${url}?season=none#/pass`); await p.locator('.pass-stamps').waitFor(); await p.waitForTimeout(1500); },
    ],
  },
  'bingo-musical': {
    shots: [
      async (p, url) => { await p.goto(`${url}?season=none#/`); await p.locator('.hero').waitFor(); await p.waitForTimeout(1800); },
      async (p, url) => { // the first line and three more songs
        await p.goto(`${url}?season=none#/tarjeta/navidad-2026/494`); await p.locator('.player').waitFor();
        await p.evaluate(() => [0, 1, 2, 4, 6, 11].forEach((i) => document.querySelectorAll('.square')[i].click())); await p.waitForTimeout(1500);
      },
    ],
  },
  excursions: {
    shots: [
      async (p, url) => { await p.goto(`${url}?season=none&done=ufanes,punta-amer,dragonera,cuber`); await p.waitForTimeout(4500); },
      async (p, url) => { await p.goto(`${url}?season=none#/`); await p.waitForTimeout(3000); await p.goto(`${url}?season=none#/step/punta-amer/3`); await p.waitForTimeout(2500); },
    ],
  },
};

const ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(RECIPES);
const browser = await chromium.launch({ channel: 'chrome' });
const errors = [];

// Scales a PNG down to the shelf's size in the browser (one smooth step per halving) and returns JPEG bytes.
async function toJpeg(png, width) {
  const pg = await browser.newPage();
  const data = await pg.evaluate(async ({ src, width }) => {
    const img = new Image(); img.src = src; await img.decode();
    let c = document.createElement('canvas'), w = img.width, h = img.height;
    c.width = w; c.height = h; c.getContext('2d').drawImage(img, 0, 0);
    while (w / 2 >= width) { const d = document.createElement('canvas'); d.width = Math.round(w / 2); d.height = Math.round(h / 2); const x = d.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, d.width, d.height); c = d; w = d.width; h = d.height; }
    const o = document.createElement('canvas'); o.width = width; o.height = Math.round(h * width / w);
    const x = o.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, o.width, o.height);
    return o.toDataURL('image/jpeg', 0.84).split(',')[1];
  }, { src: `data:image/png;base64,${png.toString('base64')}`, width });
  await pg.close();
  return Buffer.from(data, 'base64');
}

for (const id of ids) {
  const r = RECIPES[id];
  if (!r) { console.error(`${id}: no recipe in scripts/shots.mjs`); process.exitCode = 1; continue; }
  for (const [i, take] of r.shots.entries()) {
    const [w, h] = take.wide ? [844, 390] : [390, 844];
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 3, locale: 'en-GB', colorScheme: 'light', hasTouch: true, isMobile: true, serviceWorkers: 'block', reducedMotion: 'no-preference' });
    await ctx.clock.install({ time: DAY });
    await ctx.clock.resume();
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(`${id}-${i + 1}: ${e.message}`));
    await page.addInitScript(({ id, store }) => {
      try { sessionStorage.setItem(`${id}.intro`, '1'); } catch { /* no storage */ }
      if (sessionStorage.getItem('shots.seeded')) return;
      sessionStorage.setItem('shots.seeded', '1');
      for (const [k, v] of Object.entries(store)) localStorage.setItem(k, v);
    }, { id, store: r.store || {} });
    try {
      await take(page, live(id));
      const jpg = await toJpeg(await page.screenshot(), take.wide ? Math.round(WIDTH * 844 / 390) : WIDTH);
      const file = join(root, 'assets/shots', `${id}-${i + 1}.jpg`);
      writeFileSync(file, jpg);
      console.log(`${file} ${Math.round(jpg.length / 1024)} KB`);
    } catch (e) { errors.push(`${id}-${i + 1}: ${e.message.split('\n')[0]}`); process.exitCode = 1; }
    await ctx.close();
  }
}
await browser.close();
if (errors.length) console.error(`page errors:\n${errors.join('\n')}`);
