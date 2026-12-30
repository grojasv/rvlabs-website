// The first tap introduces the host. Tap again to hear the rest of the story.
(function () {
  'use strict';
  const { ES, calm } = RVLabs;
  const lines = {
    'padel-score': [
      ['Fifteen–love! That click was in.', '¡Quince a cero! Ese clic ha entrado.'],
      ['The glass counts. Your excuses don’t.', 'El cristal vale. Tus excusas no.'],
      ['Quiet, please. My hair is serving.', 'Silencio, por favor. Saca mi flequillo.'],
    ],
    'gym-coach': [
      ['That’s one rep. Other thumb!', '¡Una repetición! ¡Ahora el otro pulgar!'],
      ['Shoulders down. Chin up. Cape optional.', 'Hombros abajo. Barbilla arriba. Capa opcional.'],
      ['Who put the weights on the space bar?', '¿Quién ha puesto pesas en la barra espaciadora?'],
    ],
    'heladero-loco': [
      ['I said ONE scoop. Who set it to turbo?', 'Dije UNA bola. ¿Quién ha puesto el turbo?'],
      ['Today’s flavour is ensaïmada. Obviously.', 'Hoy toca helado de ensaïmada. Faltaría más.'],
      ['Quick! Lick the screen before it melts!', '¡Rápido! ¡Lame la pantalla antes de que se derrita!'],
    ],
    'laboratorio-mellis': [
      ['One drop of… Oops. New colours!', 'Una gotita de… ¡Uy! ¡Colores nuevos!'],
      ['You said mix it! — I said FIX it!', '¡Dijiste que lo agitara! — ¡Que lo apagara!'],
      ['Let’s call this one “totally on purpose”.', 'A este lo llamaremos «era justo lo que queríamos».'],
    ],
    'economics-game': [
      ['A free website? Terrible business model.', '¿Una web gratis? Mal negocio.'],
      ['Heads, I win. Tails, you owe me a churro.', 'Cara, gano yo. Cruz, me debes un churro.'],
      ['Diversify. Use both pockets.', 'Diversifica. Usa los dos bolsillos.'],
    ],
    bitacora: [
      ['Passport, please. A library card works too.', 'Pasaporte, por favor. También vale el carné de la biblioteca.'],
      ['Your luggage is in Menorca. Lovely island.', 'Tu maleta está en Menorca. Preciosa isla.'],
      ['Window seat approved. Mind the scroll bar.', 'Ventanilla concedida. Ojo con la barra de scroll.'],
    ],
    'school-menu': [
      ['The soup is hot. My sources are reliable.', 'La sopa está caliente. Tengo fuentes de fiar.'],
      ['Lentils again? I’ll talk to management.', '¿Otra vez lentejas? Hablaré con dirección.'],
      ['Save room for dessert. That’s an order.', 'Deja sitio para el postre. Es una orden.'],
    ],
    'cami-a-lluc': [
      ['I packed a torch. Then I remembered I glow.', 'Traje una linterna y luego recordé que brillo.'],
      ['One more hill. I mean it this time.', 'Una cuesta más. Esta vez va en serio.'],
      ['My feet hurt. Both crescents.', 'Me duelen los pies. Hasta las medias lunas.'],
    ],
    'bingo-musical': [
      ['This is side A. Nobody skips side A.', 'Esto es la cara A. La cara A no se salta.'],
      ['Got a pencil? I need a quick rewind.', '¿Tienes un boli? Me toca rebobinar.'],
      ['I heard “Bingo!” It was the microwave.', 'He oído «¡Bingo!». Era el microondas.'],
    ],
    excursions: [
      ['This rock is mine until the sun moves.', 'Esta roca es mía hasta que se mueva el sol.'],
      ['My tail? It took a different path.', '¿Mi cola? Se ha ido por otro camino.'],
      ['We’re nearly there. I said that an hour ago.', 'Ya casi estamos. Lo dije hace una hora.'],
    ],
    'vibe-mode': [
      ['Shh. Third floor is still compiling.', 'Chist. En el tercero siguen compilando.'],
      ['You go and play. I’ll mind the agents.', 'Tú juega. Ya vigilo yo a los agentes.'],
      ['Lights out! …Who said “one more commit”?', '¡Luces fuera! …¿Quién ha dicho «un commit más»?'],
    ],
  };

  const hosts = RV_PROJECTS.map((project, i) => {
    const top = document.querySelector(`.pane[data-i="${i}"] .pane-top`);
    const host = (ES && project.es?.host) || project.host;
    const label = ES ? `Hablar con ${host}` : `Talk to ${host}`;
    const tile = top.querySelector('.tile');
    tile.setAttribute('aria-label', label);
    tile.title = label;
    const bubble = document.createElement('p');
    bubble.className = 'quip';
    bubble.setAttribute('role', 'status');
    top.after(bubble);
    return { top, bubble, turn: 0 };
  });

  RVLabs.react = (i) => {
    const { id } = RV_PROJECTS[i];
    const actor = hosts[i];
    const script = lines[id] || [['Hello from Mallorca!', '¡Hola desde Mallorca!']];
    actor.bubble.textContent = script[actor.turn++ % script.length][ES ? 1 : 0];
    if (id === 'laboratorio-mellis') RVLabs.nextTheme();
    if (calm) return;

    // Replay on repeated taps, then resume the usual idle animation.
    clearTimeout(actor.timer);
    delete actor.top.dataset.act;
    void actor.top.offsetWidth;
    actor.top.dataset.act = id;
    actor.timer = setTimeout(() => delete actor.top.dataset.act, 1800);
  };
})();
