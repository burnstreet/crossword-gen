import { describe, expect, it } from "vitest";
import { loadWortliste } from "../src/wortliste";
import {
  generateZahlenkreuzwort,
  type Zahlenkreuzwort,
} from "../src/zahlenkreuzwort";
import { createRng } from "../src/zufall";

const WORDS = loadWortliste("words/mittel.txt");
const WORD_SET = new Set(WORDS);
const SIZE = 13;

function generate(seed: number, size = SIZE, words = WORDS): Zahlenkreuzwort {
  return generateZahlenkreuzwort({ words, size, rng: createRng(seed) });
}

// Every run of two or more white cells in a row or column, read from the grid
// rather than from placements.
function wordsOf(grid: Zahlenkreuzwort["grid"]): string[] {
  const columns = grid.map((_, col) => grid.map((row) => row[col]));
  return [...grid, ...columns].flatMap((line) =>
    line
      .map((letter) => letter ?? " ")
      .join("")
      .split(" ")
      .filter((run) => run.length > 1)
  );
}

const SEEDS = Array.from({ length: 200 }, (_, seed) => seed);
const PUZZLES = SEEDS.map((seed) => generate(seed));

describe("generateZahlenkreuzwort", () => {
  it("returns a square grid of the asked size", () => {
    for (const size of [5, 9, 13]) {
      const { grid } = generate(1, size);
      expect(grid.map((row) => row.length)).toEqual(Array(size).fill(size));
    }
  });

  it("takes every word from the list and none twice", () => {
    for (const { grid } of PUZZLES) {
      const words = wordsOf(grid);
      for (const word of words) expect(WORD_SET.has(word), word).toBe(true);
      expect(new Set(words).size).toBe(words.length);
    }
  });

  it("reports where each word lies", () => {
    for (const { grid, placements } of PUZZLES) {
      expect(placements.map((placement) => placement.word).sort()).toEqual(
        wordsOf(grid).sort()
      );
      for (const { word, row, col, direction } of placements) {
        const read = [...word].map(
          (_, i) => grid[row + i * direction[0]][col + i * direction[1]]
        );
        expect(read.join("")).toBe(word);
      }
    }
  });

  it("numbers the letters of the grid from 1, one number per letter", () => {
    for (const { grid, numbers } of PUZZLES) {
      const letters = new Set(grid.flat().filter((letter) => letter !== null));
      expect(Object.keys(numbers).sort()).toEqual([...letters].sort());
      expect(Object.values(numbers).sort((a, b) => a - b)).toEqual(
        Array.from(letters, (_, i) => i + 1)
      );
      expect(letters.size).toBeLessThanOrEqual(29);
    }
  });

  it("shuffles the numbers instead of following the alphabet", () => {
    const alphabetical = PUZZLES.filter(({ numbers }) => {
      const letters = Object.keys(numbers).sort();
      return letters.every((letter, i) => numbers[letter] === i + 1);
    });
    expect(alphabetical.length).toBeLessThan(PUZZLES.length / 10);
  });

  it("keeps cells with two odd coordinates black", () => {
    for (const { grid } of PUZZLES) {
      for (let row = 1; row < SIZE; row += 2) {
        for (let col = 1; col < SIZE; col += 2) {
          expect(grid[row][col]).toBeNull();
        }
      }
    }
  });

  it("sets the black cells point-symmetrically", () => {
    for (const { grid } of PUZZLES) {
      grid.forEach((letters, row) =>
        letters.forEach((letter, col) => {
          const mirrored = grid[SIZE - 1 - row][SIZE - 1 - col];
          expect(mirrored === null).toBe(letter === null);
        })
      );
    }
  });

  it("has no word of two letters and none longer than the longest in the list", () => {
    const longest = Math.max(...WORDS.map((word) => word.length));
    for (const { grid } of PUZZLES) {
      for (const word of wordsOf(grid)) {
        expect(word.length).toBeGreaterThanOrEqual(3);
        expect(word.length).toBeLessThanOrEqual(longest);
      }
    }
  });

  it("puts every white cell into a word", () => {
    for (const { grid } of PUZZLES) {
      const white = (row: number, col: number) => grid[row]?.[col] != null;
      const reach = (row: number, col: number, dRow: number, dCol: number) => {
        let steps = 0;
        while (white(row + (steps + 1) * dRow, col + (steps + 1) * dCol)) {
          steps++;
        }
        return steps;
      };
      grid.forEach((letters, row) =>
        letters.forEach((letter, col) => {
          if (letter === null) return;
          const across = 1 + reach(row, col, 0, -1) + reach(row, col, 0, 1);
          const down = 1 + reach(row, col, -1, 0) + reach(row, col, 1, 0);
          expect(Math.max(across, down)).toBeGreaterThanOrEqual(3);
        })
      );
    }
  });

  it("keeps all white cells connected", () => {
    for (const { grid } of PUZZLES) {
      const white = (row: number, col: number) => grid[row]?.[col] != null;
      const start = grid[0].findIndex((letter) => letter !== null);
      const seen = new Set<string>();
      const open = [[0, start]];
      while (open.length > 0) {
        const [row, col] = open.pop()!;
        if (!white(row, col) || seen.has(`${row},${col}`)) continue;
        seen.add(`${row},${col}`);
        open.push(
          [row - 1, col],
          [row + 1, col],
          [row, col - 1],
          [row, col + 1]
        );
      }
      expect(seen.size).toBe(
        grid.flat().filter((letter) => letter !== null).length
      );
    }
  });

  it("gives the same puzzle for the same seed and another for another", () => {
    expect(generate(42)).toEqual(generate(42));
    expect(generate(42)).not.toEqual(generate(43));
  });

  it("gives up with a clear message when the list cannot fill any grid", () => {
    expect(() => generate(1, SIZE, ["APFEL", "BIRNE", "KIRSCHE"])).toThrow(
      "ließ sich nach 50 Versuchen nicht füllen"
    );
  });

  it("refuses an edge length that is not an odd whole number from 3", () => {
    for (const size of [12, 1, -3, 2.5, NaN]) {
      expect(() => generate(1, size)).toThrow("ungerade ganze Zahl ab 3");
    }
  });

  it("leaves the word list untouched", () => {
    const words = Object.freeze([...WORDS]);
    expect(() => generate(3, SIZE, words as string[])).not.toThrow();
  });
});
