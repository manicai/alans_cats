/** The settings dialog and mute button: each control updates the page and is remembered in prefs. */
import { els } from './dom.js';
import { CAT_TYPES_MAX, CAT_TYPES_MIN, prefs, setPref } from './prefs.js';
import { setMuted, unlockAudio } from './sound.js';

const HINTS = {
  rotate: 'Drag the pair onto the mat, or tap where its first cat should go. Tap the pair or press R to rotate it.',
  fixed: 'Drag the pair onto the mat, or tap where its first cat should go. Line up 3 of a kind to clear them.',
};

export function applyMuted(muted) {
  setPref('muted', muted);
  setMuted(muted);
  els.muteWave.style.display = muted ? 'none' : '';
  els.muteButton.setAttribute('aria-label', muted ? 'Unmute sounds' : 'Mute sounds');
}

export function applyRotate(on) {
  setPref('rotate', on);
  els.settingRotate.checked = on;
  els.rotateButton.hidden = !on;
  els.hint.textContent = on ? HINTS.rotate : HINTS.fixed;
}

export function applyShowNext(on) {
  setPref('showNext', on);
  els.settingNext.checked = on;
  els.nextPair.hidden = !on;
}

export function applyShowTimer(on) {
  setPref('showTimer', on);
  els.settingTimer.checked = on;
  els.statTimeBox.hidden = !on;
}

export function applyCatTypes(n) {
  setPref('catTypes', n);
  els.settingCatTypes.value = prefs.catTypes;
  els.catTypesValue.textContent = prefs.catTypes;
}

/** Applies every saved preference to the page. */
export function applyAllPrefs() {
  applyMuted(prefs.muted);
  applyRotate(prefs.rotate);
  applyShowNext(prefs.showNext);
  applyShowTimer(prefs.showTimer);
  applyCatTypes(prefs.catTypes);
}

/**
 * @param {object} hooks
 * @param {() => number} hooks.gardenCatTypes  how many cat types the current garden has
 * @param {() => void} hooks.catTypesChanged   called after the player moves the cat types slider
 * @param {() => void} hooks.timerChanged      called after the player turns the timer on or off
 */
export function setupSettings({ gardenCatTypes, catTypesChanged, timerChanged }) {
  els.settingCatTypes.min = CAT_TYPES_MIN;
  els.settingCatTypes.max = CAT_TYPES_MAX;

  /* the number of cat types is fixed per garden, so say when a change has to wait */
  const updateNote = () => { els.catTypesNote.hidden = gardenCatTypes() === prefs.catTypes; };

  els.muteButton.addEventListener('click', () => { unlockAudio(); applyMuted(!prefs.muted); });

  els.settingsButton.addEventListener('click', () => {
    unlockAudio();
    updateNote();
    els.settings.showModal();
  });
  els.settingsDone.addEventListener('click', () => els.settings.close());
  /* a click on the backdrop closes the dialog */
  els.settings.addEventListener('click', (e) => {
    if (e.target !== els.settings) return;
    const box = els.settings.getBoundingClientRect();
    const outside = e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom;
    if (outside) els.settings.close();
  });

  els.settingRotate.addEventListener('change', (e) => { unlockAudio(); applyRotate(e.target.checked); });
  els.settingNext.addEventListener('change', (e) => { unlockAudio(); applyShowNext(e.target.checked); });
  els.settingTimer.addEventListener('change', (e) => { unlockAudio(); applyShowTimer(e.target.checked); timerChanged(); });
  els.settingCatTypes.addEventListener('input', (e) => {
    applyCatTypes(Number(e.target.value));
    catTypesChanged();
    updateNote();
  });
}
