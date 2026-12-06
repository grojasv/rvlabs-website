// RV Labs: the page logic. Builds the project list from projects.js, then adds the boot screen,
// the typed prompt, keyboard shortcuts, themes, the CRT switch, the postcard and one easter egg.
(function () {
  'use strict';

  const P = window.RV_PROJECTS;
  const root = document.documentElement;
  const $ = (id) => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
  };
  const live = (p) => `https://grojasv.github.io/${p.id}/`;
  const source = (p) => `https://github.com/grojasv/${p.id}`;
  const mascot = (p) => `assets/mascots/${p.id}.svg`;

  // ---------- logo ----------
  const GLYPH = {
    R: ['██████ ', '██   ██', '██████ ', '██   ██', '██   ██'],
    V: ['██   ██', '██   ██', '██   ██', ' ██ ██ ', '  ███  '],
    L: ['██     ', '██     ', '██     ', '██     ', '███████'],
    A: [' █████ ', '██   ██', '███████', '██   ██', '██   ██'],
    B: ['██████ ', '██   ██', '██████ ', '██   ██', '██████ '],
    S: [' ██████', '██     ', ' █████ ', '     ██', '██████ '],
    ' ': ['   ', '   ', '   ', '   ', '   '],
  };
  $('logo').textContent = [0, 1, 2, 3, 4].map((r) => [...'RV LABS'].map((c) => GLYPH[c][r]).join('  ')).join('\n');

  // ---------- projects: a file list on the left, one pane per project on the right ----------
  const files = $('files'), panes = $('panes'), parade = $('parade');
  files.style.setProperty('--digits', String(P.length).length); // 10 and up line up with 1-9
  $('count').textContent = ` ${P.length} file(s)`;
  // The number keys reach the first nine projects; the hint in the status bar says so, however many there are.
  const keys = Math.min(P.length, 9);
  $('numKeys').textContent = keys > 1 ? `1-${keys}` : '1';
  P.forEach((p, i) => {
    const li = document.createElement('li');
    li.setAttribute('role', 'option');
    li.id = `file-${i}`;
    li.dataset.i = i;
    li.innerHTML = `<span>${i + 1}</span><span>${p.id.toUpperCase()}.APP</span>`;
    files.append(li);

    const pane = document.createElement('article');
    pane.className = 'pane';
    pane.dataset.i = i;
    pane.style.setProperty('--c', p.color);
    const shots = [1, 2].map((n) => {
      const wide = p.wide && p.wide[n - 1];
      const [w, h] = wide ? [1099, 508] : [508, 1099];
      const alt = (p.shots && p.shots[n - 1]) || `screen ${n}`;
      return `<img src="assets/shots/${p.id}-${n}.jpg" alt="${p.name} on a phone: ${alt}" width="${w}" height="${h}" loading="lazy"${wide ? ' class="wide"' : ''}>`;
    }).join('');
    pane.innerHTML = `
      <div class="pane-top">
        <button type="button" class="tile" aria-label="${p.host} jumps"><img src="${mascot(p)}" alt=""></button>
        <div>
          <h3>${p.name}</h3>
          <p class="host">Host: ${p.host}<span class="langs">${p.langs}</span></p>
        </div>
      </div>
      <p class="blurb">${p.blurb}</p>
      <p class="actions"><a class="btn" href="${live(p)}">► Play</a><a class="btn alt" href="${source(p)}">Source</a></p>
      <figure class="shots">${shots}</figure>`;
    panes.append(pane);

    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.i = i;
    b.style.setProperty('--d', `${-i * 0.18}s`);
    b.setAttribute('aria-label', `${p.host}, from ${p.name}`);
    b.innerHTML = `<img src="${mascot(p)}" alt="">`;
    parade.append(b);
  });

  let current = 0;
  function select(i, { scroll = false } = {}) {
    current = (i + P.length) % P.length;
    files.querySelectorAll('li').forEach((li) => li.setAttribute('aria-selected', String(+li.dataset.i === current)));
    files.setAttribute('aria-activedescendant', `file-${current}`);
    panes.querySelectorAll('.pane').forEach((el) => el.classList.toggle('on', +el.dataset.i === current));
    parade.querySelectorAll('button').forEach((el) => el.classList.toggle('on', +el.dataset.i === current));
    if (scroll) $('projects').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
  }
  files.tabIndex = 0;
  files.addEventListener('click', (e) => { const li = e.target.closest('li'); if (li) select(+li.dataset.i); });
  files.addEventListener('mouseover', (e) => { const li = e.target.closest('li'); if (li && matchMedia('(hover: hover)').matches) select(+li.dataset.i); });
  parade.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) select(+b.dataset.i, { scroll: true }); });
  panes.addEventListener('click', (e) => {
    const tile = e.target.closest('.tile');
    if (!tile) return;
    tile.classList.remove('jump');
    void tile.offsetWidth; // restart the animation
    tile.classList.add('jump');
  });
  select(0);

  // ---------- themes and the CRT switch ----------
  const THEMES = [['turbo', 'Turbo blue'], ['amber', 'Amber'], ['phosphor', 'Phosphor'], ['c64', 'C64'], ['paper', 'Paper']];
  function setTheme(id) {
    const t = THEMES.find((x) => x[0] === id) || THEMES[0];
    root.dataset.theme = t[0];
    $('themeName').textContent = t[1];
    store.set('rvlabs.theme', t[0]);
    document.querySelector('meta[name="theme-color"]').content = getComputedStyle(root).getPropertyValue('--bg').trim();
  }
  const nextTheme = () => setTheme(THEMES[(THEMES.findIndex((x) => x[0] === root.dataset.theme) + 1) % THEMES.length][0]);
  function setCrt(on) {
    if (on) delete root.dataset.crt; else root.dataset.crt = 'off';
    $('crtName').textContent = on ? 'on' : 'off';
    store.set('rvlabs.crt', on ? 'on' : 'off');
  }
  const toggleCrt = () => setCrt(root.dataset.crt === 'off');
  $('themeBtn').addEventListener('click', nextTheme);
  $('crtBtn').addEventListener('click', toggleCrt);
  setTheme(root.dataset.theme);
  setCrt(root.dataset.crt !== 'off');

  // ---------- contact: the postcard gets its postmark, flies into the mailbox, then the mail app opens ----------
  const MAIL = 'info@rvlabs.app';
  const NOTES = ['Hola Guille! I have an idea for an app…', 'Hola! I think I found a bug…', 'Hola from far away! Love the mascots.', 'Hola! Can Bolo count my points too?'];
  const post = $('post'), card = $('card'), postLog = $('postLog');
  let sent = 0, busy = false, face = -1;
  // Every new card carries a mascot picked at random for its stamp (never the same one twice in a row) and the next note.
  function freshCard() {
    let i = Math.floor(Math.random() * P.length);
    if (i === face) i = (i + 1) % P.length;
    face = i;
    const p = P[i];
    card.style.setProperty('--c', p.color);
    $('stampImg').src = mascot(p);
    $('note').textContent = NOTES[sent % NOTES.length];
  }
  freshCard();
  $('postmark').innerHTML = `MALLORCA<br>${new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }).toUpperCase()}<br>★`;
  function send(e) {
    const href = $('sendBtn').href;
    if (calm) { if (!e.target.closest('a')) location.href = href; return; } // no show: the link just works
    e.preventDefault();
    if (busy) return;
    busy = true;
    const from = card.getBoundingClientRect(), to = $('slot').getBoundingClientRect();
    card.style.setProperty('--dx', `${Math.round(to.left + to.width / 2 - from.left - from.width / 2)}px`);
    card.style.setProperty('--dy', `${Math.round(to.top + to.height / 2 - from.top - from.height / 2)}px`);
    post.classList.add('stamped');
    postLog.textContent = 'send postcard.txt';
    setTimeout(() => post.classList.add('flying'), 500);
    setTimeout(() => {
      post.classList.add('sent');
      postLog.textContent = `1 postcard(s) sent to ${MAIL}. Opening your mail app…`;
      location.href = href;
    }, 1400);
    setTimeout(() => {
      sent++;
      freshCard();
      post.classList.remove('stamped', 'flying', 'sent');
      card.classList.add('fresh');
      busy = false;
    }, 3400);
  }
  $('sendBtn').addEventListener('click', send);
  card.addEventListener('click', send);
  card.addEventListener('animationend', (e) => { if (e.target === card) card.classList.remove('fresh'); });
  $('copyBtn').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(MAIL); postLog.textContent = `copied ${MAIL} to the clipboard`; }
    catch { postLog.textContent = `the address is ${MAIL}`; }
  });

  // ---------- clock ----------
  const tick = () => { $('clock').textContent = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }); };
  tick();
  setInterval(tick, 20000);

  // ---------- typed prompt ----------
  const COMMANDS = ['dir /projects', 'run padel-score.app', 'type about.txt', 'theme /next', 'mail info@rvlabs.app', 'mascots /party'];
  const typed = $('typed');
  function type() {
    if (calm) { typed.textContent = COMMANDS[0]; return; }
    let c = 0, n = 0, back = false;
    (function step() {
      const text = COMMANDS[c];
      typed.textContent = text.slice(0, n);
      let wait = back ? 35 : 75 + Math.random() * 60;
      if (!back && n === text.length) { back = true; wait = 2200; }
      else if (back && n === 0) { back = false; c = (c + 1) % COMMANDS.length; wait = 400; }
      else n += back ? -1 : 1;
      setTimeout(step, wait);
    })();
  }

  // ---------- boot screen ----------
  const BOOT = [
    'RVLABS BIOS v2.0', '',
    'Memory test .......... 640K OK',
    `Mascots found ........ ${P.length}`,
    'Build step ........... none',
    'Sense of humour ...... OK', '',
    'C:\\> rvlabs.exe',
  ];
  function boot() {
    if (!root.classList.contains('boot')) { type(); return; }
    try { sessionStorage.setItem('rvlabs.intro', '1'); } catch { /* private mode */ }
    const out = $('bootText'), el = $('boot');
    let line = 0, timer = 0, done = false;
    const end = () => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      root.classList.remove('boot');
      el.removeEventListener('pointerdown', end);
      document.removeEventListener('keydown', onKey, true);
      type();
    };
    const onKey = (e) => { e.stopPropagation(); end(); };
    el.addEventListener('pointerdown', end);
    document.addEventListener('keydown', onKey, true);
    (function next() {
      if (line === BOOT.length) { timer = setTimeout(end, 450); return; }
      out.textContent += `${BOOT[line++]}\n`;
      timer = setTimeout(next, 190);
    })();
  }
  boot();

  // ---------- keyboard ----------
  const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  let konami = 0;
  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    konami = key === KONAMI[konami] ? konami + 1 : key === KONAMI[0] ? 1 : 0;
    if (konami === KONAMI.length) { konami = 0; party(); return; }
    if (/^[1-9]$/.test(key) && +key <= P.length) select(+key - 1, { scroll: true });
    else if ((key === 'ArrowDown' || key === 'ArrowUp') && document.activeElement === files) { e.preventDefault(); select(current + (key === 'ArrowDown' ? 1 : -1)); }
    else if (key === 'Enter' && !e.target.closest('a, button')) location.href = live(P[current]);
    else if (key === 't') nextTheme();
    else if (key === 'c') toggleCrt();
    else if (key === 'p') $('projects').scrollIntoView();
    else if (key === 'a') $('about').scrollIntoView();
    else if (key === 'g') location.href = 'https://github.com/grojasv';
    else if (key === 'm') $('contact').scrollIntoView();
  });

  // ---------- the party: it rains mascots ----------
  function party() {
    if (calm) return;
    for (let i = 0; i < 28; i++) {
      const img = document.createElement('img');
      img.className = 'party';
      img.src = mascot(P[i % P.length]);
      img.alt = '';
      img.style.left = `${Math.random() * 92}vw`;
      img.style.setProperty('--spin', `${(Math.random() - 0.5) * 720}deg`);
      img.style.animationDuration = `${2.2 + Math.random() * 2.2}s`;
      img.style.animationDelay = `${Math.random() * 1.4}s`;
      img.addEventListener('animationend', () => img.remove());
      document.body.append(img);
    }
  }
  window.RVLabs = { party }; // also reachable from the console
})();
