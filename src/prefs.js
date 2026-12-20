/**
 * Player preferences and best score, kept in localStorage. Storage can be
 * unavailable (private browsing, sandboxed frames); the game then just
 * forgets between visits.
 */
import { CATS } from './cats.js';

export const CAT_TYPES_MIN = 5;
export const CAT_TYPES_MAX = CATS.length;
const CAT_TYPES_DEFAULT = 10;

const PREFIX = 'catgarden.';
/* storage key for each preference: these names are already in players' browsers */
const KEYS = { best: 'best', muted: 'muted', rotate: 'rotate', showNext: 'next', showTimer: 'timer', catTypes: 'max' };

function read(key) {
  try { return localStorage.getItem(PREFIX + key); } catch { return null; }
}

function write(key, value) {
  try { localStorage.setItem(PREFIX + key, value); } catch { /* not saved */ }
}

const clampCatTypes = (n) => Math.min(CAT_TYPES_MAX, Math.max(CAT_TYPES_MIN, n || CAT_TYPES_DEFAULT));

export const prefs = {
  best: Number(read(KEYS.best)) || 0,
  muted: read(KEYS.muted) === '1',
  rotate: read(KEYS.rotate) === '1',
  showNext: read(KEYS.showNext) === '1',
  showTimer: read(KEYS.showTimer) === '1',
  catTypes: clampCatTypes(Number(read(KEYS.catTypes))),
};

/** @param {keyof typeof prefs} name */
export function setPref(name, value) {
  prefs[name] = name === 'catTypes' ? clampCatTypes(value) : value;
  write(KEYS[name], typeof value === 'boolean' ? (value ? '1' : '0') : String(prefs[name]));
}
