// Measures the Zahlenkreuzwort generator on a word list: failed seeds, attempts used, time per
// puzzle, black cells and word lengths.
//   ts-node scripts/zahlen-messung.ts <wordlist> <seeds> <size>
import { loadWortliste } from "../src/wortliste";
import { generateZahlenkreuzwort } from "../src/zahlenkreuzwort";
import { createRng } from "../src/zufall";

const [list, seedsArg, sizeArg] = process.argv.slice(2);
const seeds = Number(seedsArg);
const size = Number(sizeArg);
const words = loadWortliste(list);

const mean = (values: number[]) =>
  values.reduce((a, b) => a + b, 0) / values.length;

const times: number[] = [];
const attempts: number[] = [];
const black: number[] = [];
const blocks: number[] = [];
const wordsPerLength: Record<number, number> = {};
let failures = 0;

/** Cell count of the largest group of black cells joined along their edges. */
function largestBlackBlock(grid: (string | null)[][]): number {
  const seen = new Set<string>();
  const spread = (row: number, col: number): number => {
    if (grid[row]?.[col] !== null || seen.has(`${row},${col}`)) return 0;
    seen.add(`${row},${col}`);
    return (
      1 +
      spread(row - 1, col) +
      spread(row + 1, col) +
      spread(row, col - 1) +
      spread(row, col + 1)
    );
  };
  return Math.max(
    ...grid.flatMap((line, row) => line.map((_, col) => spread(row, col)))
  );
}

for (let seed = 1; seed <= seeds; seed++) {
  const start = performance.now();
  try {
    const puzzle = generateZahlenkreuzwort({
      words,
      dictionary: words,
      size,
      rng: createRng(seed),
    });
    attempts.push(puzzle.attempts);
    black.push(puzzle.grid.flat().filter((letter) => letter === null).length);
    blocks.push(largestBlackBlock(puzzle.grid));
    for (const { word } of puzzle.placements) {
      wordsPerLength[word.length] = (wordsPerLength[word.length] ?? 0) + 1;
    }
  } catch {
    failures++;
  }
  times.push(performance.now() - start);
}
times.sort((a, b) => a - b);
const round = (value: number) => Math.round(value * 100) / 100;
console.log(
  JSON.stringify({
    list,
    words: words.length,
    size,
    seeds,
    failures,
    medianMs: Math.round(times[Math.floor(seeds / 2)]),
    maxMs: Math.round(times[seeds - 1]),
    attemptsMean: round(mean(attempts)),
    attemptsMax: Math.max(...attempts),
    blackMean: round(mean(black)),
    blackMin: Math.min(...black),
    blackMax: Math.max(...black),
    largestBlockMean: round(mean(blocks)),
    largestBlockMax: Math.max(...blocks),
    // Words of each length in an average puzzle.
    wordsPerLength: Object.fromEntries(
      Object.entries(wordsPerLength).map(([length, count]) => [
        length,
        round(count / attempts.length),
      ])
    ),
  })
);
