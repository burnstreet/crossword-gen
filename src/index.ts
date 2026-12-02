import { writeFileSync } from "node:fs";
import path from "node:path";
import { Command } from "commander";
import { renderHeft } from "./heft";
import { pruefeOptionen } from "./optionen";
import { generateRaetsel } from "./raetsel";
import { loadWortliste } from "./wortliste";
import {
  STANDARD_STUFE,
  STANDARD_VERSUCHE,
  type Stufe,
} from "./zahlenkreuzwort";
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
    STANDARD_STUFE
  )
  .option("--wortsuche-groesse <n>", "Kantenlänge der Wortsuche", "20")
  .option("--wortsuche-woerter <n>", "Wörter pro Wortsuche", "12")
  .option(
    "--versuche <n>",
    "Muster-Versuche je Zahlenkreuzworträtsel",
    String(STANDARD_VERSUCHE)
  )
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
  versuche: string;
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

let heft: string;
try {
  const raetsel = generateRaetsel(
    {
      wortsuche: Number(options.wortsuche),
      zahlen: Number(options.zahlen),
      wortsucheGroesse: Number(options.wortsucheGroesse),
      wortsucheWoerter: Number(options.wortsucheWoerter),
      zahlenGroesse: Number(options.zahlenGroesse),
      stufe: options.schwierigkeit,
      versuche: Number(options.versuche),
    },
    loadWortliste(options.words),
    createRng(seed)
  );
  heft = renderHeft(raetsel);
} catch (error) {
  console.error((error as Error).message);
  process.exit(1);
}
try {
  writeFileSync(options.out, heft);
} catch {
  console.error(
    `Die Ausgabedatei ${options.out} ließ sich nicht schreiben. Gibt es den Ordner, und ist er beschreibbar?`
  );
  process.exit(1);
}
