import { describe, expect, it } from "vitest";
import { loadWortliste } from "../src/wortliste";
import {
  generateZahlenkreuzwort,
  type Stufe,
  type Zahlenkreuzwort,
} from "../src/zahlenkreuzwort";
import { cellsOf } from "../src/wortsuche";
import { createRng } from "../src/zufall";

const WORDS = loadWortliste("words/mittel.txt");
const WORD_SET = new Set(WORDS);
const SIZE = 13;

function generate(
  seed: number,
  size = SIZE,
  words = WORDS,
  stufe?: Stufe,
  dictionary = words
): Zahlenkreuzwort {
  return generateZahlenkreuzwort({
    words,
    dictionary,
    size,
    stufe,
    rng: createRng(seed),
  });
}

const distinct = (word: string) => new Set(word).size;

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

// The letters a number could stand for instead of its own: a letter the grid
// does not use, put in every cell of a used one, turns every word into a word
// of the list again. Each entry reads "used>unused".
function exchangeable(
  grid: Zahlenkreuzwort["grid"],
  list: ReadonlySet<string>
): string[] {
  const used = new Set(grid.flat().filter((letter) => letter !== null));
  const unused = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜ"].filter(
    (letter) => !used.has(letter)
  );
  return [...used].flatMap((from) =>
    unused
      .filter((to) =>
        wordsOf(
          grid.map((row) =>
            row.map((letter) => (letter === from ? to : letter))
          )
        ).every((word) => list.has(word))
      )
      .map((to) => `${from}>${to}`)
  );
}

// HAUS, MAUS and LAUS are the only words of four letters, and H, M and L
// occur nowhere else. Places for four letters come in pairs or fours, so a
// grid that has them holds some of the three words but never all, and the
// letter of a missing one is exchangeable. Such a grid must not come out.
const WITHOUT_HML = WORDS.filter(
  (word) => word.length !== 4 && !/[HML]/.test(word)
);
const HAUS_MAUS_LAUS = [...WITHOUT_HML, "HAUS", "MAUS", "LAUS"];

const SEEDS = Array.from({ length: 200 }, (_, seed) => seed);
const TARGETED_SEEDS = SEEDS.slice(0, 50);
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

  it("fills the grid from a list that also holds words longer than a row", () => {
    // Without further black cells a full row would need one of these.
    const long = WORDS.slice(0, 500).map((word) => word + word + word);
    const list = new Set([...WORDS, ...long]);
    for (const seed of SEEDS.slice(0, 20)) {
      const { grid } = generate(seed, SIZE, [...list]);
      for (const word of wordsOf(grid)) expect(list.has(word), word).toBe(true);
    }
  });

  it("places words of up to ten letters and none longer", () => {
    const list = loadWortliste("words/pokemon-attacken.txt");
    const lengths = wordsOf(generate(1, SIZE, list).grid).map(
      (word) => word.length
    );
    expect(Math.max(...lengths)).toBeGreaterThan(7);
    expect(Math.max(...lengths)).toBeLessThanOrEqual(10);
  });

  it("fills the grid from a list that holds long words only", () => {
    // ABABABABA, ACACACACA and so on: any ten of them cross at the A.
    const nine = [..."BCDEFGHIJK"].map(
      (letter) => `A${letter}`.repeat(4) + "A"
    );
    expect(wordsOf(generate(1, 9, nine).grid).sort()).toEqual(nine);
  });

  it("gives up with a message that also holds when every grid was ambiguous", () => {
    // The four words ring the 3×3 grid, and AXC stands in for ABC in any
    // fill, so B and X are always exchangeable.
    const ring = ["ABC", "ADE", "CFG", "EHG", "AXC"];
    expect(() => generate(1, 3, ring)).toThrow(
      /Nach 250 Versuchen .* nicht füllen oder nicht eindeutig lösen/
    );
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

  it("leaves no number that could stand for an unused letter as well", () => {
    for (const { grid } of PUZZLES) {
      expect(exchangeable(grid, WORD_SET)).toEqual([]);
    }
  });

  it("leaves no exchangeable letter when the list holds HAUS, MAUS and LAUS", () => {
    const list = new Set(HAUS_MAUS_LAUS);
    for (const seed of TARGETED_SEEDS) {
      const { grid } = generate(seed, 9, HAUS_MAUS_LAUS);
      expect(exchangeable(grid, list), `seed ${seed}`).toEqual([]);
    }
  });

  it("judges ambiguity by the whole list, not only by the words it may place", () => {
    const list = new Set(HAUS_MAUS_LAUS);
    // LAUS is withheld, as a word used earlier in the Heft would be.
    const placeable = [...WITHOUT_HML, "HAUS", "MAUS"];
    for (const seed of TARGETED_SEEDS) {
      const { grid } = generate(seed, 9, placeable, undefined, HAUS_MAUS_LAUS);
      expect(exchangeable(grid, list), `seed ${seed}`).toEqual([]);
    }
  });

  it("gives the same puzzle for the same seed and another for another", () => {
    expect(generate(42)).toEqual(generate(42));
    expect(generate(42)).not.toEqual(generate(43));
  });

  it("gives up with a clear message when the list cannot fill any grid", () => {
    expect(() => generate(1, SIZE, ["APFEL", "BIRNE", "KIRSCHE"])).toThrow(
      "Nach 250 Versuchen ist kein Zahlenkreuzworträtsel entstanden"
    );
  });

  it("gives up after the asked number of attempts", () => {
    expect(() =>
      generateZahlenkreuzwort({
        words: ["APFEL", "BIRNE", "KIRSCHE"],
        dictionary: ["APFEL", "BIRNE", "KIRSCHE"],
        size: SIZE,
        attempts: 3,
        rng: createRng(1),
      })
    ).toThrow("Nach 3 Versuchen ist kein Zahlenkreuzworträtsel entstanden");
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

  describe("Startwort", () => {
    const STUFEN: Stufe[] = ["leicht", "mittel", "schwer"];
    // Distance of a letter count to the range a Stufe asks for.
    const ABSTAND: Record<Stufe, (n: number) => number> = {
      leicht: (n) => Math.max(0, 6 - n),
      mittel: (n) => Math.max(0, 4 - n, n - 5),
      schwer: (n) => Math.abs(n - 3),
    };
    const puzzles = Object.fromEntries(
      STUFEN.map((stufe) => [
        stufe,
        SEEDS.slice(0, 25).map((seed) => generate(seed, SIZE, WORDS, stufe)),
      ])
    ) as Record<Stufe, Zahlenkreuzwort[]>;

    it("is a word of the grid and lies where the grid has it", () => {
      for (const stufe of STUFEN) {
        for (const { grid, placements, startwort } of puzzles[stufe]) {
          expect(placements).toContainEqual(startwort);
          for (const [i, [row, col]] of cellsOf(startwort).entries()) {
            expect(grid[row][col]).toBe(startwort.word[i]);
          }
        }
      }
    });

    it("has the letter count of the Stufe, or the nearest the grid offers", () => {
      for (const stufe of STUFEN) {
        for (const { placements, startwort } of puzzles[stufe]) {
          const best = Math.min(
            ...placements.map(({ word }) => ABSTAND[stufe](distinct(word)))
          );
          expect(ABSTAND[stufe](distinct(startwort.word))).toBe(best);
        }
      }
    });

    it("hits the range of the Stufe in most grids", () => {
      for (const stufe of STUFEN) {
        const hits = puzzles[stufe].filter(
          ({ startwort }) => ABSTAND[stufe](distinct(startwort.word)) === 0
        );
        expect(hits.length).toBeGreaterThan(20);
      }
    });

    it("falls back to the nearest word when none fits the Stufe", () => {
      const short = WORDS.filter((word) => word.length <= 5);
      const { startwort, placements } = generate(5, SIZE, short, "leicht");
      const most = Math.max(...placements.map(({ word }) => distinct(word)));
      expect(most).toBeLessThan(6);
      expect(distinct(startwort.word)).toBe(most);
    });

    it("defaults to mittel", () => {
      expect(generate(9).stufe).toBe("mittel");
      expect(puzzles.leicht[0].stufe).toBe("leicht");
    });
  });
});
