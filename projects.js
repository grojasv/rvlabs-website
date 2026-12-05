// The projects on the shelf, in shelf order. Adding one is one entry here plus its images:
// its mascot in assets/mascots/<id>.svg and two screenshots in assets/shots/<id>-1.jpg and <id>-2.jpg (scripts/shots.mjs).
// Fields: id (the repo name, also the live URL), name, host (the mascot), blurb (one or two short sentences),
// color (the mascot tile), langs, shots (what each screenshot shows, for its alt text), wide (which shots are landscape).
// The id, name, host, color and langs come from the app's app.json: rvlabs-skeleton's scripts/shelf.mjs prints them. See docs/ADD-A-PROJECT.md.
window.RV_PROJECTS = [
  {
    id: 'padel-score',
    name: 'Padel Score',
    host: 'Bolo',
    blurb: 'Bolo keeps the score of your padel match and calls every point out loud. Score by voice or by tap; ping pong too.',
    color: '#1f5fbf',
    langs: 'ES CA EN',
    shots: ['the hub with Bolo', 'the scoreboard at Golden Point, with Bolo’s hair spiked up'],
    wide: [false, true], // the scoreboard is landscape
  },
  {
    id: 'gym-coach',
    name: 'Gym Coach',
    host: 'El Titán',
    blurb: 'El Titán, a cartoon luchador, coaches your workout out loud, with a timer and posture cues, and tells you when you are ready to level up.',
    color: '#ffc72c',
    langs: 'ES CA EN',
    shots: ['the routines, with El Titán', 'a timed exercise, with El Titán’s cue'],
  },
  {
    id: 'heladero-loco',
    name: 'Heladero Loco',
    host: 'El Heladero Loco',
    blurb: 'A goggle-wearing soft-serve swirl helps you build protein ice cream tubs for the Ninja CREAMi, counts the macros and learns with you which mix works.',
    color: '#8fe0c4',
    langs: 'ES CA EN',
    shots: ['the freezer with three tubs', 'a tub being filled, with its macros'],
  },
  {
    id: 'laboratorio-mellis',
    name: 'Laboratorio Mellis',
    host: 'The twins',
    blurb: 'Learning games for 7-year-olds, hosted by two twin scientists who read every screen aloud. Thirteen games, thirteen lessons and a trophy room to fill.',
    color: '#ffb3d9',
    langs: 'CA ES EN',
    shots: ['the lab with the twins', 'a subtraction in the Potion Lab'],
  },
  {
    id: 'economics-game',
    name: 'Economics Game',
    host: 'Duro',
    blurb: 'Duro, a coin with opinions, hosts an economics quiz show for adults. He reads every question aloud, and the prize doubles until you cash out.',
    color: '#f5ecd9',
    langs: 'ES CA EN',
    shots: ['the hub with Duro', 'a question, with the market’s vote'],
  },
  {
    id: 'bitacora',
    name: 'Bitácora',
    host: 'Sello',
    blurb: 'Sello, a rubber stamp, keeps your flights, trains and stays on your phone, offline, and stamps every stop. Share a journal with a link, no account needed.',
    color: '#7a2e1d',
    langs: 'ES CA EN',
    shots: ['the first page with Sello and what is next', 'the example trip to Morocco, day by day'],
  },
  {
    id: 'school-menu',
    name: 'School Menu',
    host: 'Gus',
    blurb: "Gus, a little chef pot, serves today's school lunch and a dinner idea to go with it, reads it out loud and sends it to the family chat.",
    color: '#178a78',
    langs: 'CA ES EN',
    shots: ['today’s lunch, with Gus', 'the day’s menu as a share card'],
  },
];
