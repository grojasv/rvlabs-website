// The site's own link preview card, 1200x630, drawn from the site's assets: node scripts/og-site.mjs
// Needs `npm i playwright-core` and Google Chrome. Writes assets/og.png.
import { chromium } from 'playwright-core';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
// Always these three (Bolo, Duro, Gus), however many apps there are: the banner stays simple, the site shows them all.
const ids = ['padel-score', 'economics-game', 'school-menu'];
const uri = (f, type) => `data:${type};base64,${readFileSync(join(root, f)).toString('base64')}`;
const GLYPH = {
  R: ['██████ ', '██   ██', '██████ ', '██   ██', '██   ██'],
  V: ['██   ██', '██   ██', '██   ██', ' ██ ██ ', '  ███  '],
  L: ['██     ', '██     ', '██     ', '██     ', '███████'],
  A: [' █████ ', '██   ██', '███████', '██   ██', '██   ██'],
  B: ['██████ ', '██   ██', '██████ ', '██   ██', '██████ '],
  S: [' ██████', '██     ', ' █████ ', '     ██', '██████ '],
  ' ': ['   ', '   ', '   ', '   ', '   '],
};
const logo = [0, 1, 2, 3, 4].map((r) => [...'RV LABS'].map((c) => GLYPH[c][r]).join('  ')).join('\n');
const mascots = ids.map((id, i) => `<img src="${uri(`assets/mascots/${id}.svg`, 'image/svg+xml')}" style="--r:${[-6, 4, -4][i]}deg">`).join('');

const html = `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:VT323;src:url(${uri('assets/fonts/VT323.woff2', 'font/woff2')})}
html,body{margin:0}
#c{width:1200px;height:630px;background:#0000a8;color:#fff;font-family:VT323,monospace;position:relative;overflow:hidden;box-sizing:border-box}
.bar{background:#a8a8a8;color:#000;font-size:30px;padding:4px 26px;display:flex;gap:30px}
.bar b{color:#a80000;font-weight:400}.bar .r{margin-left:auto}
.win{position:absolute;inset:74px 34px 70px;border:6px double #fff;padding:46px 46px 0}
.t{position:absolute;top:-20px;left:50%;transform:translateX(-50%);background:#0000a8;padding:0 14px;font-size:32px;white-space:nowrap}
pre{font-family:Menlo,monospace;font-size:20.5px;line-height:1.05;color:#fefe54;margin:0;text-shadow:5px 5px 0 #000}
.tag{color:#54fefe;font-size:46px;margin:22px 0 0}
.p{font-size:32px;margin:6px 0 0}
.cur{display:inline-block;width:16px;height:28px;background:#fff;vertical-align:-3px;margin-left:4px}
.m{position:absolute;right:44px;bottom:24px;display:flex;align-items:flex-end;gap:26px}
.m img{width:176px;max-height:200px;transform:rotate(var(--r));filter:drop-shadow(5px 5px 0 #000)}
.st{position:absolute;left:0;right:0;bottom:0;background:#a8a8a8;color:#000;font-size:30px;padding:4px 26px;display:flex;gap:30px}
.st b{color:#a80000;font-weight:400}
.crt{position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(0,0,0,.16) 0 1px,transparent 1px 3px),radial-gradient(ellipse at center,transparent 60%,rgba(0,0,0,.35) 100%)}
</style><div id="c">
<div class="bar"><span>≡</span><span><b>P</b>rojects</span><span><b>A</b>bout</span><span><b>G</b>itHub</span><span class="r">rvlabs.app</span></div>
<div class="win"><div class="t">═ RVLABS.EXE ═</div><pre>${logo}</pre>
<p class="tag">Small apps. Big mascots.</p><p class="p">C:\\RVLABS&gt; dir /projects<span class="cur"></span></p>
<div class="m">${mascots}</div></div>
<div class="st"><span><b>1</b> mascot each</span><span><b>3</b> languages</span><span><b>0</b> build steps</span><span style="margin-left:auto">Made in Mallorca</span></div>
<div class="crt"></div></div>`;

const br = await chromium.launch({ channel: 'chrome' });
const pg = await (await br.newContext({ viewport: { width: 1200, height: 630 } })).newPage();
await pg.setContent(html);
await pg.evaluate(() => document.fonts.ready);
await pg.waitForTimeout(300);
await pg.locator('#c').screenshot({ path: join(root, 'assets/og.png') });
await br.close();
