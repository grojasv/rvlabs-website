// RV Labs: the page logic. Builds the project list from projects.js, then adds the boot screen,
// the typed prompt, keyboard shortcuts, themes, the CRT switch, the postcard and the shared program window.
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

  // ---------- language: Spanish for Spanish browsers, English for everyone else (the head script decided; no selector) ----------
  const ES = root.lang === 'es';
  const T = ES ? {
    skip: 'toca o pulsa cualquier tecla para saltar',
    mProjects: '<b>P</b>royectos', mAbout: '<b>A</b>cerca', mMail: '<b>M</b>ail',
    tag: 'Apps pequeñas. Mascotas grandes. Hechas en Mallorca.',
    wProjects: '═ PROYECTOS ═', wAbout: '═ ACERCA.TXT ═', wContact: '═ POSTAL.EXE ═',
    about1: '¡Hola! Soy Guille. Hago apps pequeñas para la gente que tengo cerca, desde Mallorca.',
    about2: 'Cada una tiene su mascota, con voz y sintonía propias, tres idiomas y ni un solo paso de build. Todas se instalan en el móvil y funcionan sin conexión, hacen tarjetas para compartir y guardan copia de tus datos, y las mascotas se disfrazan en las fiestas. La excepción es Vibe Mode, que vive en una Steam Machine. Todo el código es público.',
    about3: 'Ese es el turno de noche. De día soy product engineer en Barkibu, donde cuido de la tarjeta con la que se paga al veterinario y mantengo producción en marcha con una flota de agentes de IA.',
    contact: '¿Has pillado un bug, quieres una app o solo pasabas a saludar? Manda una postal a Mallorca.',
    send: '► Mandar una postal', copy: 'Copiar dirección',
    kSelect: 'Elegir', kBrowse: 'Moverse', kPlay: 'Abrir', kTheme: 'Tema',
    title: 'RV Labs · apps pequeñas con mascotas grandes',
    description: 'RV Labs: apps pequeñas con mascotas grandes, hechas en Mallorca por Guille.',
    news: '── NOVEDADES ──',
    files: (n) => ` ${n} archivo(s)`, host: 'Presenta', play: '► Abrir', install: '► Instalar', source: 'Código',
    jumps: (h) => `${h} salta`, from: (h, n) => `${h}, de ${n}`, phone: (n, alt) => `${n} en un móvil: ${alt}`, tv: (n, alt) => `${n} en la tele: ${alt}`, screen: 'pantalla',
    labels: { Menu: 'Menú', 'The mascots': 'Las mascotas', Projects: 'Proyectos', Shortcuts: 'Atajos' },
    themes: ['Azul turbo', 'Ámbar', 'Fósforo', 'C64', 'Papel'], on: 'sí', off: 'no',
    notes: ['¡Hola, Guille! Tengo una idea para una app…', '¡Hola! Creo que he pillado un bug…', '¡Hola desde lejos! Me encantan las mascotas.', '¡Hola! ¿Bolo también me cuenta los puntos a mí?'],
    sending: 'send postal.txt', sent: (m) => `1 postal(es) enviada(s) a ${m}. Abriendo tu correo…`,
    copied: (m) => `${m} copiada al portapapeles`, address: (m) => `la dirección es ${m}`,
    boot: (n) => ['RVLABS BIOS v2.0', '', 'Test de memoria ....... 640K OK', `Mascotas encontradas .. ${n}`, 'Paso de build ........ ninguno', 'Sentido del humor .... OK', '', 'C:\\> rvlabs.exe'],
    locale: 'es-ES',
  } : {
    news: '── WHAT’S NEW ──',
    files: (n) => ` ${n} file(s)`, host: 'Host', play: '► Play', install: '► Install', source: 'Source',
    jumps: (h) => `${h} jumps`, from: (h, n) => `${h}, from ${n}`, phone: (n, alt) => `${n} on a phone: ${alt}`, tv: (n, alt) => `${n} on the TV: ${alt}`, screen: 'screen',
    themes: ['Turbo blue', 'Amber', 'Phosphor', 'C64', 'Paper'], on: 'on', off: 'off',
    notes: ['Hola Guille! I have an idea for an app…', 'Hola! I think I found a bug…', 'Hola from far away! Love the mascots.', 'Hola! Can Bolo count my points too?'],
    sending: 'send postcard.txt', sent: (m) => `1 postcard(s) sent to ${m}. Opening your mail app…`,
    copied: (m) => `copied ${m} to the clipboard`, address: (m) => `the address is ${m}`,
    boot: (n) => ['RVLABS BIOS v2.0', '', 'Memory test .......... 640K OK', `Mascots found ........ ${n}`, 'Build step ........... none', 'Sense of humour ...... OK', '', 'C:\\> rvlabs.exe'],
    locale: 'en-GB',
  };
  if (ES) {
    // The English is in the page itself (it is what a visitor without JavaScript reads); Spanish replaces it here.
    document.querySelectorAll('[data-t]').forEach((el) => { el.innerHTML = T[el.dataset.t]; });
    document.querySelectorAll('[aria-label]').forEach((el) => { const l = T.labels[el.getAttribute('aria-label')]; if (l) el.setAttribute('aria-label', l); });
    document.title = T.title;
    document.querySelector('meta[name="description"]').content = T.description;
  }
  // A project's Spanish lives next to its English, in projects.js: { es: { blurb, shots, host } }.
  const loc = (p, k) => (ES && p.es && p.es[k]) || p[k];

  // Each app's own address comes from its entry (app.json's url). No address, no Play button and an error: the test fails on it.
  const live = (p) => p.url || (console.error(`${p.id}: no url in projects.js`), '');
  const source = (p) => `https://github.com/grojasv/${p.repo || p.id}`;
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
  parade.style.setProperty('--across', Math.min(P.length, 12)); // one row on a wide screen
  parade.style.setProperty('--phone', P.length > 10 ? 6 : 5); // two rows on a phone, up to twelve
  files.style.setProperty('--digits', String(P.length).length); // 10 and up line up with 1-9
  $('count').textContent = T.files(P.length);
  // The number keys reach the first ten projects (0 is the tenth); the hint in the status bar says so, however many there are.
  const keys = Math.min(P.length, 9);
  $('numKeys').textContent = keys > 1 ? `1-${keys}${P.length > 9 ? ', 0' : ''}` : '1';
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
      const [w, h] = p.tv ? [1099, 618] : wide ? [1099, 508] : [508, 1099];
      const alt = (loc(p, 'shots') || [])[n - 1] || `${T.screen} ${n}`;
      return `<img src="assets/shots/${p.id}-${n}.jpg" alt="${(p.tv ? T.tv : T.phone)(p.name, alt)}" width="${w}" height="${h}" loading="lazy"${wide ? ' class="wide"' : ''}>`;
    }).join('');
    pane.innerHTML = `
      <div class="pane-top">
        <button type="button" class="tile" aria-label="${T.jumps(loc(p, 'host'))}"><img src="${mascot(p)}" alt=""></button>
        <div>
          <h3>${p.name}</h3>
          <p class="host">${T.host}: ${loc(p, 'host')}<span class="langs">${p.langs}</span></p>
        </div>
      </div>
      <p class="blurb">${loc(p, 'blurb')}</p>
      <p class="actions">${live(p) ? `<a class="btn" href="${live(p)}">${p.tv ? T.install : T.play}</a>` : ''}<a class="btn alt" href="${source(p)}">${T.source}</a></p>
      <div class="news" hidden></div>
      <figure class="shots">${shots}</figure>`;
    panes.append(pane);

    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.i = i;
    b.style.setProperty('--d', `${-i * 0.18}s`);
    b.setAttribute('aria-label', T.from(loc(p, 'host'), p.name));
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
  function meet() {
    lab.discover(current);
    lab.jingle(current);
  }
  function visit(i) {
    select(i, { scroll: true });
    lab.react(current);
    meet();
  }
  files.addEventListener('click', (e) => {
    const li = e.target.closest('li');
    if (li) { select(+li.dataset.i); meet(); }
  });
  files.addEventListener('mousemove', (e) => { const li = e.target.closest('li'); if (li && +li.dataset.i !== current && matchMedia('(hover: hover)').matches) select(+li.dataset.i); });
  parade.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) visit(+b.dataset.i); });
  panes.addEventListener('click', (e) => {
    const tile = e.target.closest('.tile');
    if (!tile) return;
    lab.react(current);
    meet();
  });
  select(0);

  // ---------- what's new: each app's own news for its players (its data/news.json), read live from the app ----------
  // Nothing to keep up here: an app publishes a line and its pane shows it. An app that cannot be read just shows no news.
  const NEWS_MAX = 2;
  const plain = (s) => String(s || '').replace(/<[^>]+>/g, '').replace(/\*\*/g, '').trim();
  const say = (o) => plain(o && typeof o === 'object' ? o[ES ? 'es' : 'en'] || o.en || o.es || o.ca : o);
  const day = (iso) => {
    const d = new Date(`${iso}T12:00:00`);
    if (isNaN(d)) return '';
    const year = d.getFullYear() !== new Date().getFullYear() && { year: 'numeric' };
    return d.toLocaleDateString(T.locale, { day: '2-digit', month: 'short', ...year }).toUpperCase().replace('.', '');
  };
  P.forEach(async (p, i) => {
    if (!p.url || p.tv) return; // no address, nowhere to read from (and live() has already said so)
    try {
      const r = await fetch(`${p.url}data/news.json`);
      if (!r.ok) return;
      const items = (await r.json()).filter((n) => n && say(n.text)).sort((a, b) => (b.id || 0) - (a.id || 0)).slice(0, NEWS_MAX);
      if (!items.length) return;
      const box = panes.querySelector(`.pane[data-i="${i}"] .news`);
      const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
      const list = el('ul');
      for (const n of items) {
        const li = el('li');
        li.append(
          el('span', 'news-when', [day(n.date), n.version && `v${plain(n.version)}`].filter(Boolean).join(' · ')),
          el('span', '', [plain(n.emoji || n.icon), say(n.title), say(n.text)].filter(Boolean).join(' ')),
        );
        list.append(li);
      }
      box.append(el('h4', '', T.news), list);
      box.hidden = false;
    } catch { /* offline, or the app has no news yet */ }
  });

  // ---------- themes and the CRT switch ----------
  const THEMES = ['turbo', 'amber', 'phosphor', 'c64', 'paper'].map((id, i) => [id, T.themes[i]]);
  if (store.get('rvlabs.sunset') === 'on') unlockTheme(false);
  function unlockTheme(activate) {
    if (!THEMES.some(([id]) => id === 'sunset')) THEMES.push(['sunset', ES ? 'Ocaso' : 'Sunset']);
    store.set('rvlabs.sunset', 'on');
    if (activate) setTheme('sunset');
  }
  function setTheme(id) {
    const t = THEMES.find((x) => x[0] === id) || THEMES[0];
    root.dataset.theme = t[0];
    document.dispatchEvent(new Event('rvtheme'));
    $('themeName').textContent = t[1];
    store.set('rvlabs.theme', t[0]);
    document.querySelector('meta[name="theme-color"]').content = getComputedStyle(root).getPropertyValue('--bg').trim();
  }
  const nextTheme = () => setTheme(THEMES[(THEMES.findIndex((x) => x[0] === root.dataset.theme) + 1) % THEMES.length][0]);
  function setCrt(on) {
    if (on) delete root.dataset.crt; else root.dataset.crt = 'off';
    $('crtName').textContent = on ? T.on : T.off;
    store.set('rvlabs.crt', on ? 'on' : 'off');
  }
  const toggleCrt = () => setCrt(root.dataset.crt === 'off');
  $('themeBtn').addEventListener('click', nextTheme);
  $('crtBtn').addEventListener('click', toggleCrt);
  setTheme(root.dataset.theme);
  setCrt(root.dataset.crt !== 'off');

  // ---------- contact: the postcard gets its postmark, flies into the mailbox, then the mail app opens ----------
  const MAIL = 'info@rvlabs.app';
  const NOTES = T.notes;
  const post = $('post'), card = $('card'), postLog = $('postLog');
  let sent = 0, busy = false, face = -1;
  // Every new card carries a mascot picked at random for its stamp (never the same one twice in a row) and the next note.
  function freshCard() {
    let i = Math.floor(Math.random() * P.length);
    if (i === face) i = (i + 1) % P.length;
    setStamp(i);
    $('note').textContent = NOTES[sent % NOTES.length];
  }
  function setStamp(i) {
    face = i;
    const p = P[i];
    card.style.setProperty('--c', p.color);
    $('stampImg').src = mascot(p);
    $('stampBtn').title = loc(p, 'host') + (ES ? ' · Cambiar sello' : ' · Change stamp');
  }
  $('stampBtn').onclick = (e) => {
    e.stopPropagation();
    if (!busy) { setStamp((face + 1) % P.length); lab.beep(490, .06); }
  };
  freshCard();
  $('postmark').innerHTML = `MALLORCA<br>${new Date().toLocaleDateString(T.locale, { day: '2-digit', month: 'short' }).toUpperCase().replace('.', '')}<br>★`;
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
    postLog.textContent = T.sending;
    setTimeout(() => post.classList.add('flying'), 500);
    setTimeout(() => {
      post.classList.add('sent');
      postLog.textContent = T.sent(MAIL);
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
    try { await navigator.clipboard.writeText(MAIL); postLog.textContent = T.copied(MAIL); }
    catch { postLog.textContent = T.address(MAIL); }
  });

  // ---------- clock ----------
  let palma = false;
  function tick() {
    const time = new Date().toLocaleTimeString('en-GB', {
      hour: '2-digit', minute: '2-digit', timeZone: palma ? 'Europe/Madrid' : undefined,
    });
    const clock = $('clock');
    clock.textContent = (palma ? (+time.slice(0, 2) >= 7 && +time.slice(0, 2) < 20 ? '☀ ' : '☾ ') : '') + time;
    clock.title = palma ? (ES ? 'Volver a la hora local' : 'Show local time') : (ES ? 'Hora de Mallorca' : 'Show Mallorca time');
    clock.setAttribute('aria-pressed', palma);
  }
  $('clock').onclick = () => { palma = !palma; tick(); };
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
  const BOOT = T.boot(P.length);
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
    if (e.defaultPrevented || document.querySelector('dialog[open]') || e.target.closest('input,textarea,select,[contenteditable]')) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    konami = key === KONAMI[konami] ? konami + 1 : key === KONAMI[0] ? 1 : 0;
    if (konami === KONAMI.length) { konami = 0; party(); return; }
    if (/^\d$/.test(key) && (+key || 10) <= P.length) { select((+key || 10) - 1, { scroll: true }); meet(); } // 0 is the tenth
    else if ((key === 'ArrowDown' || key === 'ArrowUp') && document.activeElement === files) { e.preventDefault(); select(current + (key === 'ArrowDown' ? 1 : -1)); meet(); }
    else if (key === 'Enter' && !e.target.closest('a, button')) location.href = live(P[current]);
    else if (key === 't') nextTheme();
    else if (key === 'c') toggleCrt();
    else if (key === 'p') $('projects').scrollIntoView();
    else if (key === 'a') $('about').scrollIntoView();
    else if (key === 'm') $('contact').scrollIntoView();
  });

  // ---------- the party: it rains mascots ----------
  function party() {
    if (calm) {
      open('PARTY.EXE').textContent = '★ ' + P.map(p => loc(p, 'host')).join(' ★ ') + ' ★';
      return;
    }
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
  // Programs share a modal. Dispose timers and listeners on Escape or when switching programs.
  const dialog = $('program'), body = $('programBody');
  let dispose;
  function reset() {
    dispose?.();
    dispose = null;
    body.replaceChildren();
    body.className = '';
  }
  function open(title, cleanup) {
    reset();
    dispose = cleanup;
    $('programTitle').textContent = title;
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    $('closeBtn').focus();
    return body;
  }
  const close = () => dialog.close();
  dialog.addEventListener('close', () => { if (!dialog.open) reset(); });
  $('closeBtn').onclick = close;
  $('closeBtn').ariaLabel = ES ? 'Cerrar' : 'Close';
  $('commandBtn').ariaLabel = ES ? 'Abrir terminal' : 'Open terminal';
  $('commandBtn').onclick = $('helpBtn').onclick = () => lab.terminal();
  $('dexBtn').onclick = () => lab.dex();
  $('islandBtn').onclick = () => lab.island();
  $('randomBtn').onclick = () => visit(current + 1 + Math.floor(Math.random() * (P.length - 1)));
  if (ES) {
    $('helpBtn').textContent = '[?] Ayuda';
    $('randomBtn').textContent = '↻ Al azar';
  }

  // Bolo's entirely unnecessary repair service.
  let taps = 0, lastTap = 0;
  $('logo').onclick = () => {
    const now = Date.now();
    taps = now - lastTap < 900 ? taps + 1 : 1;
    lastTap = now;
    if (taps < 4) return;
    taps = 0;
    const panel = open('BOLO.SYS', () => clearTimeout(timer));
    const message = document.createElement('p');
    message.textContent = ES ? 'ERROR 04 · Demasiados clics. Bolo está reparando el logo…' : 'ERROR 04 · Too many clicks. Bolo is repairing the logo…';
    message.role = 'status';
    const bolo = new Image(94);
    bolo.src = mascot(P[0]);
    bolo.alt = 'Bolo';
    panel.append(bolo, message);
    const timer = setTimeout(() => {
      lab.beep(660, .12);
      message.textContent = ES ? 'Listo. Solo había que soplar el cartucho.' : 'Fixed. Just had to blow on the cartridge.';
    }, calm ? 0 : 1400);
  };

  const lab = window.RVLabs = {
    ES, calm, store, open, close, party, visit, nextTheme, toggleCrt, unlockTheme,
  };
})();
