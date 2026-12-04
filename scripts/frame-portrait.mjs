// node frame-gym-coach.mjs <out.png> <portrait.png> <portrait.png> [portrait.png]  — two or three portrait phones side by side, same style as frame.mjs
import { chromium } from 'playwright-core';
import { readFileSync } from 'node:fs';
const [out, ...shots] = process.argv.slice(2);
const uri = (f) => 'data:image/png;base64,' + readFileSync(f).toString('base64');
const html = `<!doctype html><style>
html,body{margin:0;background:transparent}
#s{display:inline-flex;align-items:flex-end;gap:36px;padding:24px 24px 34px}
.ph{background:#12141c;border-radius:46px;padding:11px;box-shadow:0 0 0 2px #3a3f50 inset,0 18px 28px rgba(0,0,0,.28);position:relative}
.ph img{display:block;border-radius:36px;width:292px;height:632px}
.ph:after{content:"";position:absolute;background:#12141c;border-radius:20px;width:84px;height:22px;top:20px;left:50%;margin-left:-42px}
</style><div id="s">${shots.map((f) => `<div class="ph"><img src="${uri(f)}"></div>`).join('')}</div>`;
const br = await chromium.launch({ channel: 'chrome' });
const pg = await (await br.newContext({ deviceScaleFactor: 2, viewport: { width: 1400, height: 800 } })).newPage();
await pg.setContent(html); await pg.waitForTimeout(300);
await pg.locator('#s').screenshot({ path: out, omitBackground: true });
await br.close();
