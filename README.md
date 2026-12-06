<h1 align="center">RV Labs</h1>

<p align="center">Small apps with big mascots, made in Mallorca.</p>

<p align="center"><a href="https://rvlabs.app/"><b>▶ Open the site</b></a></p>

<p align="center"><img src="assets/og.png" width="760" alt="The RV Labs site: a DOS-style screen with three mascots"></p>

## What it is

- **A shelf of my personal projects**, each one hosted by its own mascot.
- **DOS style**: a boot screen, a file list, five themes and a CRT switch.
- **What's new, live**: each project shows its app's two newest lines for players, read from the app's own `data/news.json`. Nothing to update here when an app ships.
- **Keyboard friendly**: the number keys select a project, `Enter` plays it, `T` changes the theme, `C` switches the CRT layer.

## The projects

| | Project | What it is |
|---|---|---|
| <img src="assets/mascots/padel-score.svg" width="48" alt=""> | [padel-score](https://github.com/grojasv/padel-score) | Bolo keeps the score of your padel match and calls every point out loud. |
| <img src="assets/mascots/gym-coach.svg" width="48" alt=""> | [gym-coach](https://github.com/grojasv/gym-coach) | El Titán, a cartoon luchador, coaches your workout out loud. |
| <img src="assets/mascots/heladero-loco.svg" width="48" alt=""> | [heladero-loco](https://github.com/grojasv/heladero-loco) | A goggle-wearing soft-serve swirl helps you build protein ice cream tubs. |
| <img src="assets/mascots/laboratorio-mellis.svg" width="48" alt=""> | [laboratorio-mellis](https://github.com/grojasv/laboratorio-mellis) | Learning games for 7-year-olds, hosted by two twin scientists. |
| <img src="assets/mascots/economics-game.svg" width="48" alt=""> | [economics-game](https://github.com/grojasv/economics-game) | An economics quiz show for adults, hosted by Duro, a coin with opinions. |
| <img src="assets/mascots/bitacora.svg" width="48" alt=""> | [bitacora](https://github.com/grojasv/bitacora) | Sello, a rubber stamp, keeps your flights, trains and stays on your phone, offline, and stamps every stop. |
| <img src="assets/mascots/school-menu.svg" width="48" alt=""> | [school-menu](https://github.com/grojasv/school-menu) | Gus, a little chef pot, serves today's school lunch and a dinner idea to go with it. |
| <img src="assets/mascots/cami-a-lluc.svg" width="48" alt=""> | [cami-a-lluc](https://github.com/grojasv/cami-a-lluc) | Llum, a walking moon in little boots, trains you for the Palma to Lluc night walk, town by town. |

## Run it locally

```bash
python3 -m http.server 8770
```

Then open http://localhost:8770/.

## More

- Plain HTML, CSS and JavaScript with no build step. GitHub Pages serves the `main` branch as it is.
- [Add a project](docs/ADD-A-PROJECT.md): one entry in `projects.js`, its mascot in `assets/mascots/` and two screenshots in `assets/shots/`. The list, the count and the keys follow by themselves.
- `scripts/test-site.mjs` checks the page in Chrome: `npm i playwright-core`, then `node scripts/test-site.mjs . /tmp/shots`.
- `scripts/shots.mjs` retakes the shelf's screenshots from the live apps.
- `scripts/og-site.mjs` redraws the site banner (`assets/og.png`) from the mascots in `assets/mascots/`.
- [App conventions](docs/APP-CONVENTIONS.md): the README shape, intro, favicon and link preview that every app follows. The full standard and the template for new apps are in [rvlabs-skeleton](https://github.com/grojasv/rvlabs-skeleton).
