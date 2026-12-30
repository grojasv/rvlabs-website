// Short, original square-wave signatures. No audio context until a user gesture.
(() => {
  'use strict';
  const { ES, store } = RVLabs;
  const button = document.getElementById('soundBtn');
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) {
    button.hidden = true;
    RVLabs.beep = RVLabs.jingle = () => {};
    return;
  }
  let enabled = store.get('rvlabs.sound') === 'on';
  let context;
  const voices = new Set();

  function label() {
    button.textContent = ES ? '♪ Sonido ' + (enabled ? 'Sí' : 'No') : '♪ Sound ' + (enabled ? 'On' : 'Off');
    button.setAttribute('aria-pressed', enabled);
  }
  function quiet() {
    for (const voice of voices) voice.stop();
    voices.clear();
  }
  function tone(hz, seconds, delay = 0) {
    if (!enabled || document.hidden) return;
    if (!context) {
      try { context = new Audio(); }
      catch { button.hidden = true; return; }
    }
    if (context.state === 'suspended') context.resume().catch(() => {});
    const start = context.currentTime + delay;
    const voice = context.createOscillator(), envelope = context.createGain();
    voice.type = 'square';
    voice.frequency.value = hz;
    envelope.gain.setValueAtTime(0, start);
    envelope.gain.linearRampToValueAtTime(.035, start + .005);
    envelope.gain.exponentialRampToValueAtTime(.0001, start + seconds);
    voice.connect(envelope).connect(context.destination);
    voices.add(voice);
    voice.onended = () => voices.delete(voice);
    voice.start(start);
    voice.stop(start + seconds);
  }
  // Offsets from A4 in semitones, one beat per slot.
  const tunes = {
    'padel-score': [3, 10, 3, 15],
    'gym-coach': [-12, -12, -5, 0],
    'heladero-loco': [7, 11, 14, 11, 19],
    'laboratorio-mellis': [0, 4, 8, 12, 16],
    'economics-game': [11, 16, 23],
    bitacora: [3, -9, 3],
    'school-menu': [-2, 2, 5, 2, 10],
    'cami-a-lluc': [-5, 2, 7, 11],
    'bingo-musical': [-4, 1, 5, 8, 17], // the opening of its own jingle
    excursions: [5, 12, 14, 12, 17], // Sargui's own jingle
    'vibe-mode': [12, 7, 4, 7, 0], // a short lullaby
  };
  RVLabs.beep = (hz, seconds = .09) => tone(hz, seconds);
  RVLabs.jingle = i => {
    if (!enabled) return;
    quiet();
    const notes = tunes[window.RV_PROJECTS[i]?.id] || [0, 7, 12];
    notes.forEach((note, j) => tone(440 * 2 ** (note / 12), j === notes.length - 1 ? .24 : .12, j * .085));
  };
  button.addEventListener('click', () => {
    enabled = !enabled;
    store.set('rvlabs.sound', enabled ? 'on' : 'off');
    label();
    if (enabled) { tone(440, .12); tone(660, .18, .085); }
    else quiet();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) quiet(); });
  label();
})();
