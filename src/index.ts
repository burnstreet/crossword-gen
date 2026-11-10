import { writeFileSync } from "node:fs";
import path from "node:path";
import { Command } from "commander";
import { renderHeft, type Raetsel } from "./heft";
import { pruefeOptionen } from "./optionen";
import { loadWortliste } from "./wortliste";
import { generateWortsuche } from "./wortsuche";
import { createRng } from "./zufall";

const program = new Command()
  .name("raetselheft")
  .description("Erzeugt ein Rätselheft als eigenständige HTML-Datei")
  .option("--wortsuche <n>", "Anzahl Wortsuchen", "0")
  .option("--wortsuche-groesse <n>", "Kantenlänge der Wortsuche", "20")
  .option("--wortsuche-woerter <n>", "Wörter pro Wortsuche", "12")
  .option("--seed <n>", "Seed (ohne Angabe wird einer gewürfelt)")
  .option(
    "--words <pfad>",
    "Wortliste",
    path.join(__dirname, "../words/mittel.txt")
  )
  .option("--out <pfad>", "Ausgabedatei", "heft.html")
  .parse();

// Numbers stay strings until pruefeOptionen has accepted them.
const options = program.opts<{
  wortsuche: string;
  wortsucheGroesse: string;
  wortsucheWoerter: string;
  seed?: string;
  words: string;
  out: string;
}>();

const fehler = pruefeOptionen(options);
if (fehler) {
  console.error(fehler);
  process.exit(1);
}

// No seed given: pick a random one.
const seed =
  options.seed === undefined
    ? Math.floor(Math.random() * 2 ** 32)
    : Number(options.seed);
if (options.seed === undefined) console.log(`Seed: ${seed}`);

const rng = createRng(seed);
let words: string[];
try {
  words = loadWortliste(options.words);
} catch (fehler) {
  console.error((fehler as Error).message);
  process.exit(1);
}
const raetsel: Raetsel[] = Array.from(
  { length: Number(options.wortsuche) },
  () => ({
    type: "wortsuche",
    ...generateWortsuche({
      words,
      size: Number(options.wortsucheGroesse),
      wordCount: Number(options.wortsucheWoerter),
      rng,
    }),
  })
);

writeFileSync(options.out, renderHeft(raetsel));
