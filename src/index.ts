import { writeFileSync } from "node:fs";
import { Command } from "commander";
import { renderHeft, type Raetsel } from "./heft";
import { loadWortliste } from "./wortliste";
import { generateWortsuche } from "./wortsuche";
import { createRng } from "./zufall";

const program = new Command()
  .name("raetselheft")
  .description("Erzeugt ein Rätselheft als eigenständige HTML-Datei")
  .option("--wortsuche <n>", "Anzahl Wortsuchen", Number, 0)
  .requiredOption("--seed <n>", "Seed", Number)
  .requiredOption("--words <pfad>", "Wortliste")
  .option("--out <pfad>", "Ausgabedatei", "heft.html")
  .parse();

const options = program.opts<{
  wortsuche: number;
  seed: number;
  words: string;
  out: string;
}>();

const rng = createRng(options.seed);
const words = loadWortliste(options.words);
const raetsel: Raetsel[] = [];
// No word is hidden in two Wortsuchen of the same Heft.
let unused = words;
for (let i = 0; i < options.wortsuche; i++) {
  const wortsuche = generateWortsuche({
    words: unused,
    size: 20,
    wordCount: 12,
    rng,
  });
  const used = new Set(wortsuche.placements.map((placement) => placement.word));
  unused = unused.filter((word) => !used.has(word));
  raetsel.push({ type: "wortsuche", ...wortsuche });
}

writeFileSync(options.out, renderHeft(raetsel));
