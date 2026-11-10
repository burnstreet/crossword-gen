import type { Rng } from "./zufall";

/** Row and column step from one letter of a word to the next. */
export type Direction = readonly [dRow: number, dCol: number];

export type Placement = {
  word: string;
  /** Cell of the first letter. */
  row: number;
  col: number;
  direction: Direction;
};

export type Wortsuche = {
  /** Letters indexed [row][col]. */
  grid: string[][];
  placements: Placement[];
};

export type WortsucheOptions = {
  words: readonly string[];
  /** Edge length of the square grid. */
  size: number;
  /** How many words to hide; fewer are hidden if the list runs out. */
  wordCount: number;
  rng: Rng;
};

const DIRECTIONS: readonly Direction[] = [
  [-1, -1],
  [-1, 0],
  [-1, 1],
  [0, -1],
  [0, 1],
  [1, -1],
  [1, 0],
  [1, 1],
];

const FILL_LETTERS = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜ"];
const MIN_WORD_LENGTH = 4;
const MAX_WORD_LENGTH = 12;

/** The cells a placement covers, first letter first. */
export function cellsOf({
  word,
  row,
  col,
  direction: [dRow, dCol],
}: Placement): [row: number, col: number][] {
  return [...word].map((_, i) => [row + i * dRow, col + i * dCol]);
}

function hide(
  candidates: string[],
  { size, wordCount, rng }: Omit<WortsucheOptions, "words">
) {
  const grid: (string | undefined)[][] = Array.from({ length: size }, () =>
    Array(size).fill(undefined)
  );
  const cells = Array.from({ length: size * size }, (_, i) => i);

  const place = (word: string): Placement | undefined => {
    const letters = [...word];
    const fits = (placement: Placement) => {
      const covered = cellsOf(placement);
      const inGrid = ([r, c]: readonly number[]) =>
        r >= 0 && r < size && c >= 0 && c < size;
      return (
        covered.every(
          ([r, c], i) =>
            inGrid([r, c]) &&
            (grid[r][c] === undefined || grid[r][c] === letters[i])
        ) &&
        // A word lying wholly on letters of other words could not be told
        // apart from them.
        covered.some(([r, c]) => grid[r][c] === undefined)
      );
    };
    for (const cell of rng.shuffle(cells)) {
      for (const direction of rng.shuffle(DIRECTIONS)) {
        const placement = {
          word,
          row: Math.floor(cell / size),
          col: cell % size,
          direction,
        };
        if (!fits(placement)) continue;
        cellsOf(placement).forEach(([r, c], i) => (grid[r][c] = letters[i]));
        return placement;
      }
    }
  };

  const placements: Placement[] = [];
  // Long words first: they are the hardest to fit. Each round draws
  // replacements for the words that found no room in the round before.
  while (placements.length < wordCount && candidates.length > 0) {
    const drawn = candidates
      .splice(0, wordCount - placements.length)
      .sort((a, b) => b.length - a.length);
    for (const word of drawn) {
      const placement = place(word);
      if (placement) placements.push(placement);
    }
  }

  return { grid, placements };
}

/** The places where the word reads in the grid; a palindrome is one place. */
function countOccurrences(grid: string[][], word: string): number {
  const letters = [...word];
  const places = new Set<string>();
  grid.forEach((line, row) =>
    line.forEach((_, col) =>
      DIRECTIONS.forEach((direction) => {
        const cells = cellsOf({ word, row, col, direction });
        if (cells.every(([r, c], i) => grid[r]?.[c] === letters[i])) {
          places.add(
            cells
              .map((cell) => cell.join(","))
              .sort()
              .join(";")
          );
        }
      })
    )
  );
  return places.size;
}

const FILL_TRIES = 10;

export function generateWortsuche({
  words,
  size,
  ...options
}: WortsucheOptions): Wortsuche {
  const { rng } = options;
  const candidates = rng.shuffle(
    [...new Set(words)].filter(
      (word) =>
        word.length >= MIN_WORD_LENGTH &&
        word.length <= Math.min(MAX_WORD_LENGTH, size)
    )
  );
  // Every round ends with a grid in which each hidden word occurs once. A
  // word that still occurs twice after several fillings is built into the
  // grid itself (e.g. HAUS inside HAUSHAUS) and is struck from the candidates,
  // so the loop ends.
  for (;;) {
    const { grid, placements } = hide([...candidates], { size, ...options });
    let filled: string[][] = [];
    let repeated: string[] = [];
    for (let i = 0; i < FILL_TRIES && (i === 0 || repeated.length > 0); i++) {
      filled = grid.map((row) =>
        row.map((letter) => letter ?? rng.pick(FILL_LETTERS))
      );
      repeated = placements
        .map(({ word }) => word)
        .filter((word) => countOccurrences(filled, word) !== 1);
    }
    if (repeated.length === 0) return { grid: filled, placements };
    for (const word of repeated) candidates.splice(candidates.indexOf(word), 1);
  }
}
