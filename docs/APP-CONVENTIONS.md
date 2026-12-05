# App conventions

> The standard now lives in [rvlabs-skeleton](https://github.com/grojasv/rvlabs-skeleton): its `docs/CONVENTIONS.md` is the one to follow,
> `scripts/audit.mjs <app>` checks an app against it, and new apps start from that template. This page is kept as the short version.

Every RV Labs app (padel-score, gym-coach, heladero-loco, laboratorio-mellis, economics-game, bitacora, school-menu) follows the same
README shape and the same browser-facing conventions. A new app should follow them too.

The scripts in `scripts/` make the shared images. They need `npm i playwright-core` and Google Chrome:
- `shots-example.mjs`: phone screenshots of an app running locally (the padel-score version; copy and adapt it).
- `frame.mjs`: one portrait and one landscape screenshot framed in phones. `frame-portrait.mjs`: two or three portrait ones.
- `og.mjs`: the link preview card, 1200x630, the same layout for every app.

## 1. README
Reference: the [padel-score README](https://github.com/grojasv/padel-score) and its `docs/` folder. Same shape, same order, same HTML snippets:
1. Centered mascot: `docs/mascot.svg` (standalone SVG, must render on GitHub through <img>: no external CSS, no scripts; inline any styles it needs).
2. Centered `<h1>` name, a one-line pitch, then the line `▶ Play · ES · CA · EN · installs on your phone` (list only the languages the app has).
3. `docs/phones.png`: real screenshots at 390x844 (deviceScaleFactor 3), English UI where the app has English, light theme, taken from a local copy. Pick the two or three most attractive screens, with the mascot visible in at least one. Look at the PNGs before you use them.
4. `## What it does`: three to five bullets, one line each, bold lead-in. Check every claim against the code: the old READMEs are partly out of date.
5. `## Run it locally`: one code block.
6. `## More`: links to docs pages, SPEC.md, CHANGELOG.md. Everything long or technical from the old README moves to `docs/` (for example `docs/DEVELOPMENT.md`). Lose nothing.
7. Footer: `<p align="center"><sub>Part of <a href="https://rvlabs.app/">RV Labs</a>: small apps with big mascots.</sub></p>`
   No emoji in headings, no badges. Plain words, short sentences.

## 2. Browser-facing conventions (index.html, manifest, icons)
- `<title>`: `Name · Mascot` when the mascot has a name (for example `Padel Score · Bolo`).
- `<meta name="description">`: one sentence in the app's default language. Add it if missing.
- Favicon: `icons/icon.svg` with the mascot's head, linked as `<link rel="icon" href="icons/icon.svg" type="image/svg+xml">`. Keep the PNG fallbacks.
  If the repo has an icon generator script, extend that script; do not hand-edit generated files.
- `theme-color`: a light and a dark value with `media` queries when the app has a dark theme.
- Link preview: `icons/og.png` from `og.mjs` (name, the description in the app's default language, the app's main colour and a readable ink colour), plus
  `og:type`, `og:url`, `og:title`, `og:description`, `og:image` (absolute https://grojasv.github.io/<repo>/icons/og.png), `og:image:width`, `og:image:height`
  and `twitter:card` = `summary_large_image`.
- Footer of the hub: a small, quiet link `RV Labs` to https://rvlabs.app/ next to the version line. It must not compete with the app's own UI.

## 3. Mascot intro on load
Target behaviour, the same in every app:
- Plays once per app open (a `sessionStorage` key `<repo>.intro`), on the hub only.
- The mascot drops or pops in, the app name pops in, then the hub appears. About 2 seconds in total.
- A tap anywhere skips it. It never blocks the app afterwards (the layer is removed or ignores taps).
- It does not play when `prefers-reduced-motion: reduce` is set, or when the app's own calm setting is on.
- `?intro` in the URL forces it (for testing and screenshots).
Test the intro in Chrome with Playwright: it plays, a tap skips it, it does not replay on reload in the same session, the hub works after it, and there are no page errors.
