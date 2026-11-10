import { describe, expect, it } from "vitest";
import { generateRaetsel, type RaetselOptions } from "../src/raetsel";
import { loadWortliste } from "../src/wortliste";
import { createRng } from "../src/zufall";

const WORDS = loadWortliste("words/mittel.txt");

function generate(
  options: Partial<RaetselOptions>,
  words: readonly string[] = WORDS,
  seed = 7
) {
  return generateRaetsel(
    {
      wortsuche: 0,
      zahlen: 0,
      wortsucheGroesse: 20,
      wortsucheWoerter: 12,
      zahlenGroesse: 9,
      stufe: "mittel",
      ...options,
    },
    words,
    createRng(seed)
  );
}

const types = (options: Partial<RaetselOptions>) =>
  generate(options).map((puzzle) => puzzle.type);

describe("generateRaetsel", () => {
  it("alternates the types, Wortsuche first", () => {
    expect(types({ wortsuche: 2, zahlen: 2 })).toEqual([
      "wortsuche",
      "zahlen",
      "wortsuche",
      "zahlen",
    ]);
  });

  it("lets the rest of one type follow once the other is used up", () => {
    expect(types({ wortsuche: 3, zahlen: 1 })).toEqual([
      "wortsuche",
      "zahlen",
      "wortsuche",
      "wortsuche",
    ]);
    expect(types({ wortsuche: 1, zahlen: 3 })).toEqual([
      "wortsuche",
      "zahlen",
      "zahlen",
      "zahlen",
    ]);
  });

  it("passes sizes, word count and Stufe on to the puzzles", () => {
    const [wortsuche, zahlen] = generate({
      wortsuche: 1,
      zahlen: 1,
      wortsucheGroesse: 10,
      wortsucheWoerter: 5,
      zahlenGroesse: 5,
      stufe: "schwer",
    });
    expect(wortsuche.grid).toHaveLength(10);
    expect(wortsuche.placements).toHaveLength(5);
    expect(zahlen.grid).toHaveLength(5);
    expect(zahlen).toMatchObject({ stufe: "schwer" });
  });

  it("uses no word in two puzzles, whatever their type", () => {
    for (const seed of [1, 2, 3]) {
      const used = generate({ wortsuche: 3, zahlen: 3 }, WORDS, seed).flatMap(
        (puzzle) => puzzle.placements.map(({ word }) => word)
      );
      expect(new Set(used).size).toBe(used.length);
    }
  });

  it("withholds the words of a Wortsuche from a Zahlenkreuzworträtsel", () => {
    // The six words fill a 5×5 grid only together.
    const six = ["FLOSS", "FISCH", "ORGAN", "SONNE", "SÄGEN", "HENNE"];
    const options = { zahlen: 1, zahlenGroesse: 5 };
    expect(generate(options, six)).toHaveLength(1);
    expect(() =>
      generate({ ...options, wortsuche: 1, wortsucheWoerter: 1 }, six)
    ).toThrow("nicht füllen");
  });

  // Four of these words ring a 3×3 grid. Two rings without a common word
  // exist: one with ABC, one with AYC, and in the second of them B or Y could
  // stand for the other only because of the word the first one used.
  const RINGS = ["ABC", "ADX", "CFG", "XYG", "AYC", "AJK", "CLM", "KNM"];

  it("judges ambiguity against the words earlier puzzles used as well", () => {
    expect(generate({ zahlen: 1, zahlenGroesse: 3 }, RINGS)).toHaveLength(1);
    expect(() => generate({ zahlen: 2, zahlenGroesse: 3 }, RINGS)).toThrow(
      "nicht eindeutig"
    );
  });

  it("refuses a puzzle that would have no word at all", () => {
    // Twelve words of five letters: the first Wortsuche takes them all.
    const twelve = [..."ABCDEFGHIJKL"].map((letter) => `${letter}XQXQ`);
    expect(() => generate({ wortsuche: 2 }, twelve)).toThrow(
      "reicht nicht für 2 Wortsuchen: Wortsuche 2 hätte kein einziges Wort"
    );
  });
});
