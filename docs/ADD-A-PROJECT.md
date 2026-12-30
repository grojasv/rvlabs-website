# Add a project to the shelf

A project is one entry in `projects.js` and three images. Nothing else changes: the file list, the parade, the
`N file(s)` count, the boot screen's mascot count and the `1-N Select` hint in the status bar all follow `projects.js`.
Add an app only once it is live at its own address, `https://<subdomain>.rvlabs.app/` (for example `https://padel.rvlabs.app/`).
The app claims that address itself, from rvlabs-skeleton's folder: `node scripts/subdomain.mjs ../<id>` writes `subdomain` and
`url` into its `app.json`, its `CNAME` and its head tags, turns on the custom domain and HTTPS in its Pages settings, and checks the
new address live. There is no DNS step: `*.rvlabs.app` already points at GitHub Pages. See § 2 of rvlabs-skeleton's
`docs/CONVENTIONS.md`.

The project's **What's new** needs nothing either: the page reads the app's own `<url>data/news.json` (for example `https://padel.rvlabs.app/data/news.json`)
(the family standard: `id`, `version`, `date`, `emoji`, `text: { es, ca, en }`) and shows its two newest lines, in Spanish or
English. An app without that file simply shows no news.

Setup: `export PATH=/opt/homebrew/bin:$PATH` and `npm i playwright-core` (Google Chrome must be installed).

1. **The entry.** In `~/Lab/rvlabs-skeleton`, print the shelf from the live apps, in shelf order, the new one last:

   ```bash
   node scripts/shelf.mjs https://padel.rvlabs.app/ … https://<subdomain>.rvlabs.app/
   ```

   Copy the new app's entry to the end of `projects.js` (id, name, url, host, blurb, color, langs, wide; `langs` always in the order `CA ES EN`, like the switch in the apps). `url` is the app's
   own address: the **► Play** button links there, What's new and `scripts/shots.mjs` read from there, and the site's test
   fails when an entry has none or it is not an `https://<subdomain>.rvlabs.app/` address. Then add
   `shots: ['what screenshot 1 shows', 'what screenshot 2 shows']`: the alt text of the two screenshots. Keep the blurb to
   one or two short sentences (180 characters at most): who the mascot is, what the app does, and the one thing a visitor
   would want to know. Not a feature list.

   Add `es: { blurb, shots }` too (and `host` when the name changes, like `Las mellis`): Spanish browsers get the page in Spanish,
   everyone else in English, with no selector (`?lang=es` and `?lang=en` force one, for checking). Same length limit, same informal tone.
2. **The mascot.** Copy the app's `docs/mascot.svg` to `assets/mascots/<id>.svg`. It is the drawing on the project's tile and
   in the parade; it must be the same drawing the live app shows.

3. **The screenshots.** Add a recipe for the app to `RECIPES` in `scripts/shots.mjs` (the two most telling screens, the mascot
   in at least one; `?season=none` keeps costumes off), then run

   ```bash
   node scripts/shots.mjs <id>
   ```

   It writes `assets/shots/<id>-1.jpg` and `<id>-2.jpg`, 508 px wide (a landscape shot is 1099 × 508: mark it in
   `wide: [false, true]`). Open both JPEGs and look at them.

4. **Check.** `node scripts/test-site.mjs . /tmp/rvlabs-shots` must pass; it opens every project, checks its images and alt
   text, and tries the shelf with 8 and 10 projects. Open the site locally (`python3 -m http.server 8770`) and look at the new
   project at 390 × 844 and 1280 × 800.

5. **The fun.** Every host has a personality, all optional and keyed by the project's id: three lines in `mascots.js`, a trick in
   `mascots.css`, a tune in `sound.js`, a MascotDex card in `dex.js`, and the trick's name in the secrets guide (`eggs.js`, both
   languages). Without them a new host still works, with a plain hop and a stock greeting.

6. **The README.** Add a row to the table in `README.md`.

The site banner (`assets/og.png`) does not change: by the owner's rule it shows Bolo, Duro and Gus only, however many apps
there are. If a mascot on it is redrawn, run `node scripts/og-site.mjs` and bump `?v=` on the `og:image` in `index.html`.

## A project that is not a web app

Vibe Mode runs on a TV, so it has no `rvlabs.app` address. Its entry has `tv: true`: `url` is where to install it, the button says
**► Install**, there is no What's new and both screenshots are 16:9 (1099 × 618, with `wide: [true, true]`). `repo` is the GitHub repo
when its name is not the id. `scripts/shots.mjs` has no recipe for it: the pictures come from the project's own `docs/fake.py`.
