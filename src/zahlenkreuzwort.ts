import { ALPHABET } from "./wortliste";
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
export const STANDARD_STUFE: Stufe = "mittel";

/**
 * Whether a grid of this edge length can be built. With an even edge the
 * mirror image of a black cell at two odd coordinates is white, so no
 * point-symmetric pattern exists.
 */
export const isZahlenGroesse = (size: number): boolean =>
  Number.isInteger(size) && size >= 3 && size % 2 === 1;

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
  /** How many patterns were tried until this grid came out, from 1. */
  attempts: number;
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
  /** How many patterns are tried before the generator gives up. */
  attempts?: number;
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

export const STANDARD_VERSUCHE = 250;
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
  return (
    black.every((isBlack, cell) => isBlack || inWord.has(cell)) &&
    blockOf(black, size, black.indexOf(false)).size === inWord.size
  );
}

/** The cells of the start cell's colour that it reaches along cell edges. */
function blockOf(
  black: readonly boolean[],
  size: number,
  start: number
): Set<number> {
  const seen = new Set<number>();
  const open = [start];
  while (open.length > 0) {
    const cell = open.pop()!;
    if (cell < 0 || cell >= black.length) continue;
    if (black[cell] !== black[start] || seen.has(cell)) continue;
    seen.add(cell);
    open.push(cell - size, cell + size);
    if (cell % size > 0) open.push(cell - 1);
    if (cell % size < size - 1) open.push(cell + 1);
  }
  return seen;
}

/**
 * Longest place for a word; longer runs of white cells are split by black
 * cells, because long places are hard to fill.
 */
const MAX_WORD_LENGTH = 10;
/** Black cells joined along their edges; a cut that joins more is a last resort. */
const MAX_BLOCK = 5;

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
  const withMirror = (cell: number) => [cell, size * size - 1 - cell];
  /** Size of the largest black block the cut makes, 0 if it breaks the grid. */
  const blockAfter = (cell: number): number => {
    const pair = withMirror(cell);
    const before = pair.map((cell) => black[cell]);
    pair.forEach((cell) => (black[cell] = true));
    const block = isSound(black, size)
      ? Math.max(...pair.map((cell) => blockOf(black, size, cell).size))
      : 0;
    pair.forEach((cell, i) => (black[cell] = before[i]));
    return block;
  };
  for (;;) {
    // Only words that are too long get cut, so the grid does not fill up
    // with black cells before every word is short enough.
    const tooLong = slotsOf(black, size)
      .filter((slot) => slot.cells.length > maxLength)
      .flatMap((slot) => slot.cells);
    if (tooLong.length === 0) return black;
    let cut: number | undefined;
    let smallest = Infinity;
    for (const cell of rng.shuffle(tooLong)) {
      const block = blockAfter(cell);
      if (block > 0 && block < smallest) [cut, smallest] = [cell, block];
      if (smallest <= MAX_BLOCK) break;
    }
    if (cut === undefined) return undefined;
    withMirror(cut).forEach((cell) => (black[cell] = true));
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
  dictionary: ReadonlySet<string>
): boolean {
  const used = new Set(filled.join(""));
  const unused = [...ALPHABET].filter((letter) => !used.has(letter));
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
  stufe = STANDARD_STUFE,
  attempts = STANDARD_VERSUCHE,
  rng,
}: ZahlenkreuzwortOptions): Zahlenkreuzwort {
  if (!isZahlenGroesse(size)) {
    throw new Error(
      `Die Kantenlänge des Zahlenkreuzworträtsels muss eine ungerade ganze Zahl ab 3 sein: ${size}`
    );
  }
  const usable = words.filter((word) => word.length >= 3);
  const longest = (list: readonly string[]) =>
    list.reduce((length, word) => Math.max(length, word.length), 0);
  // The longest word that fits a place; a list without any such word keeps
  // places as long as its own longest word.
  const maxLength =
    longest(usable.filter((word) => word.length <= MAX_WORD_LENGTH)) ||
    longest(usable);
  const matching = createMatcher(usable);
  const known = new Set(dictionary);

  for (let attempt = 0; attempt < attempts; attempt++) {
    const black = generatePattern(size, maxLength, rng);
    if (!black) continue;
    const slots = slotsOf(black, size);
    const filled = fill(slots, matching, rng);
    if (!filled || isAmbiguous(filled, known)) continue;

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
    return {
      grid,
      numbers,
      placements,
      stufe,
      startwort,
      attempts: attempt + 1,
    };
  }
  throw new Error(
    `Nach ${attempts} Versuchen ist kein Zahlenkreuzworträtsel entstanden: Das Gitter ließ sich mit der Wortliste nicht füllen oder nicht eindeutig lösen. Eine größere Wortliste oder eine andere Gittergröße kann helfen.`
  );
}
