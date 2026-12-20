/** Every element the script touches, looked up once. */
const byId = (id) => document.getElementById(id);

export const els = {
  sprite: byId('sprite'),
  muteButton: byId('mute-button'),
  muteWave: byId('mute-wave'),
  settingsButton: byId('settings-button'),
  restartButton: byId('restart-button'),

  statPlaced: byId('stat-placed'),
  statCleared: byId('stat-cleared'),
  statTimeBox: byId('stat-time-box'),
  statTime: byId('stat-time'),
  statBest: byId('stat-best'),

  toast: byId('toast'),
  board: byId('board'),
  gameOver: byId('game-over'),
  overPlaced: byId('over-placed'),
  overSummary: byId('over-summary'),
  playAgain: byId('play-again'),

  pair: byId('pair'),
  rotateButton: byId('rotate-button'),
  nextPair: byId('next-pair'),
  hint: byId('hint'),
  catsMet: byId('cats-met'),

  settings: byId('settings'),
  settingRotate: byId('setting-rotate'),
  settingNext: byId('setting-next'),
  settingTimer: byId('setting-timer'),
  settingCatTypes: byId('setting-cat-types'),
  catTypesValue: byId('cat-types-value'),
  catTypesNote: byId('cat-types-note'),
  settingsDone: byId('settings-done'),

  announcer: byId('announcer'),
};
