import { describe, expect, it } from "vitest";
import { loadWortliste } from "../src/wortliste";
import { generateWortsuche, type Wortsuche } from "../src/wortsuche";
import { createRng } from "../src/zufall";

const WORDS = loadWortliste("words/small.txt");

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜ";

function generate(seed: number, words: readonly string[] = WORDS): Wortsuche {
  return generateWortsuche({
    words,
    size: 20,
    wordCount: 12,
    rng: createRng(seed),
  });
}

// Worked out here on purpose, so the tests do not lean on the generator's own
// reading of a placement.
function cellsOf(placement: Wortsuche["placements"][number]): string[] {
  const [dRow, dCol] = placement.direction;
  return [...placement.word].map(
    (_, i) => `${placement.row + i * dRow},${placement.col + i * dCol}`
  );
}

// Places where the word can be read in any of the eight directions; a
// palindrome read from both ends is one place.
function occurrences(grid: string[][], word: string): number {
  const places = new Set<string>();
  const letters = [...word];
  grid.forEach((line, r) =>
    line.forEach((_, c) => {
      for (const dr of [-1, 0, 1]) {
        for (const dc of [-1, 0, 1]) {
          if (!dr && !dc) continue;
          const cells = letters.map((_, i) => [r + i * dr, c + i * dc]);
          if (cells.every(([cr, cc], i) => grid[cr]?.[cc] === letters[i])) {
            places.add(
              cells
                .map((cell) => cell.join(","))
                .sort()
                .join(";")
            );
          }
        }
      }
    })
  );
  return places.size;
}
const SEEDS = Array.from({ length: 200 }, (_, seed) => seed);
const PUZZLES = SEEDS.map((seed) => generate(seed));

describe("generateWortsuche", () => {
  it("returns a 20×20 grid of letters from A–Z and ÄÖÜ", () => {
    for (const { grid } of PUZZLES) {
      expect(grid).toHaveLength(20);
      for (const row of grid) {
        expect(row).toHaveLength(20);
        for (const letter of row) expect(ALPHABET).toContain(letter);
      }
    }
  });

  it("hides 12 different words of 4 to 12 letters from the list", () => {
    for (const { placements } of PUZZLES) {
      const words = placements.map((placement) => placement.word);
      expect(new Set(words).size).toBe(12);
      for (const word of words) {
        expect(WORDS).toContain(word);
        expect(word.length).toBeGreaterThanOrEqual(4);
        expect(word.length).toBeLessThanOrEqual(12);
      }
    }
  });

  it("reports where each word lies: start cell and direction", () => {
    for (const { grid, placements } of PUZZLES) {
      for (const placement of placements) {
        const read = cellsOf(placement).map((cell) => {
          const [row, col] = cell.split(",").map(Number);
          return grid[row]?.[col];
        });
        expect(read.join("")).toBe(placement.word);
      }
    }
  });

  it("uses all eight directions", () => {
    const directions = new Set(
      PUZZLES.flatMap(({ placements }) =>
        placements.map((placement) => placement.direction.join(","))
      )
    );
    expect([...directions].sort()).toEqual(
      ["-1,-1", "-1,0", "-1,1", "0,-1", "0,1", "1,-1", "1,0", "1,1"].sort()
    );
  });

  it("lets words cross on a shared letter", () => {
    const crossings = PUZZLES.filter(({ placements }) => {
      const cells = placements.flatMap(cellsOf);
      return new Set(cells).size < cells.length;
    });
    expect(crossings.length).toBeGreaterThan(0);
  });

  it("never hides a word entirely inside another word", () => {
    for (const seed of SEEDS) {
      const { placements } = generateWortsuche({
        words: ["ABCDE", "ABCD", "BCDE"],
        size: 5,
        wordCount: 3,
        rng: createRng(seed),
      });
      const long = placements.find(({ word }) => word === "ABCDE")!;
      for (const short of placements.filter((p) => p !== long)) {
        expect(cellsOf(long)).not.toEqual(
          expect.arrayContaining(cellsOf(short))
        );
      }
    }
  });

  it("fills the remaining cells with umlauts when a hidden word has one", () => {
    const withUmlaut = PUZZLES.filter(({ placements }) =>
      placements.some(({ word }) => /[ÄÖÜ]/.test(word))
    );
    expect(withUmlaut.length).toBeGreaterThan(0);
    const letters = new Set(withUmlaut.flatMap(({ grid }) => grid.flat()));
    expect([...letters].sort().join("")).toBe([...ALPHABET].sort().join(""));
  });

  it("leaves umlauts out of the grid when no hidden word has one", () => {
    const words = WORDS.filter((word) => !/[ÄÖÜ]/.test(word));
    for (const seed of SEEDS.slice(0, 50)) {
      const { grid } = generate(seed, words);
      expect(grid.flat().join("")).not.toMatch(/[ÄÖÜ]/);
    }
  });

  it("hides fewer words when the list has too few suitable ones", () => {
    const words = ["ABC", "HAUS", "MAUS", "DREIZEHNLANGE", "LAUS"];
    const { placements } = generate(1, words);
    expect(placements.map((placement) => placement.word).sort()).toEqual([
      "HAUS",
      "LAUS",
      "MAUS",
    ]);
  });

  it("gives the same puzzle for the same seed and another for another", () => {
    expect(generate(42)).toEqual(generate(42));
    expect(generate(42)).not.toEqual(generate(43));
  });

  it("leaves the word list untouched", () => {
    const words = Object.freeze([...WORDS]);
    expect(() => generate(3, words)).not.toThrow();
  });

  it("hides every word exactly once, in 200 puzzles", () => {
    for (const { grid, placements } of PUZZLES) {
      for (const { word } of placements) {
        expect(occurrences(grid, word), word).toBe(1);
      }
    }
  });

  it("hides every word exactly once in dense grids, longest first", () => {
    for (const seed of SEEDS) {
      const { grid, placements } = generateWortsuche({
        words: WORDS,
        size: 7,
        wordCount: 8,
        rng: createRng(seed),
      });
      const lengths = placements.map(({ word }) => word.length);
      expect(lengths).toEqual([...lengths].sort((a, b) => b - a));
      for (const { word } of placements) {
        expect(occurrences(grid, word), word).toBe(1);
      }
    }
  });

  it("does not hide a word that cannot be told from a repeat in another", () => {
    // HAUSHAUS contains HAUS twice, so no grid holding it shows HAUS once.
    for (const seed of SEEDS) {
      const { grid, placements } = generateWortsuche({
        words: ["HAUSHAUS", "HAUS", "MAUS"],
        size: 10,
        wordCount: 3,
        rng: createRng(seed),
      });
      expect(placements.length).toBeGreaterThan(0);
      for (const { word } of placements) {
        expect(occurrences(grid, word), word).toBe(1);
      }
    }
  });

  it("takes the edge length and word count from the options", () => {
    const { grid, placements } = generateWortsuche({
      words: WORDS,
      size: 8,
      wordCount: 3,
      rng: createRng(5),
    });
    expect(grid).toHaveLength(8);
    expect(placements).toHaveLength(3);
    for (const { word } of placements)
      expect(word.length).toBeLessThanOrEqual(8);
  });

  it("places the longest words first", () => {
    for (const { placements } of PUZZLES) {
      const lengths = placements.map(({ word }) => word.length);
      expect(lengths).toEqual([...lengths].sort((a, b) => b - a));
    }
  });
});
