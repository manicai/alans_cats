/**
 * The rules of the garden. Pure state and logic: no DOM, sound or storage.
 *
 * Cats are numbered by the order they are met (see cats.js). A garden starts
 * with only cat 0; each time the newest cat is cleared, the next one is met,
 * up to the garden's `catTypes`.
 */

export const SIZE = 6;
const MATCH_LENGTH = 3;
const EMPTY = -1;

/**
 * @typedef {[number, number]} Pair  Two cats: left then right, or top then bottom.
 * @typedef {[number, number]} Cell  A [row, column] position.
 *
 * @typedef {object} Game
 * @property {number[]} grid        SIZE × SIZE cats, row by row; EMPTY for an open square
 * @property {number} catTypes      how many kinds of cat this garden can meet
 * @property {number} newest        the most recently met cat
 * @property {boolean} owedNewest   the next pair dealt must include the newest cat
 * @property {Pair} pair            the pair waiting to be placed
 * @property {Pair} next            the pair after that
 * @property {boolean} vertical     whether `pair` is stacked rather than side by side
 * @property {number} placed        pairs placed so far
 * @property {number} cleared       cats cleared so far
 * @property {number} seconds       time spent playing
 * @property {boolean} started      whether a pair has been placed yet
 * @property {boolean} over         whether the board has no room for another pair
 *
 * @typedef {object} Placement      What happened when a pair was placed.
 * @property {number[]} landed      grid indexes the pair landed on
 * @property {[number, number][]} popped  [grid index, cat] of each cat cleared
 * @property {boolean} met          whether a new cat was met
 */

const randomInt = (n) => Math.floor(Math.random() * n);

export const indexOf = (row, col) => row * SIZE + col;
export const catAt = (game, row, col) => game.grid[indexOf(row, col)];

export function isOpen(game, row, col) {
  return row >= 0 && col >= 0 && row < SIZE && col < SIZE && catAt(game, row, col) === EMPTY;
}

/** @returns {Cell[]} the squares the current pair would cover with its first cat at (row, col) */
export function cellsFor(game, row, col) {
  return game.vertical ? [[row, col], [row + 1, col]] : [[row, col], [row, col + 1]];
}

export function fits(game, row, col) {
  return cellsFor(game, row, col).every(([r, c]) => isOpen(game, r, c));
}

function hasRoom(game, vertical) {
  const [dr, dc] = vertical ? [1, 0] : [0, 1];
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (isOpen(game, r, c) && isOpen(game, r + dr, c + dc)) return true;
    }
  }
  return false;
}

/** @returns {Game} */
export function newGame(catTypes) {
  const game = {
    grid: Array(SIZE * SIZE).fill(EMPTY),
    catTypes,
    newest: 0,
    owedNewest: false,
    pair: [0, 0],
    next: null,
    vertical: false,
    placed: 0,
    cleared: 0,
    seconds: 0,
    started: false,
    over: false,
  };
  dealPair(game);
  return game;
}

/** Rebuilds a game saved with an earlier session, or returns null if it does not look like one. */
export function restoreGame(saved) {
  if (!Array.isArray(saved?.grid) || saved.grid.length !== SIZE * SIZE) return null;
  const game = { ...newGame(saved.catTypes), ...saved };
  game.catTypes = Math.max(game.catTypes, game.newest + 1);
  return game;
}

/** @returns {Pair} */
function randomPair(game) {
  let a, b;
  do {
    a = randomInt(game.newest + 1);
    b = randomInt(game.newest + 1);
  } while (game.owedNewest && a !== game.newest && b !== game.newest);
  game.owedNewest = false;
  return [a, b];
}

/**
 * Moves the next pair into play and picks a new next pair, then chooses an
 * orientation that has room on the board.
 * A newly met cat jumps the queue: it comes in the very next pair, and the
 * pair that was previewed follows it.
 */
function dealPair(game) {
  if (game.owedNewest) {
    game.pair = randomPair(game);
    game.next ??= randomPair(game);
  } else {
    game.pair = game.next ?? randomPair(game);
    game.next = randomPair(game);
  }
  const across = hasRoom(game, false);
  const down = hasRoom(game, true);
  game.vertical = !across ? true : !down ? false : Math.random() < 0.5;
}

/**
 * Turns the pair a quarter turn clockwise:
 * side by side [a, b] → stacked [a, b] → side by side [b, a] → stacked [b, a].
 */
export function rotate(game) {
  if (game.over) return;
  if (game.vertical) game.pair = [game.pair[1], game.pair[0]];
  game.vertical = !game.vertical;
}

/** @returns {number[]} grid indexes of every cat in a row or column of MATCH_LENGTH or more */
export function findMatches(grid) {
  const hits = new Set();
  const scanLines = (at, index) => {
    for (let line = 0; line < SIZE; line++) {
      let run = 1;
      for (let i = 1; i <= SIZE; i++) {
        const prev = at(line, i - 1);
        if (i < SIZE && prev !== EMPTY && at(line, i) === prev) {
          run++;
          continue;
        }
        if (prev !== EMPTY && run >= MATCH_LENGTH) {
          for (let k = i - run; k < i; k++) hits.add(index(line, k));
        }
        run = 1;
      }
    }
  };
  scanLines((r, c) => grid[indexOf(r, c)], (r, c) => indexOf(r, c));
  scanLines((c, r) => grid[indexOf(r, c)], (c, r) => indexOf(r, c));
  return [...hits];
}

/**
 * Places the current pair with its first cat at (row, col), clears any
 * matches, and deals the next pair, or ends the game if there is no room.
 * @returns {Placement | null} null if the pair does not fit there
 */
export function place(game, row, col) {
  if (game.over || !fits(game, row, col)) return null;

  const landed = cellsFor(game, row, col).map(([r, c]) => indexOf(r, c));
  landed.forEach((i, n) => { game.grid[i] = game.pair[n]; });
  game.placed++;
  game.started = true;

  const hits = findMatches(game.grid);
  const met = hits.length > 0
    && game.newest < game.catTypes - 1
    && hits.some((i) => game.grid[i] === game.newest);
  if (met) {
    game.newest++;
    game.owedNewest = true;
  }
  const popped = hits.map((i) => [i, game.grid[i]]);
  hits.forEach((i) => { game.grid[i] = EMPTY; });
  game.cleared += hits.length;

  if (!hits.length && !hasRoom(game, false) && !hasRoom(game, true)) game.over = true;
  else dealPair(game);

  return { landed, popped, met };
}
