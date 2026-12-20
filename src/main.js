/** Starts the game and connects the rules, the view, input, sound and settings. */
import './styles/main.css';
import { CATS, installCatSymbols } from './cats.js';
import { SIZE, newGame, restoreGame, place, rotate } from './game.js';
import { els } from './dom.js';
import { prefs, setPref } from './prefs.js';
import { play, unlockAudio } from './sound.js';
import { setupInput } from './input.js';
import { applyAllPrefs, setupSettings } from './settings.js';
import { announce, highlight, render, renderPair, renderTime, scatterPetals, toast, trackCellSize } from './view.js';

const TICK_MS = 250;
const MAX_TICK_S = 2;

/** @type {import('./game.js').Game} */
let game;

const draw = (placement) => render(game, { best: prefs.best, showTimer: prefs.showTimer, focusIndex: input.focusIndex, placement });

function restart() {
  game = newGame(prefs.catTypes);
  input.resetFocus();
  draw();
}

function tryPlace(row, col) {
  const placement = place(game, row, col);
  if (!placement) return false;

  const { popped, met } = placement;
  if (popped.length) {
    play(met ? 'meet' : 'clear');
    if (met) toast(`A new cat wandered in: ${CATS[game.newest].name}`);
    announce(`Cleared ${popped.length} cats.`);
  } else if (game.over) {
    play('over');
  } else {
    play('place');
  }
  if (game.over && game.placed > prefs.best) setPref('best', game.placed);
  draw(placement);
  return true;
}

function tryRotate() {
  if (!prefs.rotate || game.over) return;
  rotate(game);
  renderPair(game);
  play('turn');
  if (input.isBoardFocused()) highlight(game, Math.floor(input.focusIndex / SIZE), input.focusIndex % SIZE);
}

const input = setupInput({
  isOver: () => game.over,
  place: tryPlace,
  rotate: tryRotate,
  preview: (row, col) => highlight(game, row, col),
  reject: () => play('nope'),
});

setupSettings({
  gardenCatTypes: () => game.catTypes,
  /* a change applies at once only if no pair has been placed yet */
  catTypesChanged: () => { if (!game.started) restart(); },
  /* redraw so an open game-over summary gains or loses its time */
  timerChanged: () => draw(),
});

els.rotateButton.addEventListener('click', () => { unlockAudio(); tryRotate(); });
els.restartButton.addEventListener('click', () => { unlockAudio(); restart(); });
els.playAgain.addEventListener('click', () => { unlockAudio(); restart(); });

/* the clock runs only while the page is visible and a game is underway */
let lastTick = performance.now();
setInterval(() => {
  const now = performance.now();
  const elapsed = (now - lastTick) / 1000;
  lastTick = now;
  if (game?.started && !game.over && !document.hidden) {
    game.seconds += Math.min(elapsed, MAX_TICK_S);
    renderTime(game);
  }
}, TICK_MS);

function start(saved) {
  game = restoreGame(saved) ?? newGame(prefs.catTypes);
  applyAllPrefs();
  draw();
}

installCatSymbols(els.sprite);
trackCellSize();
scatterPetals();

/* inside the Claude artifact viewer, keep the game across page reloads */
const hot = window.claude?.hot;
hot?.snapshot?.(() => game);
if (hot?.ready) hot.ready(start);
else start(hot?.data);
