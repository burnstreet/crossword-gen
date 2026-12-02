import { ALPHABET } from "./wortliste";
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

const UMLAUTE = /[ÄÖÜ]/;
const FILL_LETTERS = [...ALPHABET];
const FILL_LETTERS_WITHOUT_UMLAUTE = FILL_LETTERS.filter(
  (letter) => !UMLAUTE.test(letter)
);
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

  // Replacement rounds can add a longer word after shorter ones.
  return {
    grid,
    placements: placements.sort((a, b) => b.word.length - a.word.length),
  };
}

/** The places where the word reads in the grid; a palindrome is one place. */
function countOccurrences(grid: string[][], word: string): number {
  const letters = [...word];
  const places = new Set<string>();
  grid.forEach((line, row) =>
    line.forEach((_, col) =>
      DIRECTIONS.forEach((direction) => {
        if (grid[row][col] !== letters[0]) return;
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
  // Words still repeated after FILL_TRIES fillings are struck and the grid is
  // built anew: a word repeated in every filling is part of the placed words
  // themselves (HAUS inside HAUSHAUS).
  for (;;) {
    const { grid, placements } = hide([...candidates], { size, ...options });
    const hidden = placements.map(({ word }) => word);
    // Umlauts only fill the grid when a hidden word has one, so they give no
    // word away and a grid without such words shows none.
    const fillLetters = hidden.some((word) => UMLAUTE.test(word))
      ? FILL_LETTERS
      : FILL_LETTERS_WITHOUT_UMLAUTE;
    let filled: string[][];
    let repeated: string[];
    let always = hidden;
    let tries = 0;
    do {
      filled = grid.map((row) =>
        row.map((letter) => letter ?? rng.pick(fillLetters))
      );
      repeated = hidden.filter((word) => countOccurrences(filled, word) !== 1);
      always = always.filter((word) => repeated.includes(word));
    } while (repeated.length > 0 && ++tries < FILL_TRIES);
    if (repeated.length === 0) return { grid: filled, placements };
    for (const word of always.length > 0 ? always : repeated) {
      candidates.splice(candidates.indexOf(word), 1);
    }
  }
}
