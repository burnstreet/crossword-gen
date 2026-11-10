import { writeFileSync } from "node:fs";
import { Command } from "commander";
import { renderHeft, type Raetsel } from "./heft";
import { pruefeOptionen } from "./optionen";
import { loadWortliste } from "./wortliste";
import { generateWortsuche } from "./wortsuche";
import { createRng } from "./zufall";

const program = new Command()
  .name("raetselheft")
  .description("Erzeugt ein Rätselheft als eigenständige HTML-Datei")
  .option("--wortsuche <n>", "Anzahl Wortsuchen", Number, 0)
  .option("--seed <n>", "Seed (ohne Angabe wird einer gewürfelt)", Number)
  .requiredOption("--words <pfad>", "Wortliste")
  .option("--out <pfad>", "Ausgabedatei", "heft.html")
  .parse();

const options = program.opts<{
  wortsuche: number;
  seed?: number;
  words: string;
  out: string;
}>();

const fehler = pruefeOptionen(options);
if (fehler) {
  console.error(fehler);
  process.exit(1);
}

// The only use of the runtime's own randomness: a missing seed.
const seed = options.seed ?? Math.floor(Math.random() * 2 ** 32);
if (options.seed === undefined) console.log(`Seed: ${seed}`);

const rng = createRng(seed);
const words = loadWortliste(options.words);
const raetsel: Raetsel[] = Array.from({ length: options.wortsuche }, () => ({
  type: "wortsuche",
  ...generateWortsuche({ words, size: 20, wordCount: 12, rng }),
}));

writeFileSync(options.out, renderHeft(raetsel));
