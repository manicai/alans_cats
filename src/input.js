/**
 * Turns pointer and keyboard input into game intents. Knows nothing of the
 * rules: it asks the handlers given to setupInput() what to do.
 */
import { SIZE } from './game.js';
import { els } from './dom.js';
import { unlockAudio } from './sound.js';

const DRAG_THRESHOLD_PX = 8;
const TAP_MAX_MS = 500;
const BOARD_PADDING = 10;
const GAP = 4;

const ARROW_STEPS = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] };

/** The board square under a viewport point, as [row, col], or null if off the board. */
function cellAt(x, y) {
  const box = els.board.getBoundingClientRect();
  const pitch = (box.width - 2 * BOARD_PADDING + GAP) / SIZE;
  const col = Math.floor((x - box.left - BOARD_PADDING) / pitch);
  const row = Math.floor((y - box.top - BOARD_PADDING) / pitch);
  return row < 0 || col < 0 || row >= SIZE || col >= SIZE ? null : [row, col];
}

const toCell = (i) => [Math.floor(i / SIZE), i % SIZE];
const cellIndex = (el) => Number(el.closest('.cell')?.dataset.index ?? NaN);

/**
 * @param {object} handlers
 * @param {() => boolean} handlers.isOver           whether the game has ended
 * @param {(row: number, col: number) => boolean} handlers.place  try to place the pair; false if it does not fit
 * @param {() => void} handlers.rotate              turn the pair
 * @param {(row?: number, col?: number) => void} handlers.preview  show where the pair would go; no position clears it
 * @param {() => void} handlers.reject              signal that a drop was not allowed
 * @returns {{ readonly focusIndex: number, resetFocus(): void, isBoardFocused(): boolean }}
 */
export function setupInput({ isOver, place, rotate, preview, reject }) {
  let focusIndex = 0;
  let drag = null;

  /* ---- dragging the pair (or tapping it to rotate) ---- */

  els.pair.addEventListener('pointerdown', (e) => {
    if (isOver()) return;
    unlockAudio();
    e.preventDefault();
    const first = els.pair.children[0].getBoundingClientRect();
    drag = {
      startX: e.clientX,
      startY: e.clientY,
      /* from the pointer to the centre of the first cat, which is what gets dropped */
      offsetX: e.clientX - (first.left + first.width / 2),
      offsetY: e.clientY - (first.top + first.height / 2),
      /* on touch, lift the pair above the finger so it stays visible */
      lift: e.pointerType === 'mouse' ? 0 : first.height * 0.9 + 10,
      target: null,
      moved: false,
      startTime: performance.now(),
    };
    try { els.pair.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ }
    els.pair.classList.remove('returning');
  });

  els.pair.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (!drag.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD_PX) return;
    if (!drag.moved) {
      drag.moved = true;
      els.pair.classList.add('dragging');
    }
    els.pair.style.transform = `translate(${dx}px, ${dy - drag.lift}px)`;
    drag.target = cellAt(e.clientX - drag.offsetX, e.clientY - drag.offsetY - drag.lift);
    drag.target ? preview(...drag.target) : preview();
  });

  function endDrag(e) {
    if (!drag) return;
    const { target, moved, startTime } = drag;
    drag = null;
    els.pair.classList.remove('dragging');
    preview();

    if (!moved) {
      if (e.type === 'pointerup' && performance.now() - startTime < TAP_MAX_MS) rotate();
      return;
    }
    els.pair.style.transform = '';
    if (target) {
      const previousFocus = focusIndex;
      focusIndex = target[0] * SIZE + target[1];
      if (place(...target)) return;
      focusIndex = previousFocus;
      reject();
    }
    els.pair.classList.add('returning');
  }
  els.pair.addEventListener('pointerup', endDrag);
  els.pair.addEventListener('pointercancel', endDrag);

  /* ---- tapping, hovering and keyboard on the board ---- */

  els.board.addEventListener('click', (e) => {
    const i = cellIndex(e.target);
    if (Number.isNaN(i)) return;
    unlockAudio();
    focusIndex = i;
    if (place(...toCell(i))) els.board.children[focusIndex]?.focus();
    else if (!isOver()) reject();
  });

  els.board.addEventListener('pointerover', (e) => {
    if (drag || e.pointerType !== 'mouse') return;
    const i = cellIndex(e.target);
    if (!Number.isNaN(i)) preview(...toCell(i));
  });
  els.board.addEventListener('pointerleave', () => { if (!drag) preview(); });

  /* roving tabindex: only the focused square is in the tab order */
  els.board.addEventListener('focusin', (e) => {
    const i = cellIndex(e.target);
    if (Number.isNaN(i)) return;
    for (const cell of els.board.children) cell.tabIndex = -1;
    els.board.children[i].tabIndex = 0;
    focusIndex = i;
    preview(...toCell(i));
  });
  els.board.addEventListener('focusout', () => preview());

  els.board.addEventListener('keydown', (e) => {
    const step = ARROW_STEPS[e.key];
    if (!step) return;
    e.preventDefault();
    const [row, col] = toCell(focusIndex);
    const r = row + step[0];
    const c = col + step[1];
    if (r >= 0 && c >= 0 && r < SIZE && c < SIZE) els.board.children[r * SIZE + c].focus();
  });

  addEventListener('keydown', (e) => {
    if ((e.key === 'r' || e.key === 'R') && !e.metaKey && !e.ctrlKey && !e.altKey) rotate();
  });

  return {
    get focusIndex() { return focusIndex; },
    resetFocus() { focusIndex = 0; },
    isBoardFocused: () => document.activeElement?.classList.contains('cell') ?? false,
  };
}
