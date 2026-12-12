// A small, local command vocabulary. Typed text is always rendered as text.
(() => {
  'use strict';
  const lab = window.RVLabs;
  const projects = window.RV_PROJECTS;
  const t = (en, es) => lab.ES ? es : en;
  const help = t(
    'projects · random · run 1 · about · mail\nparty · theme · crt · dex · mallorca · saver\nsecrets · cls · exit',
    'proyectos · azar · run 1 · acerca · correo\nfiesta · tema · crt · dex · mallorca · salvapantallas\nsecretos · cls · salir'
  );
  lab.terminal = () => {
    const body = lab.open('COMMAND.COM');
    body.innerHTML = `<div class="terminal">
      <div role="log" tabindex="0" aria-label="${t('Output', 'Salida')}"></div>
      <form><label for="command">C:\\RVLABS&gt;</label>
        <input id="command" aria-label="${t('Command', 'Comando')}" placeholder="${t('help', 'ayuda')}" maxlength="80"
          autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go">
        <button aria-label="${t('Run', 'Ejecutar')}">↵</button>
      </form><div class="command-keys"></div></div>`;
    const log = body.querySelector('[role=log]'), input = body.querySelector('input');
    const history = [];
    let cursor = 0;
    function print(text) {
      const row = document.createElement('div');
      row.textContent = text;
      log.append(row);
      if (log.childElementCount > 80) log.firstChild.remove();
      log.scrollTop = log.scrollHeight;
    }
    function go(id) {
      lab.close();
      document.getElementById(id).scrollIntoView();
    }
    function run(raw) {
      const cmd = raw.trim().toLowerCase().replace(/\s+/g, ' ');
      if (!cmd) return;
      history.push(raw);
      cursor = history.length;
      input.value = '';
      print('> ' + raw);
      switch (cmd) {
        case 'help': case 'ayuda': case '?': return print(help);
        case 'dir': case 'projects': case 'proyectos': case 'dir /projects': return go('projects');
        case 'about': case 'acerca': case 'type about.txt': return go('about');
        case 'mail': case 'correo': case 'mail info@rvlabs.app': return go('contact');
        case 'random': case 'azar':
          lab.close();
          return lab.visit(Math.floor(Math.random() * projects.length));
        case 'party': case 'fiesta': case 'mascots /party':
          if (lab.calm) return print('★ ♪ ' + projects.map(p => (lab.ES && p.es?.host) || p.host).join(' ♪ ') + ' ♪ ★');
          lab.close();
          return lab.party();
        case 'theme': case 'tema': case 'theme /next':
          lab.nextTheme();
          return print(document.documentElement.dataset.theme.toUpperCase());
        case 'crt':
          lab.toggleCrt();
          return print('CRT ' + (document.documentElement.dataset.crt === 'off' ? 'OFF' : 'ON'));
        case 'dex': case 'mascotdex.dat': return lab.dex();
        case 'mallorca': case 'mallorca.exe': case 'weather': return lab.island();
        case 'saver': case 'salvapantallas': return lab.saver();
        case 'arcade': case 'arcade.exe': return lab.arcade();
        case 'secrets': case 'secretos':
          print(t('Duro left a disk in drive A: ARCADE.EXE', 'Duro dejó un disco en A: ARCADE.EXE'));
          return suggest('arcade.exe');
        case 'format c:': return print(t('Access denied. Bolo is still saving the score.', 'Acceso denegado. Bolo aún está guardando el marcador.'));
        case 'sudo': case 'sudo su': return print(t('Nice try. Only Gus has root vegetables.', 'Buen intento. Solo Gus tiene la clave del menú.'));
        case 'cls': case 'clear': return log.replaceChildren();
        case 'exit': case 'salir': return lab.close();
      }
      if (cmd.startsWith('run ')) {
        const name = cmd.slice(4).replace(/\.app$/, '');
        const i = projects.findIndex((p, index) => name === p.id || name === String(index + 1) || name === p.name.toLowerCase());
        if (i !== -1) { lab.close(); return lab.visit(i); }
        return print(projects.map((p, index) => `${index + 1} ${p.id}`).join(' · '));
      }
      print(t('Bad command. Try HELP or SECRETS.', 'Comando desconocido. Prueba AYUDA o SECRETOS.'));
    }
    function suggest(cmd) {
      const keys = body.querySelector('.command-keys');
      if ([...keys.children].some(b => b.textContent === cmd)) return;
      const button = document.createElement('button');
      button.textContent = cmd;
      button.onclick = () => run(cmd);
      keys.append(button);
    }
    body.querySelector('form').onsubmit = e => { e.preventDefault(); run(input.value); };
    input.onkeydown = e => {
      if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
      e.preventDefault();
      cursor = Math.max(0, Math.min(history.length, cursor + (e.key === 'ArrowUp' ? -1 : 1)));
      input.value = history[cursor] || '';
    };
    t('help random party theme dex mallorca secrets', 'ayuda azar fiesta tema dex mallorca secretos').split(' ').forEach(suggest);
    print(t('RV DOS 1.0 · Type a command or tap below.', 'RV DOS 1.0 · Escribe un comando o pulsa abajo.'));
    print(help);
    input.focus();
  };
})();
