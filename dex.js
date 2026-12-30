// Store IDs, so adding a project or changing shelf order never swaps a discovery.
(function () {
  'use strict';
  const { ES, store } = RVLabs;
  const projects = RV_PROJECTS;
  const profiles = {
    'padel-score': ES ? ['Incansable', 'Pelotas de melón', 'Canta el marcador dormido'] : ['Relentless', 'Melon balls', 'Calls the score in his sleep'],
    'gym-coach': ES ? ['Dramático', 'Tortilla de doce huevos', 'Hace flexiones con las cejas'] : ['Theatrical', 'A twelve-egg omelette', 'Does push-ups with his eyebrows'],
    'heladero-loco': ES ? ['Experimental', 'Sorbete de gazpacho', 'Se congela el cerebro a voluntad'] : ['Experimental', 'Gazpacho sorbet', 'Gets brain freeze on command'],
    'laboratorio-mellis': ES ? ['Inseparables', 'Dos medias pizzas', 'Se leen la mente… a la vez'] : ['Inseparable', 'Two half pizzas', 'Read each other’s minds… at the same time'],
    'economics-game': ES ? ['Tacaño', 'La muestra gratis', 'Huele una oferta a tres calles'] : ['Thrifty', 'Free samples', 'Smells a bargain three blocks away'],
    bitacora: ES ? ['Nómada', 'Bocata de aeropuerto', 'Colecciona sellos en la frente'] : ['Nomadic', 'Airport sandwiches', 'Collects stamps on his forehead'],
    'school-menu': ES ? ['Cotilla', 'El último croquetón', 'Cuenta los guisantes de oído'] : ['A gossip', 'The last croqueta', 'Counts peas by ear'],
    'cami-a-lluc': ES ? ['Noctámbula', 'Galletas de Inca', 'Ilumina el interior de las botas'] : ['Night owl', 'Biscuits from Inca', 'Lights up the inside of her boots'],
    'bingo-musical': ES ? ['Nostálgica', 'Chicle de fresa', 'Adivina la canción antes de que suene'] : ['Nostalgic', 'Strawberry gum', 'Names the song before it starts'],
    excursions: ES ? ['Friolero', 'Migas de bocadillo', 'Encuentra el sol hasta de noche'] : ['Always chilly', 'Sandwich crumbs', 'Finds a sunny spot at night'],
    'vibe-mode': ES ? ['Discreción absoluta', 'Tostadas de medianoche', 'Sabe qué luz te has dejado encendida'] : ['Discreet', 'Midnight toast', 'Knows which light you left on'],
  };
  const key = 'rvlabs.dex';
  const found = new Set();
  try {
    const saved = JSON.parse(store.get(key));
    if (Array.isArray(saved)) saved.forEach(id => found.add(id));
  } catch { /* An unreadable collection starts empty. */ }

  const count = document.getElementById('dexCount');
  const host = p => (ES && p.es?.host) || p.host;
  const known = p => found.has(p.id);
  let latest = projects.find(known);

  function update(activate) {
    const n = projects.filter(known).length;
    count.textContent = `${n}/${projects.length}`;
    if (n === projects.length) RVLabs.unlockTheme(activate);
  }
  update(false);

  RVLabs.discover = i => {
    latest = projects[i];
    if (known(latest)) return;
    found.add(latest.id);
    store.set(key, JSON.stringify([...found]));
    update(true);
  };

  RVLabs.dex = () => {
    const body = RVLabs.open('MASCOTDEX.DAT');
    const complete = projects.every(known);
    const hint = complete
      ? (ES ? '★ Has desbloqueado el tema Ocaso.' : '★ Sunset theme unlocked.')
      : (ES ? 'Elige las apps en Proyectos para descubrir a sus mascotas y desbloquear un tema.' : 'Select apps in Projects to meet their mascots and unlock a theme.');
    body.innerHTML = `<p><span id="dexTotal">${count.textContent}</span> ${hint}</p>
      <div class="dex-grid"></div><div class="dex-bio" role="status"></div>`;
    const grid = body.querySelector('.dex-grid');
    const bio = body.querySelector('.dex-bio');
    const labels = ES ? ['Carácter', 'Comida favorita', 'Poder inútil'] : ['Personality', 'Favourite food', 'Useless power'];

    function show(p) {
      latest = p;
      projects.forEach((item, i) => grid.children[i].setAttribute('aria-pressed', String(item === p)));
      const facts = profiles[p.id];
      bio.innerHTML = `<h3>${host(p)} · ${p.name}</h3>` + (facts
        ? facts.map((fact, i) => `<div><span>${labels[i]}</span> ${fact}</div>`).join('')
        : (ES && p.es?.blurb) || p.blurb);
    }

    projects.forEach((p, i) => {
      const button = document.createElement('button');
      if (known(p)) {
        button.style.backgroundColor = p.color;
        button.innerHTML = `<img src="assets/mascots/${p.id}.svg" alt="${host(p)}">`;
        button.title = host(p);
        button.onclick = () => show(p);
      } else {
        button.disabled = true;
        button.textContent = '?';
        button.setAttribute('aria-label', (ES ? 'Sin descubrir ' : 'Undiscovered ') + (i + 1));
      }
      grid.append(button);
    });
    if (latest) show(latest);
  };
})();
