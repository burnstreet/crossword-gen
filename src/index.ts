import { writeFileSync } from "node:fs";
import path from "node:path";
import { Command } from "commander";
import { renderHeft, type Raetsel } from "./heft";
import { loadWortliste } from "./wortliste";
import { generateWortsuche } from "./wortsuche";
import { createRng } from "./zufall";

const program = new Command()
  .name("raetselheft")
  .description("Erzeugt ein Rätselheft als eigenständige HTML-Datei")
  .option("--wortsuche <n>", "Anzahl Wortsuchen", Number, 0)
  .option("--wortsuche-groesse <n>", "Kantenlänge der Wortsuche", Number, 20)
  .option("--wortsuche-woerter <n>", "Wörter pro Wortsuche", Number, 12)
  .requiredOption("--seed <n>", "Seed", Number)
  .option(
    "--words <pfad>",
    "Wortliste",
    path.join(__dirname, "../words/mittel.txt")
  )
  .option("--out <pfad>", "Ausgabedatei", "heft.html")
  .parse();

const options = program.opts<{
  wortsuche: number;
  wortsucheGroesse: number;
  wortsucheWoerter: number;
  seed: number;
  words: string;
  out: string;
}>();

const rng = createRng(options.seed);
let words: string[];
try {
  words = loadWortliste(options.words);
} catch (fehler) {
  console.error((fehler as Error).message);
  process.exit(1);
}
const raetsel: Raetsel[] = Array.from({ length: options.wortsuche }, () => ({
  type: "wortsuche",
  ...generateWortsuche({
    words,
    size: options.wortsucheGroesse,
    wordCount: options.wortsucheWoerter,
    rng,
  }),
}));

writeFileSync(options.out, renderHeft(raetsel));
