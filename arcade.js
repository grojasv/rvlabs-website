// Four tiny cartridges. Only the two action games run an animation loop.
(() => {
  'use strict';
  const lab = window.RVLabs;
  const t = (en, es) => lab.ES ? es : en;
  const games = [
    ['pong', 'Bolo Pong', 'padel-score'],
    ['catch', t('Scoop Catch', 'A por helados'), 'heladero-loco'],
    ['duro', t('Double or Nothing', 'Doble o nada'), 'economics-game'],
    ['memory', t('Mascot Memory', 'Parejas'), 'laboratorio-mellis'],
  ];
  const image = id => `<img src="assets/mascots/${id}.svg" alt="">`;
  const best = t('Best', 'Récord');
  const key = id => 'rvlabs.arcade.' + id;
  const high = id => Number(lab.store.get(key(id))) || 0;
  const unit = id => id === 'memory' ? t(' turns', ' turnos') : '';

  lab.arcade = () => {
    let events, frame, timeout;
    function reset() {
      events?.abort();
      cancelAnimationFrame(frame);
      clearTimeout(timeout);
    }
    const body = lab.open('ARCADE.EXE', reset);
    const screen = document.createElement('div');
    screen.className = 'cabinet';
    body.append(screen);
    const find = sel => screen.querySelector(sel);
    function render(html) {
      reset();
      events = new AbortController();
      screen.innerHTML = html;
      screen.closest('dialog').scrollTop = 0;
    }
    function menu(active = 0) {
      render(`<h3>★ ${t('Choose a game', 'Elige un juego')} ★</h3>
        <div class="cartridges">${games.map(([id, name, host]) =>
          `<button>${image(host)}<span>${name}</span><small>${best} ${high(id) ? high(id) + unit(id) : '—'}</small></button>`
        ).join('')}</div>`);
      const buttons = screen.querySelectorAll('button');
      buttons.forEach((b, i) => b.onclick = () => play(i));
      buttons[active].focus();
    }
    function play(i) {
      const [id, title, host] = games[i];
      render(`<header><button class="btn alt">◄ ${t('Games', 'Juegos')}</button>
        <span>${best} ${high(id) ? high(id) + unit(id) : '—'}</span></header>
        <h3>${image(host)} ${title}</h3>
        <div class="arc-field"></div><p role="status"></p><div class="arc-actions"></div>`);
      find('header button').onclick = () => menu(i);
      const field = find('.arc-field'), actions = find('.arc-actions'), status = find('[role=status]');
      function button(label, fn) {
        const b = document.createElement('button');
        b.className = 'btn';
        b.textContent = label;
        b.onclick = fn;
        actions.append(b);
        return b;
      }
      function finish(score, message) {
        reset();
        const record = score && (!high(id) || (id === 'memory' ? score < high(id) : score > high(id)));
        if (record) {
          lab.store.set(key(id), String(score));
          find('header span').textContent = best + ' ' + score + unit(id);
        }
        lab.beep(record ? 880 : 220, .18);
        status.textContent = (record ? t('★ New best! ', '★ ¡Récord! ') : '') + message;
        actions.replaceChildren();
        button(t('Play again', 'Otra partida'), () => play(i)).focus();
      }
      if (id === 'memory') memory(field, status, finish);
      else if (id === 'duro') double(field, status, button, finish);
      else rally(id === 'pong', field, status, button, finish);
    }

    function memory(field, status, finish) {
      const shuffle = (cards) => {
        for (let j = cards.length - 1; j > 0; j--) {
          const k = Math.floor(Math.random() * (j + 1));
          [cards[j], cards[k]] = [cards[k], cards[j]];
        }
        return cards;
      };
      const cast = shuffle([...window.RV_PROJECTS]).slice(0, 6); // six different hosts every game
      const deck = shuffle([...cast, ...cast]);
      let first, turns = 0, pairs = 0, locked = false;
      status.textContent = t('Find the pairs in as few turns as possible.', 'Encuentra las parejas en el mínimo de turnos.');
      field.className += ' pairs';
      deck.forEach((p, index) => {
        const card = document.createElement('button');
        field.append(card);
        const hide = () => {
          card.textContent = '?';
          card.setAttribute('aria-label', t('Card ', 'Carta ') + (index + 1));
        };
        hide();
        card.onclick = () => {
          if (locked || card === first?.card || card.disabled) return;
          const name = (lab.ES && p.es?.host) || p.host;
          card.innerHTML = image(p.id);
          card.setAttribute('aria-label', name);
          lab.beep(440, .05);
          status.textContent = name;
          if (!first) { first = { card, p, hide }; return; }
          turns++;
          if (p === first.p) {
            first.card.disabled = card.disabled = true;
            first = null;
            pairs++;
            if (pairs === deck.length / 2) return finish(turns, turns + unit('memory'));
            field.querySelector('button:enabled').focus({ preventScroll: true });
          } else {
            locked = true;
            timeout = setTimeout(() => {
              hide(); first.hide(); first = null; locked = false;
            }, 850);
          }
          status.textContent = `${name} · ${pairs}/${deck.length / 2} · ${turns}${unit('memory')}`;
        };
      });
      field.firstChild.focus();
    }

    function double(field, status, button, finish) {
      let pot = 1;
      field.innerHTML = '<div class="duro-coin">1</div>';
      const coin = field.firstChild;
      status.textContent = t('Heads doubles your tokens. Tails takes them all.', 'Cara dobla tus fichas. Cruz las pierde todas.');
      const bank = () => finish(pot, t(`You banked ${pot}!`, `¡Te llevas ${pot}!`));
      button(t('Flip', 'Lanzar'), () => {
        pot = Math.random() < .5 ? 2 * pot : 0;
        coin.textContent = pot;
        if (!lab.calm) coin.animate([{ transform: 'rotateY(360deg)' }, { transform: 'rotateY(0)' }], 300);
        if (!pot) return finish(0, t('Tails! Duro keeps the change.', '¡Cruz! Duro se queda el cambio.'));
        if (pot >= 256) return bank();
        lab.beep(660, .1);
        status.textContent = t(`Heads! Keep ${pot} or try for ${pot * 2}?`, `¡Cara! ¿Te quedas con ${pot} o vas a por ${pot * 2}?`);
      }).focus();
      button(t('Cash out', 'Cobrar'), bank);
    }

    // Both games use a 240 × 144 court. In Catch each scoop starts from a new lane.
    function rally(pong, field, status, button, finish) {
      field.innerHTML = '<canvas width="240" height="144"></canvas>';
      const canvas = field.firstChild, ctx = canvas.getContext('2d');
      const colors = getComputedStyle(screen);
      const ink = name => colors.getPropertyValue('--' + name);
      const fg = ink('fg'), hi = ink('hi'), ac = ink('ac');
      const goal = pong ? t('Return the ball.', 'Devuelve la pelota.') : t('Catch the scoops.', 'Atrapa las bolas.');
      canvas.setAttribute('aria-label', goal);
      status.textContent = goal + t(' Drag or use ← →. 25 seconds, 3 lives.', ' Arrastra o usa ← →. 25 segundos, 3 vidas.');
      let x = 120, y = 16, vx = pong ? 84 : 0, vy = 82;
      let pad = 120, target = pad, direction = 0, score = 0, lives = 3, elapsed = 0;
      const clamp = n => Math.max(23, Math.min(217, n));
      function draw() {
        ctx.clearRect(0, 0, 240, 144);
        const rect = (color, a, b, w, h) => {
          ctx.fillStyle = color;
          ctx.fillRect(Math.round(a), Math.round(b), w, h);
        };
        ctx.globalAlpha = .35;
        for (let j = 0; j < 240; j += 8) rect(fg, j, 72, 4, 1);
        ctx.globalAlpha = 1;
        if (!pong) {
          for (let j = 0; j < 6; j++) rect(hi, pad - 18 + j * 3, 132 + j * 2, 36 - j * 6, 2);
        }
        rect(ac, pad - 23, 126, 46, 6);
        rect(fg, pad - 21, 126, 42, 2);
        rect(hi, x - 5, y - 3, 10, 6);
        rect(hi, x - 3, y - 5, 6, 10);
        if (!pong) rect(hi, x - 6, y + 3, 12, 2);
        rect(fg, x - 2, y - 3, 2, 2);
      }
      draw();
      button(t('Start', 'Empezar'), e => {
        e.target.remove();
        canvas.tabIndex = 0;
        canvas.focus();
        const { signal } = events;
        const steer = e => {
          if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
          e.preventDefault();
          direction = e.type === 'keyup' ? 0 : e.key === 'ArrowLeft' ? -1 : 1;
          target = clamp(pad + direction * 10);
        };
        canvas.addEventListener('keydown', steer, { signal });
        canvas.addEventListener('keyup', steer, { signal });
        canvas.addEventListener('blur', () => { direction = 0; }, { signal });
        const aim = e => {
          const box = canvas.getBoundingClientRect();
          target = clamp((e.clientX - box.left) * 240 / box.width);
        };
        canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); aim(e); }, { signal });
        canvas.addEventListener('pointermove', aim, { signal });
        let previous = performance.now();
        function update(now) {
          const dt = Math.min(.05, (now - previous) / 1000);
          previous = now;
          elapsed += dt;
          if (direction) target = clamp(target + direction * dt * 220);
          pad = target;
          x += vx * dt; y += vy * dt;
          if (x < 5 || x > 235) { vx = -vx; x = Math.max(5, Math.min(235, x)); }
          if (y < 5) { vy = -vy; y = 5; }
          if (y >= 121) {
            const hit = Math.abs(x - pad) <= 27;
            if (hit) score++; else lives--;
            lab.beep(hit ? 540 : 120, .075);
            if (pong && hit) {
              y = 121; vy = -Math.min(205, vy + 14);
              vx = Math.max(-160, Math.min(160, vx * .65 + (x - pad) * 5));
            } else {
              y = 6; x = 10 + Math.random() * 220;
              vy = pong ? 82 : Math.min(180, 90 + score * 6);
            }
          }
          draw();
          const points = t('Score ', 'Puntos ') + score;
          if (!lives || elapsed >= 25) return finish(score, points);
          const line = `${points} · ${'♥'.repeat(lives)} · ${Math.ceil(25 - elapsed)}s`;
          if (line !== status.textContent) status.textContent = line;
          frame = requestAnimationFrame(update);
        }
        frame = requestAnimationFrame(update);
      }).focus();
    }
    menu();
  };
})();
