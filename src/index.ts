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
// Types alternate, Wortsuche first; once one type is used up the other follows.
const reihenfolge: ("wortsuche" | "zahlen")[] = [];
for (
  let i = 0;
  i < Math.max(Number(options.wortsuche), Number(options.zahlen));
  i++
) {
  if (i < Number(options.wortsuche)) reihenfolge.push("wortsuche");
  if (i < Number(options.zahlen)) reihenfolge.push("zahlen");
}
// A word used in one puzzle stays out of all later ones, whatever their type.
let unused = words;
let wortsuchen = 0;
try {
  for (const type of reihenfolge) {
    const puzzle: Raetsel =
      type === "wortsuche"
        ? {
            type,
            ...generateWortsuche({
              words: unused,
              size: Number(options.wortsucheGroesse),
              wordCount: Number(options.wortsucheWoerter),
              rng,
            }),
          }
        : {
            type,
            ...generateZahlenkreuzwort({
              words: unused,
              dictionary: words,
              size: Number(options.zahlenGroesse),
              stufe: options.schwierigkeit,
              rng,
            }),
          };
    if (type === "wortsuche") wortsuchen++;
    if (type === "wortsuche" && puzzle.placements.length === 0) {
      console.error(
        `Die Wortliste reicht nicht für ${options.wortsuche} Wortsuchen: Wortsuche ${wortsuchen} hätte kein einziges Wort. Es wurde kein Heft geschrieben.`
      );
      process.exit(1);
    }
    const used = new Set(puzzle.placements.map((placement) => placement.word));
    unused = unused.filter((word) => !used.has(word));
    raetsel.push(puzzle);
  }
} catch (fehler) {
  console.error((fehler as Error).message);
  process.exit(1);
}
const heft = renderHeft(raetsel);
try {
  writeFileSync(options.out, heft);
} catch {
  console.error(
    `Die Ausgabedatei ${options.out} ließ sich nicht schreiben. Gibt es den Ordner, und ist er beschreibbar?`
  );
  process.exit(1);
}
