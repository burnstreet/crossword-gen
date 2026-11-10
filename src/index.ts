import { writeFileSync } from "node:fs";
import path from "node:path";
import { Command } from "commander";
import { renderHeft, type Raetsel } from "./heft";
import { pruefeOptionen } from "./optionen";
import { loadWortliste } from "./wortliste";
import { generateWortsuche } from "./wortsuche";
import { generateZahlenkreuzwort, type Stufe } from "./zahlenkreuzwort";
import { createRng } from "./zufall";

const program = new Command()
  .name("raetselheft")
  .description("Erzeugt ein Rätselheft als eigenständige HTML-Datei")
  .option("--wortsuche <n>", "Anzahl Wortsuchen", "0")
  .option("--zahlen <n>", "Anzahl Zahlenkreuzworträtsel", "0")
  .option(
    "--zahlen-groesse <n>",
    "Kantenlänge Zahlenkreuzworträtsel (ungerade)",
    "13"
  )
  .option(
    "--schwierigkeit <stufe>",
    "Stufe: leicht, mittel oder schwer",
    "mittel"
  )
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
  zahlen: string;
  zahlenGroesse: string;
  schwierigkeit: Stufe;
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
const raetsel: Raetsel[] = [];
// No word is hidden in two Wortsuchen of the same Heft.
let unused = words;
for (let i = 0; i < Number(options.wortsuche); i++) {
  const wortsuche = generateWortsuche({
    words: unused,
    size: Number(options.wortsucheGroesse),
    wordCount: Number(options.wortsucheWoerter),
    rng,
  });
  if (wortsuche.placements.length === 0) {
    console.error(
      `Die Wortliste reicht nicht für ${options.wortsuche} Wortsuchen: Wortsuche ${i + 1} hätte kein einziges Wort. Es wurde kein Heft geschrieben.`
    );
    process.exit(1);
  }
  const used = new Set(wortsuche.placements.map((placement) => placement.word));
  unused = unused.filter((word) => !used.has(word));
  raetsel.push({ type: "wortsuche", ...wortsuche });
}

try {
  for (let i = 0; i < Number(options.zahlen); i++) {
    raetsel.push({
      type: "zahlen",
      ...generateZahlenkreuzwort({
        words,
        size: Number(options.zahlenGroesse),
        stufe: options.schwierigkeit,
        rng,
      }),
    });
  }
} catch (fehler) {
  console.error((fehler as Error).message);
  process.exit(1);
}

writeFileSync(options.out, renderHeft(raetsel));
