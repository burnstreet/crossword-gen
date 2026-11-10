// Measures the Zahlenkreuzwort generator on a word list: failures, attempts used and time per puzzle.
//   ts-node scripts/zahlen-messung.ts <wordlist> <seeds> <size> [generatorModule]
// The generator module defaults to ../src/zahlenkreuzwort. A copy that sets globalThis.__attempts
// to the number of attempts it used makes the attempt statistics available.
import { loadWortliste } from "../src/wortliste";
import { createRng } from "../src/zufall";

const [list, seedsArg, sizeArg, moduleArg] = process.argv.slice(2);
const seeds = Number(seedsArg);
const size = Number(sizeArg);
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { generateZahlenkreuzwort } = require(
  moduleArg ?? "../src/zahlenkreuzwort"
);
const words = loadWortliste(list);

const times: number[] = [];
const attempts: number[] = [];
let failures = 0;
for (let seed = 1; seed <= seeds; seed++) {
  const start = performance.now();
  try {
    generateZahlenkreuzwort({
      words,
      dictionary: words,
      size,
      rng: createRng(seed),
    });
  } catch {
    failures++;
  }
  times.push(performance.now() - start);
  const used = (globalThis as { __attempts?: number }).__attempts;
  if (used !== undefined) attempts.push(used);
}
times.sort((a, b) => a - b);
attempts.sort((a, b) => a - b);
console.log(
  JSON.stringify({
    list,
    words: words.length,
    size,
    seeds,
    failures,
    medianMs: Math.round(times[Math.floor(seeds / 2)]),
    maxMs: Math.round(times[seeds - 1]),
    attemptsMean: attempts.length
      ? attempts.reduce((a, b) => a + b, 0) / attempts.length
      : null,
    attemptsMax: attempts.length ? attempts[attempts.length - 1] : null,
  })
);
