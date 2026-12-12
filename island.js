// Mallorca, in 240 × 88 pixels. The same view doubles as the idle screen.
(() => {
  'use strict';
  const { ES, calm, store } = RVLabs;
  const local = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Madrid', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  });

  function seascape(parent) {
    const canvas = document.createElement('canvas');
    canvas.width = 240;
    canvas.height = 88;
    canvas.setAttribute('aria-label', ES ? 'Un faro en la costa de Mallorca' : 'A lighthouse on the coast of Mallorca');
    canvas.setAttribute('role', 'img');
    parent.append(canvas);
    const ctx = canvas.getContext('2d');
    function box(c, x, y, w, h) {
      ctx.fillStyle = c;
      ctx.fillRect(Math.floor(x), Math.floor(y), w, h);
    }
    function disk(c, x, y, r) {
      for (let j = -r; j <= r; j++) {
        const d = Math.floor(Math.sqrt(r * r - j * j));
        box(c, x - d, y + j, 2 * d + 1, 1);
      }
    }
    let frame = 0;
    function draw() {
      if (document.hidden) return;
      const now = new Date();
      const clock = local.format(now);
      parent.dataset.time = 'MALLORCA  ' + clock;
      const [hour, mins] = clock.split(':').map(Number);
      const time = hour + mins / 60;
      // Seasonal approximation for the palette, including the summer clock change.
      const summer = Math.cos((now.getMonth() - 5) * Math.PI / 6);
      const noon = 12.8 + (now.getMonth() >= 3 && now.getMonth() <= 9 ? 1 : 0);
      const daylight = 6 + 1.4 * summer - Math.abs(time - noon);
      const night = daylight < -0.65, dusk = daylight < 1;
      const [sky, sea, light, foam, hill, rock, ink] = night
        ? [['#0c1144','#171c62','#252974','#3a4093','#5553af'], '#131946','#fff6c1','#7695df','#303072','#292458','#0b1037']
        : dusk
          ? [['#43276c','#753a87','#bd477b','#fa7458','#ffac59'], '#493371','#fff29a','#ff975c','#9e4765','#643455','#271941']
          : [['#3177db','#4195f2','#61b6fc','#80d7fe','#a8f4ff'], '#0c6896','#fff5ac','#5ef6e3','#4d91ae','#996051','#123854'];
      sky.forEach((c, i) => box(c, 0, i * 12, 240, 12));
      const y = night ? 20 : 54 - Math.round(36 * Math.sin(Math.max(0, daylight) / (6 + 1.4 * summer) * Math.PI / 2));
      if (night) {
        for (let i = 0; i < 53; i++) box(i % 9 === frame % 9 ? sky[4] : light, i * 97 % 240, i * i * 5 % 47, 1, 1);
      }
      disk(light, 165, y, night ? 8 : 13);
      if (night) disk(sky[1], 161, y - 3, 7);
      for (let i = 0; i < 4; i++) {
        const x = (frame / 6 + i * 81) % 310 - 45, h = 12 + i * 9;
        box(sky[i + 1], x, h, 34, 2);
        box(sky[i + 1], x + 7, h - 2, 15, 2);
      }
      box(sea, 0, 60, 240, 28);
      for (let i = 0; i < 220; i++) {
        const x = (i * 71 + Math.floor(frame / 3) % 240 * (i % 3 - 1) + 240) % 240;
        const row = i * i % 29;
        box(Math.abs(x - 162) < 7 + row / 2 ? light : foam, x, 60 + row, 2 + i % 6, 1);
      }
      // Far headlands, ochre cliff and a striped lighthouse.
      for (let x = 0; x < 240; x++) {
        const h = Math.round(Math.max(0, Math.abs(x - 155) * .17 - 7 + 4 * Math.sin(x / 8) + Math.cos(x / 2)));
        box(hill, x, 60 - h, 1, h);
      }
      for (let x = 0; x < 111; x++) {
        const top = 38 + Math.floor(x / 13) + Math.max(0, Math.floor((x - 76) / 3)) * 2;
        box(ink, x, top, 1, 70 - top);
        box(rock, x, top + 2, 1, Math.max(0, 61 - top + (x * 7 % 13) - x % 4));
      }
      for (let i = 0; i < 8; i++) {
        const x = i * 5, h = 8 + i * 17 % 11;
        for (let k = 0; k < h; k++) box(ink, x - Math.floor(k / 5), 43 - h + k, 1 + 2 * Math.floor(k / 5), 1);
      }
      box(ink, 49, 37, 13, 6);
      box('#ffe2bb', 51, 38, 9, 4);
      box(ink, 63, 16, 1, 5);
      box(ink, 60, 19, 7, 7);
      box(frame % 18 < 4 ? '#ffffff' : '#ffba3d', 61, 21, 5, 3);
      box(ink, 58, 25, 11, 2);
      for (let i = 0; i < 4; i++) box(i % 2 ? '#fadbaf' : '#cc3d43', 60 - (i >> 1), 27 + i * 4, 7 + 2 * (i >> 1), 4);
      box(ink, 62, 39, 3, 4);
      const boat = 119 + Math.floor(frame / 5) % 135, bob = Math.floor(frame / 4) % 2;
      for (let i = 0; i < 10; i++) box(light, boat - Math.floor(i / 2), 61 + i + bob, 1 + Math.floor(i / 2), 1);
      box(ink, boat - 7, 72 + bob, 12, 2);
      box(ink, boat - 5, 74 + bob, 8, 1);
      frame++;
    }
    draw();
    const timer = setInterval(draw, calm ? 30000 : 180);
    return () => clearInterval(timer);
  }

  const spots = [
    ['Palma', 37, 59, 'Start at La Seu. Look for its reflection in Parc de la Mar.', 'Empieza en la Seu. Busca su reflejo en el Parc de la Mar.'],
    ['Sóller', 43, 36, 'Ride the wooden tram through the orange groves to the port.', 'Sube al tranvía de madera y cruza los naranjos hasta el puerto.'],
    ['Formentor', 94, 6, 'Find the lighthouse at the end of the winding cape.', 'Busca el faro al final de las curvas del cabo.'],
    ['Santanyí', 86, 81, 'Follow the little fishing boats into Cala Figuera.', 'Sigue a los llaüts hasta el puerto de Cala Figuera.'],
  ];
  RVLabs.island = () => {
    let stop;
    const body = RVLabs.open('MALLORCA.EXE', () => stop?.());
    body.innerHTML = `
      <div class="isle-view"></div>
      <div class="isle-trip">
        <svg viewBox="0 0 128 96" aria-hidden="true" shape-rendering="crispEdges">
          <path fill="#f3cb85" stroke="#83e8cf" stroke-width="2" d="M5 69L10 57 29 44 31 39 61 19 76 12 95 4 85 12 80 13 79 18 89 15 92 19 82 22 80 29 88 34 99 32 102 26 113 31 118 39 110 43 108 49 98 62 91 78 87 84 74 91 70 86 55 80 51 71 50 61 43 58 34 59 29 65 21 70 17 64Z"/>
          <path fill="#62915b" d="M12 58L35 40 65 21 76 16 70 29 44 45 38 52 21 59ZM87 75L99 44 111 34 108 44Z"/>
          <path fill="#ffe4ab" d="M40 43L46 32 50 37 58 28 64 31 58 34 49 41 45 39Z"/>
          <path fill="#f3cb85" d="M57 92h5v3h-5ZM3 58h3v6H3Z"/>
          <path fill="none" stroke="#94432c" stroke-dasharray="2 2" d="M37 59L43 36 94 6 86 81Z"/>
          ${spots.map(([, x, y]) => `<circle cx="${x}" cy="${y}" r="3" />`).join('')}
        </svg>
        <div><div class="isle-stops">${spots.map(([name]) => `<button type="button">${name}</button>`).join('')}</div>
        <p aria-live="polite"></p></div>
      </div>
      <label class="isle-idle"><input type="checkbox"> ${ES ? 'Salvapantallas tras 2 min' : 'Screensaver after 2 min'}</label>`;
    stop = seascape(body.querySelector('.isle-view'));
    const dots = body.querySelectorAll('circle');
    const buttons = body.querySelectorAll('.isle-stops button');
    function visit(i) {
      buttons.forEach((b, n) => {
        b.setAttribute('aria-pressed', n === i);
        dots[n].setAttribute('fill', n === i ? '#ff374c' : '#fcf2c8');
      });
      body.querySelector('p').textContent = spots[i][ES ? 4 : 3];
    }
    buttons.forEach((b, i) => b.onclick = () => visit(i));
    visit(0);
    const toggle = body.querySelector('input');
    toggle.checked = enabled;
    toggle.onchange = () => {
      enabled = toggle.checked;
      store.set('rvlabs.saver', enabled ? 'on' : 'off');
      reset();
    };
  };

  let enabled = store.get('rvlabs.saver') === 'on' || (!calm && store.get('rvlabs.saver') !== 'off');
  let timer, saver;
  function reset() {
    clearTimeout(timer);
    if (!enabled || document.hidden || saver) return;
    timer = setTimeout(() => {
      if (document.querySelector('dialog[open], input:focus, textarea:focus') || !document.hasFocus()) reset();
      else RVLabs.saver();
    }, 120000);
  }

  RVLabs.saver = () => {
    if (saver) return;
    saver = document.createElement('dialog');
    saver.className = 'isle-saver';
    saver.setAttribute('aria-label', 'Mallorca');
    saver.innerHTML = `<div class="isle-view"></div><button type="button">${ES ? 'Toca o pulsa una tecla para volver' : 'Tap or press any key to return'}</button>`;
    document.body.append(saver);
    const stop = seascape(saver.firstChild);
    saver.onclick = () => saver.close();
    saver.onclose = () => {
      stop();
      saver.remove();
      saver = null;
      reset();
    };
    saver.showModal();
  };
  window.addEventListener('keydown', e => {
    if (saver?.open) {
      e.stopPropagation();
      e.preventDefault();
      saver.close();
    } else reset();
  }, true);
  window.addEventListener('pointermove', e => {
    if (saver?.open && e.pointerType === 'mouse') saver.close();
    else reset();
  }, { passive: true });
  for (const event of ['pointerdown', 'scroll', 'focus', 'visibilitychange']) {
    document.addEventListener(event, reset, { capture: true, passive: true });
  }
  reset();
})();
