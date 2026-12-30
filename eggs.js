(function () {
  'use strict';
  const { ES, calm } = RVLabs;
  const parade = document.getElementById('parade');
  const title = document.title;
  let resetTitle;
  document.addEventListener('visibilitychange', () => {
    clearTimeout(resetTitle);
    if (document.hidden) {
      document.title = ES ? 'Bolo te echa de menos…' : 'Bolo misses you…';
    } else {
      document.title = ES ? '¡Has vuelto, humano!' : 'Welcome back, human!';
      resetTitle = setTimeout(() => { document.title = title; }, 2500);
      dress();
    }
  });

  // Holidays follow Mallorca's calendar. Bedtime follows the visitor's clock.
  const calendar = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', month: '2-digit', day: '2-digit' });
  function dress() {
    const now = new Date();
    const [day, month] = calendar.format(now).split('/').map(Number);
    let outfit = '';
    if (month === 1 && (day === 16 || day === 17)) outfit = 'dimonis';
    else if (month === 12 && day >= 20) outfit = 'christmas';
    else if (now.getHours() >= 22 || now.getHours() < 6) outfit = 'bedtime';
    else if (month >= 6 && month <= 8) outfit = 'summer';
    parade.dataset.outfit = outfit;
  }
  dress();
  setInterval(dress, 60000);

  if (calm) return;
  let resetWave;
  document.addEventListener('rvtheme', () => {
    clearTimeout(resetWave);
    parade.classList.remove('wave');
    void parade.offsetWidth;
    parade.classList.add('wave');
    resetWave = setTimeout(() => parade.classList.remove('wave'), 1500);
  });
})();

// Keep spoilers one click away, including on touch screens without a keyboard.
(() => {
  const { ES } = RVLabs;
  const button = document.getElementById('secretsBtn');
  button.innerHTML = ES ? '<b>★</b> Secretos' : '<b>★</b> Secrets';
  button.onclick = () => {
    const body = RVLabs.open(ES ? 'SECRETOS.TXT' : 'SECRETS.TXT');
    body.className = 'secrets';
    body.innerHTML = ES ? `
      <details><summary>Mascotas, trucos y tema oculto</summary>
      <p>Toca <b>RV LABS</b> cuatro veces seguidas. Bolo vendrá a reparar el logo.</p>
      <p>Toca <b>una mascota</b> y luego su retrato. Tiene tres frases y un truco propio. Bolo saca, El Titán hace temblar la ventana, el helado se derrite y las mellis cambian el tema. Duro gira, Sello estampa, Gus suelta vapor, Llum baila, Cinta se rebobina, Sargui pierde los colores y los recupera y Nox apaga la luz. Activa el sonido para oír cada sintonía.</p>
      <p>Elige <b>cada proyecto</b> para completar el MascotDex y desbloquear el tema Ocaso. Abre las fichas para ver los poderes inútiles.</p>
      <p>Toca <b>el reloj</b> para ver la hora de Mallorca, <b>el sello</b> para cambiarlo y <b>Tema</b> para que te saluden las mascotas.</p>
      </details><details><summary>Terminal, recreativos y código Konami</summary>
      <p>Abre Ayuda y escribe <b>secretos</b> para descubrir <b>arcade.exe</b>. Juega a Bolo Pong, A por helados, Doble o nada o Parejas.</p>
      <p><b>format c:</b> o <b>sudo</b> para ver quién manda. <b>fiesta</b> para que lluevan mascotas. Fuera de la terminal también vale <b>↑↑↓↓←→←→ B A</b>.</p>
      <p><b>weather</b> abre el mapa y el paisaje de Mallorca. Prueba <b>salvapantallas</b> o activa la espera de dos minutos en Mallorca.exe.</p>
      </details><details><summary>Disfraces, pestañas y arranque</summary>
      <p>Cambia de pestaña y mira el título al volver. De 22 a 6 hay gorros de dormir. Busca sombreros en verano, cuernos el 16 y 17 de enero y gorros de Navidad del 20 al 31 de diciembre.</p>
      <p><a href="?intro&amp;lang=es">Repetir el arranque</a> · Prueba <b>?lang=en</b> para ver la web en inglés.</p></details>` : `
      <details><summary>Mascots, tricks and the hidden theme</summary>
      <p>Tap <b>RV LABS</b> four times quickly. Bolo will come repair the logo.</p>
      <p>Tap <b>a mascot</b>, then its portrait. Each has three lines and a signature trick. Bolo serves, El Titán shakes the window, ice cream melts and the twins change the theme. Duro flips, Sello stamps, Gus steams, Llum moonwalks, Cinta rewinds, Sargui loses his colours and gets them back and Nox turns off the light. Turn on sound to hear each jingle.</p>
      <p>Select <b>every project</b> to complete the MascotDex and unlock Sunset. Open the cards to discover useless superpowers.</p>
      <p>Tap <b>the clock</b> for Mallorca time, <b>the stamp</b> to swap it and <b>Theme</b> to make the mascots wave.</p>
      </details><details><summary>Terminal, arcade and Konami code</summary>
      <p>Open Help and type <b>secrets</b> to reveal <b>arcade.exe</b>. Play Bolo Pong, Scoop Catch, Double or Nothing or Mascot Memory.</p>
      <p><b>format c:</b> or <b>sudo</b> to see who’s in charge. <b>party</b> for mascot rain. Outside the terminal, <b>↑↑↓↓←→←→ B A</b> works too.</p>
      <p><b>weather</b> opens the Mallorca map and landscape. Try <b>saver</b> or enable the two-minute idle timer in Mallorca.exe.</p>
      </details><details><summary>Costumes, tabs and boot screen</summary>
      <p>Switch tabs and watch the title when you return. Look for nightcaps from 10 pm to 6 am, summer hats, Sant Antoni horns on January 16–17 and Santa hats on December 20–31.</p>
      <p><a href="?intro&amp;lang=en">Replay the boot screen</a> · Try <b>?lang=es</b> for Spanish.</p></details>`;
    if (RVLabs.calm) body.querySelector('a').replaceWith(ES ? 'Arranque omitido con movimiento reducido' : 'Boot skipped with reduced motion');
    const actions = document.createElement('div');
    actions.className = 'actions';
    for (const [label, launch] of [['Terminal', RVLabs.terminal], ['Arcade', RVLabs.arcade], ['MascotDex', RVLabs.dex]]) {
      const shortcut = document.createElement('button');
      shortcut.className = 'btn';
      shortcut.textContent = label;
      shortcut.onclick = launch;
      actions.append(shortcut);
    }
    body.append(actions);
  };
})();
