// Link preview card, 1200x630, same layout for every RV Labs app.
// node og.mjs <out.png> <mascot.svg> <name> <one-liner> <background> <ink>
import { chromium } from 'playwright-core';
import { readFileSync } from 'node:fs';
const [out, mascot, name, line, bg, ink] = process.argv.slice(2);
const esc = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const html = `<!doctype html><meta charset="utf-8"><style>
html,body{margin:0}
#c{width:1200px;height:630px;background:${bg};color:${ink};display:flex;align-items:center;gap:56px;padding:0 80px;box-sizing:border-box;position:relative;overflow:hidden;font-family:-apple-system,"SF Pro Display","Helvetica Neue",Arial,sans-serif}
#c:before{content:"";position:absolute;inset:0;background-image:radial-gradient(currentColor 2px,transparent 2px);background-size:34px 34px;opacity:.1}
#c:after{content:"";position:absolute;inset:22px;border:5px solid currentColor;border-radius:34px;opacity:.9}
.m{flex:0 0 380px;display:grid;place-items:center;position:relative;filter:drop-shadow(6px 0 0 #fff) drop-shadow(-6px 0 0 #fff) drop-shadow(0 6px 0 #fff) drop-shadow(0 -6px 0 #fff) drop-shadow(0 12px 0 rgba(0,0,0,.22));transform:rotate(-5deg)}
.m svg{width:380px;height:auto;max-height:440px}
.t{position:relative;flex:1;min-width:0}
h1{font-size:${name.length > 14 ? 84 : 104}px;line-height:.95;letter-spacing:-.035em;margin:0 0 26px;font-weight:900}
p{font-size:38px;line-height:1.22;margin:0;font-weight:500;opacity:.92}
.tag{position:absolute;right:64px;bottom:50px;font:700 24px ui-monospace,Menlo,monospace;letter-spacing:.14em;background:${ink};color:${bg};padding:6px 16px;border-radius:8px}
</style><div id="c"><div class="m">${readFileSync(mascot, 'utf8')}</div><div class="t"><h1>${esc(name)}</h1><p>${esc(line)}</p></div><div class="tag">RV LABS</div></div>`;
const br = await chromium.launch({ channel: 'chrome' });
const pg = await (await br.newContext({ deviceScaleFactor: 1, viewport: { width: 1200, height: 630 } })).newPage();
await pg.setContent(html); await pg.waitForTimeout(200);
await pg.locator('#c').screenshot({ path: out });
await br.close();
