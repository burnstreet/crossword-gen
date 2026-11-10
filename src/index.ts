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
const raetsel: Raetsel[] = Array.from({ length: options.wortsuche }, () => ({
  type: "wortsuche",
  ...generateWortsuche({ words, size: 20, wordCount: 12, rng }),
}));

writeFileSync(options.out, renderHeft(raetsel));
