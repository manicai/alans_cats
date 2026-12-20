# Cat garden

A friend was obsessed with https://adventofpuzzles.io/2026/day/10. So I used Claude Code to build him a infinite version.

## Building

Needs Node 20 or later.

```sh
npm install
npm run dev      # local server with live reload
npm run build    # writes the whole game as one minified file: dist/index.html
npm run preview  # serves the built dist/ folder
```

`dist/index.html` is self-contained (scripts, styles and pictures inlined), so it can be opened directly or uploaded anywhere as a single page.

Every push to `main` is built and published to https://manicai.github.io/alans_cats/ by `.github/workflows/deploy.yml`. Pull requests are built but not published.

## Layout

```
index.html            page markup
src/
  main.js             start-up: connects everything below
  game.js             the rules: board, pairs, matching, meeting new cats (no DOM)
  view.js             draws the game into the page
  input.js            dragging, tapping and keyboard
  settings.js         settings dialog and mute button
  prefs.js            preferences and best score in localStorage
  sound.js            synthesized chimes
  cats.js             the cats, in the order they are met
  dom.js              element lookups
  assets/cats/*.svg   one picture per cat
  styles/*.css        stylesheets, pulled together by main.css
tools/svg-symbol.js   build plugin: `import x from './cat.svg?symbol'` gives a minified <symbol>
```

To add a cat, draw `src/assets/cats/<name>.svg` (100 × 100 viewBox) and add it to the list in `src/cats.js`.
