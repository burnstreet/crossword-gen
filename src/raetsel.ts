import type { Raetsel } from "./heft";
import { generateWortsuche } from "./wortsuche";
import { generateZahlenkreuzwort, type Stufe } from "./zahlenkreuzwort";
import type { Rng } from "./zufall";

export type RaetselOptions = {
  /** How many puzzles of each type the Heft gets. */
  wortsuche: number;
  zahlen: number;
  wortsucheGroesse: number;
  wortsucheWoerter: number;
  zahlenGroesse: number;
  stufe: Stufe;
  /** Patterns tried per Zahlenkreuzworträtsel; the generator's default when absent. */
  versuche?: number;
};

/**
 * The puzzles of a Heft in their order: the types alternate, Wortsuche first,
 * and once one type is used up the rest of the other follows. A word used in
 * one puzzle stays out of all later ones, whatever their type.
 */
export function generateRaetsel(
  options: RaetselOptions,
  words: readonly string[],
  rng: Rng
): Raetsel[] {
  let unused = words;
  const generate: Record<Raetsel["type"], () => Raetsel> = {
    wortsuche: () => ({
      type: "wortsuche",
      ...generateWortsuche({
        words: unused,
        size: options.wortsucheGroesse,
        wordCount: options.wortsucheWoerter,
        rng,
      }),
    }),
    zahlen: () => ({
      type: "zahlen",
      ...generateZahlenkreuzwort({
        words: unused,
        dictionary: words,
        size: options.zahlenGroesse,
        stufe: options.stufe,
        attempts: options.versuche,
        rng,
      }),
    }),
  };
  const raetsel: Raetsel[] = [];
  for (let i = 0; i < Math.max(options.wortsuche, options.zahlen); i++) {
    for (const type of ["wortsuche", "zahlen"] as const) {
      if (i >= options[type]) continue;
      const puzzle = generate[type]();
      // A Zahlenkreuzworträtsel without words never comes out of its generator.
      if (puzzle.placements.length === 0) {
        throw new Error(
          `Die Wortliste reicht nicht für ${options.wortsuche} Wortsuchen: Wortsuche ${i + 1} hätte kein einziges Wort. Es wurde kein Heft geschrieben.`
        );
      }
      const used = new Set(puzzle.placements.map(({ word }) => word));
      unused = unused.filter((word) => !used.has(word));
      raetsel.push(puzzle);
    }
  }
  return raetsel;
}
