/** Draws the game into the page. Reads game state; never changes it. */
import { CATS, catSvg } from './cats.js';
import { SIZE, cellsFor, fits, indexOf } from './game.js';
import { els } from './dom.js';

const POP_MS = 400;
const TOAST_MS = 2200;

export const formatTime = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

const catLabel = (cat) => (cat >= 0 ? `${CATS[cat].name} cat` : 'empty');

/**
 * Redraws the whole game.
 * @param {import('./game.js').Game} game
 * @param {object} view
 * @param {number} view.best        best score to show
 * @param {boolean} view.showTimer  whether the time is shown
 * @param {number} view.focusIndex  the board square that takes keyboard focus
 * @param {import('./game.js').Placement} [view.placement]  the move just made, to animate
 */
export function render(game, { best, showTimer, focusIndex, placement }) {
  renderBoard(game, focusIndex, placement);
  renderPair(game);
  renderStats(game, best);
  renderCatsMet(game);
  renderGameOver(game, best, showTimer);
}

function renderBoard(game, focusIndex, { landed = [], popped = [] } = {}) {
  const popping = new Map(popped);
  els.board.innerHTML = game.grid.map((cat, i) => {
    const row = Math.floor(i / SIZE);
    const col = i % SIZE;
    const isPopping = popping.has(i);
    const shown = isPopping ? popping.get(i) : cat;
    const classes = ['cell', isPopping && 'popping', landed.includes(i) && !isPopping && 'landing'].filter(Boolean).join(' ');
    const label = `Row ${row + 1}, column ${col + 1}, ${catLabel(shown)}`;
    return `<button class="${classes}" data-index="${i}" role="gridcell" tabindex="-1" aria-label="${label}">${shown >= 0 ? catSvg(shown) : ''}</button>`;
  }).join('');
  (els.board.children[focusIndex] ?? els.board.children[0]).tabIndex = 0;

  /* once the pop animation has played, show cleared squares as empty */
  if (popped.length) {
    setTimeout(() => {
      for (const [i] of popped) {
        const cell = els.board.children[i];
        if (!cell?.classList.contains('popping') || game.grid[i] >= 0) continue;
        cell.classList.remove('popping');
        cell.innerHTML = '';
        cell.setAttribute('aria-label', cell.getAttribute('aria-label').replace(/, [^,]+$/, `, ${catLabel(-1)}`));
      }
    }, POP_MS);
  }
}

export function renderPair(game) {
  const { pair, next, vertical, over } = game;
  els.pair.classList.toggle('vertical', vertical);
  els.pair.classList.toggle('gone', over);
  [...els.pair.children].forEach((piece, n) => { piece.innerHTML = catSvg(pair[n]); });
  els.pair.setAttribute('aria-label', `Next pair: ${CATS[pair[0]].name} and ${CATS[pair[1]].name}, ${vertical ? 'stacked' : 'side by side'}. Drag onto the board, or choose an empty square.`);

  els.nextPair.classList.toggle('gone', over);
  els.nextPair.querySelectorAll('i').forEach((slot, n) => { slot.innerHTML = catSvg(next[n]); });
  els.nextPair.setAttribute('aria-label', `After this: ${CATS[next[0]].name} and ${CATS[next[1]].name}`);
}

function renderStats(game, best) {
  els.statPlaced.textContent = game.placed;
  els.statCleared.textContent = game.cleared;
  els.statTime.textContent = formatTime(game.seconds);
  els.statBest.textContent = Math.max(best, game.placed);
}

export function renderTime(game) {
  els.statTime.textContent = formatTime(game.seconds);
}

function renderCatsMet({ newest, catTypes }) {
  const faces = CATS.slice(0, catTypes).map((cat, i) => {
    const locked = i > newest;
    const classes = [locked && 'locked', i === newest && newest > 0 && 'newest'].filter(Boolean).join(' ');
    return `<i class="${classes}" title="${locked ? 'Not yet met' : cat.name}">${catSvg(i)}</i>`;
  });
  els.catsMet.innerHTML = `<span>Cats met ${newest + 1} of ${catTypes}</span>${faces.join('')}`;
}

function renderGameOver(game, best, showTimer) {
  els.gameOver.hidden = !game.over;
  if (!game.over) return;
  const newBest = game.placed >= best && game.placed > 0;
  els.overPlaced.textContent = game.placed;
  els.overSummary.textContent = `pairs${showTimer ? ` in ${formatTime(game.seconds)}` : ''}, clearing ${game.cleared} cats${newBest ? '. A new best!' : `. Best: ${best}`}`;
  announce(`The garden is full. You placed ${game.placed} pairs.`);
  setTimeout(() => els.playAgain.focus(), 50);
}

/** Outlines where the pair would land with its first cat at (row, col); call with no position to clear. */
export function highlight(game, row, col) {
  els.board.querySelectorAll('.fits, .blocked').forEach((cell) => cell.classList.remove('fits', 'blocked'));
  if (row == null || game.over) return;
  const state = fits(game, row, col) ? 'fits' : 'blocked';
  for (const [r, c] of cellsFor(game, row, col)) {
    if (r < SIZE && c < SIZE) els.board.children[indexOf(r, c)]?.classList.add(state);
  }
}

export function toast(message) {
  els.toast.textContent = message;
  els.toast.classList.add('on');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => els.toast.classList.remove('on'), TOAST_MS);
}

/** Tells screen reader users what just happened. */
export function announce(message) {
  els.announcer.textContent = message;
}

/** Keeps the tray's pieces the same size as the board's cells. */
export function trackCellSize() {
  const BOARD_PADDING = 10;
  const GAP = 4;
  new ResizeObserver(() => {
    const size = (els.board.clientWidth - 2 * BOARD_PADDING - GAP * (SIZE - 1)) / SIZE;
    document.documentElement.style.setProperty('--cs', `${size}px`);
  }).observe(els.board);
}

/** Lets a few petals drift down the screen, unless the player prefers less motion. */
export function scatterPetals(count = 7) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (let i = 0; i < count; i++) {
    const petal = document.createElement('i');
    petal.className = 'petal';
    petal.style.left = `${10 + Math.random() * 95}vw`;
    petal.style.animationDuration = `${14 + Math.random() * 12}s`;
    petal.style.animationDelay = `${-Math.random() * 20}s`;
    document.body.appendChild(petal);
  }
}
