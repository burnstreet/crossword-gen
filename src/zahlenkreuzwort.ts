import type { Direction, Placement } from "./wortsuche";
import type { Rng } from "./zufall";

/** Difficulty: how many different letters the Startwort gives away. */
export type Stufe = "leicht" | "mittel" | "schwer";

/** Wanted count of different letters in the Startwort, bounds included. */
const BUCHSTABEN: Record<Stufe, [min: number, max: number]> = {
  leicht: [6, Infinity],
  mittel: [4, 5],
  schwer: [3, 3],
};

export const STUFEN = Object.keys(BUCHSTABEN) as Stufe[];

export type Zahlenkreuzwort = {
  stufe: Stufe;
  /** The one word that is already entered; one of placements. */
  startwort: Placement;
  /** Solution letters indexed [row][col]; null marks a black cell. */
  grid: (string | null)[][];
  /** The number that stands for each letter of the grid, counted from 1. */
  numbers: Record<string, number>;
  /** Every word of the grid, across (direction [0, 1]) or down ([1, 0]). */
  placements: Placement[];
};

export type ZahlenkreuzwortOptions = {
  /** The words the grid may be filled with. */
  words: readonly string[];
  /**
   * The whole loaded word list. Ambiguity is judged against it, so it also
   * holds the words that are withheld from this puzzle.
   */
  dictionary: readonly string[];
  /** Edge length of the square grid. */
  size: number;
  stufe?: Stufe;
  rng: Rng;
};

/** The word with the fewest letters off the range of the Stufe, ties at random. */
function chooseStartwort(
  placements: readonly Placement[],
  stufe: Stufe,
  rng: Rng
): Placement {
  const [min, max] = BUCHSTABEN[stufe];
  const distance = ({ word }: Placement) => {
    const count = new Set(word).size;
    return Math.max(0, min - count, count - max);
  };
  const nearest = Math.min(...placements.map(distance));
  return rng.pick(
    placements.filter((placement) => distance(placement) === nearest)
  );
}

const ATTEMPTS = 50;
/** Words tried per fill before the pattern is given up. */
const STEP_LIMIT = 2000;

/** A place for one word: its cells as indices row * size + col. */
type Slot = { direction: Direction; cells: number[] };

/** Every run of two or more white cells in a row or column. */
function slotsOf(black: readonly boolean[], size: number): Slot[] {
  const slots: Slot[] = [];
  for (const direction of [
    [0, 1],
    [1, 0],
  ] as const) {
    for (let line = 0; line < size; line++) {
      let cells: number[] = [];
      for (let i = 0; i <= size; i++) {
        const cell = direction[0] ? i * size + line : line * size + i;
        if (i < size && !black[cell]) {
          cells.push(cell);
          continue;
        }
        if (cells.length > 1) slots.push({ direction, cells });
        cells = [];
      }
    }
  }
  return slots;
}

/** No word of two letters, every white cell in a word, all white cells connected. */
function isSound(black: readonly boolean[], size: number): boolean {
  const slots = slotsOf(black, size);
  if (slots.some((slot) => slot.cells.length === 2)) return false;
  const inWord = new Set(slots.flatMap((slot) => slot.cells));
  const start = black.indexOf(false);
  const seen = new Set<number>();
  const open = [start];
  while (open.length > 0) {
    const cell = open.pop()!;
    if (cell < 0 || black[cell] !== false || seen.has(cell)) continue;
    seen.add(cell);
    open.push(cell - size, cell + size);
    if (cell % size > 0) open.push(cell - 1);
    if (cell % size < size - 1) open.push(cell + 1);
  }
  return (
    black.every((isBlack, cell) => isBlack || inWord.has(cell)) &&
    seen.size === inWord.size
  );
}

/**
 * Rows and columns with an even index carry words, cells with two odd
 * coordinates are black. Further black cells are added in point-symmetric
 * pairs until no word is longer than maxLength.
 */
function generatePattern(
  size: number,
  maxLength: number,
  rng: Rng
): boolean[] | undefined {
  const black = Array.from(
    { length: size * size },
    (_, cell) => Math.floor(cell / size) % 2 === 1 && (cell % size) % 2 === 1
  );
  const blacken = (cell: number): boolean => {
    const pair = [cell, size * size - 1 - cell];
    const before = pair.map((cell) => black[cell]);
    pair.forEach((cell) => (black[cell] = true));
    if (isSound(black, size)) return true;
    pair.forEach((cell, i) => (black[cell] = before[i]));
    return false;
  };
  for (;;) {
    // Only words that are too long get cut, so the grid does not fill up
    // with black cells before every word is short enough.
    const tooLong = slotsOf(black, size)
      .filter((slot) => slot.cells.length > maxLength)
      .flatMap((slot) => slot.cells);
    if (tooLong.length === 0) return black;
    if (!rng.shuffle(tooLong).some(blacken)) return undefined;
  }
}

/**
 * Backtracking over the slots, always the slot with the fewest matching words
 * next. Returns the word of each slot, or undefined once the step limit is hit
 * or no fill exists.
 */
function fill(
  slots: readonly Slot[],
  matching: (pattern: string) => readonly string[],
  rng: Rng
): string[] | undefined {
  const letters: (string | undefined)[] = [];
  const filled: string[] = [];
  const used = new Set<string>();
  let steps = 0;

  const solve = (): boolean => {
    let next = -1;
    let candidates: readonly string[] = [];
    slots.forEach((slot, i) => {
      if (filled[i]) return;
      const found = matching(
        slot.cells.map((cell) => letters[cell] ?? ".").join("")
      );
      if (next < 0 || found.length < candidates.length) {
        next = i;
        candidates = found;
      }
    });
    if (next < 0) return true;
    const { cells } = slots[next];
    const before = cells.map((cell) => letters[cell]);
    for (const word of rng.shuffle(candidates)) {
      if (used.has(word)) continue;
      if (++steps > STEP_LIMIT) return false;
      cells.forEach((cell, i) => (letters[cell] = word[i]));
      filled[next] = word;
      used.add(word);
      if (solve()) return true;
      cells.forEach((cell, i) => (letters[cell] = before[i]));
      delete filled[next];
      used.delete(word);
      if (steps > STEP_LIMIT) return false;
    }
    return false;
  };

  return solve() ? filled : undefined;
}

/**
 * Finds the words that fit a slot's pattern (letters, "." for an open cell)
 * through an index by length, position and letter.
 */
function createMatcher(
  words: readonly string[]
): (pattern: string) => readonly string[] {
  const index = new Map<string, string[]>();
  const add = (key: string, word: string) => {
    const list = index.get(key);
    if (list) list.push(word);
    else index.set(key, [word]);
  };
  for (const word of new Set(words)) {
    add(`${word.length}`, word);
    [...word].forEach((letter, i) =>
      add(`${word.length}:${i}:${letter}`, word)
    );
  }
  const cache = new Map<string, readonly string[]>();
  return (pattern) => {
    let found = cache.get(pattern);
    if (found) return found;
    const fixed = [...pattern].flatMap((letter, i) =>
      letter === "." ? [] : [{ letter, i }]
    );
    const lists = fixed.map(
      ({ letter, i }) => index.get(`${pattern.length}:${i}:${letter}`) ?? []
    );
    const shortest = lists.reduce(
      (a, b) => (b.length < a.length ? b : a),
      index.get(`${pattern.length}`) ?? []
    );
    found = shortest.filter((word) =>
      fixed.every(({ letter, i }) => word[i] === letter)
    );
    cache.set(pattern, found);
    return found;
  };
}

/**
 * True when a number could stand for a letter the grid does not use as well:
 * that letter in place of a used one turns every word holding it into a word
 * of the dictionary again.
 */
function isAmbiguous(
  filled: readonly string[],
  dictionary: ReadonlySet<string>,
  alphabet: readonly string[]
): boolean {
  const used = new Set(filled.join(""));
  const unused = alphabet.filter((letter) => !used.has(letter));
  return [...used].some((from) => {
    const affected = filled.filter((word) => word.includes(from));
    return unused.some((to) =>
      affected.every((word) => dictionary.has(word.split(from).join(to)))
    );
  });
}

export function generateZahlenkreuzwort({
  words,
  dictionary,
  size,
  stufe = "mittel",
  rng,
}: ZahlenkreuzwortOptions): Zahlenkreuzwort {
  // With an even edge the mirror image of a black cell at two odd coordinates
  // is white, so no point-symmetric pattern exists.
  if (!Number.isInteger(size) || size < 3 || size % 2 === 0) {
    throw new Error(
      `Die Kantenlänge des Zahlenkreuzworträtsels muss eine ungerade ganze Zahl ab 3 sein: ${size}`
    );
  }
  const usable = words.filter((word) => word.length >= 3);
  const maxLength = usable.reduce(
    (longest, word) => Math.max(longest, word.length),
    0
  );
  const matching = createMatcher(usable);
  const known = new Set(dictionary);
  const alphabet = [...new Set(dictionary.join(""))];

  for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
    const black = generatePattern(size, maxLength, rng);
    if (!black) continue;
    const slots = slotsOf(black, size);
    const filled = fill(slots, matching, rng);
    if (!filled || isAmbiguous(filled, known, alphabet)) continue;

    const grid: (string | null)[][] = Array.from({ length: size }, () =>
      Array(size).fill(null)
    );
    const placements = slots.map(({ direction, cells }, i) => {
      cells.forEach((cell, at) => {
        grid[Math.floor(cell / size)][cell % size] = filled[i][at];
      });
      const row = Math.floor(cells[0] / size);
      return { word: filled[i], row, col: cells[0] % size, direction };
    });
    const letters = [...new Set(filled.join(""))];
    const numbers = Object.fromEntries(
      rng.shuffle(letters).map((letter, i) => [letter, i + 1])
    );
    const startwort = chooseStartwort(placements, stufe, rng);
    return { grid, numbers, placements, stufe, startwort };
  }
  throw new Error(
    `Das Zahlenkreuzworträtsel ließ sich nach ${ATTEMPTS} Versuchen nicht füllen. Eine größere Wortliste oder eine andere Gittergröße kann helfen.`
  );
}
