// Derives words/mittel.txt from the Wiktionary base forms with corpus counts (words/wiktionary-lemmata.tsv, see
// words/QUELLE.md and docs/wortlisten-befund.md): 3 to 7 letters, and a base form must occur at least `min` times in
// the corpus.
//   ts-node scripts/mittelliste.ts [min] [out]
import { readFileSync, writeFileSync } from "node:fs";
import { normalisiere } from "../src/wortliste";

const MIN_STANDARD = 50;

const [minArg, out] = process.argv.slice(2);
const min = Number(minArg ?? MIN_STANDARD);
if (Number.isNaN(min)) throw new Error(`Ungültige Mindestanzahl: ${minArg}`);
const zeilen = readFileSync("words/wiktionary-lemmata.tsv", "utf8")
  .split(/\r?\n/)
  .filter((zeile) => Number(zeile.split("\t")[1]) >= min)
  .map((zeile) => zeile.split("\t")[0]);
const mittel = normalisiere(zeilen)
  .filter((wort) => wort.length >= 3 && wort.length <= 7)
  .sort();
writeFileSync(out ?? "words/mittel.txt", mittel.join("\n") + "\n");
console.log(`min=${min}: ${mittel.length} Wörter`);
