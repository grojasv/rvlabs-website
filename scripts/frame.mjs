// node frame.mjs <out.png> <portrait.png> <landscape.png>  — two phones on a transparent background
import { chromium } from 'playwright-core';
import { readFileSync } from 'node:fs';
const [out, a, b] = process.argv.slice(2);
const uri = (f) => 'data:image/png;base64,' + readFileSync(f).toString('base64');
const html = `<!doctype html><style>
html,body{margin:0;background:transparent}
#s{display:inline-flex;align-items:flex-end;gap:36px;padding:24px 24px 34px}
.ph{background:#12141c;border-radius:46px;padding:11px;box-shadow:0 0 0 2px #3a3f50 inset,0 18px 28px rgba(0,0,0,.28);position:relative}
.ph img{display:block;border-radius:36px}
.ph.p img{width:292px;height:632px}
.ph.l img{width:632px;height:292px}
.ph:after{content:"";position:absolute;background:#12141c;border-radius:20px}
.ph.p:after{width:84px;height:22px;top:20px;left:50%;margin-left:-42px}
.ph.l:after{width:22px;height:84px;left:20px;top:50%;margin-top:-42px}
.ph.l{margin-bottom:40px}
</style><div id="s"><div class="ph p"><img src="${uri(a)}"></div><div class="ph l"><img src="${uri(b)}"></div></div>`;
const br = await chromium.launch({ channel: 'chrome' });
const pg = await (await br.newContext({ deviceScaleFactor: 2, viewport: { width: 1200, height: 800 } })).newPage();
await pg.setContent(html); await pg.waitForTimeout(300);
await pg.locator('#s').screenshot({ path: out, omitBackground: true });
await br.close();
