// Measures candidate German word lists for docs/wortlisten-befund.md.
//
//   ts-node scripts/wortlisten-befund.ts stats <downloadDir> <outDir>
//     Prints sizes, counts per length and umlaut/ss handling per candidate and writes
//     a seeded sample of 100 words (3 to 7 letters) per candidate to <outDir>/<name>.tsv.
//   ts-node scripts/wortlisten-befund.ts labels <dir-with-labelled-tsv>
//     Counts the labels (G, F, E, S) in the labelled sample files.
//
// <downloadDir> holds the untrusted downloads and stays outside the repo.
import {
  existsSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { loadWortliste } from "../src/wortliste";

const SEED = 10;
const SAMPLE_SIZE = 100;

function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Minimal CSV line split with double-quoted fields; only the first fields are needed. */
function csvFields(line: string): string[] {
  const fields: string[] = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (quoted) {
      if (c === '"' && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else if (c === '"') quoted = false;
      else cur += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") {
      fields.push(cur);
      cur = "";
    } else cur += c;
  }
  fields.push(cur);
  return fields;
}

const NOT_A_PLAIN_NOUN =
  /Toponym|Vorname|Nachname|Eigenname|name|Abk|Buchstabe|Symbol|Affix|Gebundenes|Zahl/;

/** Raw entries of a candidate as the word list a user would feed to the generator. */
type Extractor = (dir: string) => string[];

const lines =
  (file: string): Extractor =>
  (dir) =>
    readFileSync(join(dir, file), "utf8").split(/\r?\n/);

const nouns =
  (onlyPlain: boolean): Extractor =>
  (dir) => {
    const rows = readFileSync(join(dir, "nouns", "nouns.csv"), "utf8")
      .split(/\r?\n/)
      .slice(1)
      .filter((l) => l !== "");
    const out: string[] = [];
    for (const row of rows) {
      const [lemma, pos] = csvFields(row);
      if (onlyPlain && NOT_A_PLAIN_NOUN.test(pos)) continue;
      out.push(lemma);
    }
    return out;
  };

/** Hunspell .dic: ISO-8859-1, first line is a count, stems before the slash. */
const hunspellStems: Extractor = (dir) =>
  readFileSync(join(dir, "frami", "de_DE_frami.dic"))
    .toString("latin1")
    .split(/\r?\n/)
    .slice(1)
    .filter((l) => !l.startsWith("#"))
    .map((l) => l.split("/")[0]);

const CANDIDATES: Record<string, Extractor> = {
  "enz-words": lines("enz/words"),
  "nouns-alle": nouns(false),
  "nouns-ohne-namen": nouns(true),
  "frami-staemme": hunspellStems,
  "dewikt-lemmata": lines("dewikt/lemmata.txt"),
};

/** Normalises through the same loader the generator uses, via a temp file in the out dir. */
function normalise(entries: string[], tmp: string): string[] {
  writeFileSync(tmp, entries.join("\n"));
  try {
    return loadWortliste(tmp);
  } finally {
    rmSync(tmp);
  }
}

function sample(words: string[]): string[] {
  const rnd = mulberry32(SEED);
  const pool = [...words].sort();
  for (let i = 0; i < SAMPLE_SIZE; i++) {
    const j = i + Math.floor(rnd() * (pool.length - i));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, SAMPLE_SIZE);
}

function report(name: string, entries: string[], outDir: string): string[] {
  const words = normalise(entries, join(outDir, `${name}.normalised.tmp`));
  const perLength = Array.from({ length: 10 }, (_, i) => i + 3).map(
    (n) => words.filter((w) => w.length === n).length
  );
  const mittel = words.filter((w) => w.length >= 3 && w.length <= 7);
  const umlaute = entries.filter((e) => /[äöüÄÖÜ]/.test(e)).length;
  const eszett = entries.filter((e) => e.includes("ß")).length;
  console.log(
    JSON.stringify({
      name,
      rawEntries: entries.length,
      normalised: words.length,
      perLength3to12: perLength,
      mittel3to7: mittel.length,
      rawWithUmlaut: umlaute,
      rawWithEszett: eszett,
      normalisedWithUmlaut: words.filter((w) => /[ÄÖÜ]/.test(w)).length,
    })
  );
  return mittel;
}

function main() {
  const [cmd, a, b] = process.argv.slice(2);
  if (cmd === "stats") {
    const outDir = b;
    const all: Record<string, string[]> = {
      "alt-mittel": report(
        "alt-voll",
        readFileSync(
          "words/word_list_german_uppercase_spell_checked.txt",
          "utf8"
        ).split(/\r?\n/),
        outDir
      ),
    };
    for (const [name, extract] of Object.entries(CANDIDATES)) {
      all[name] = report(name, extract(a), outDir);
    }
    for (const [name, mittel] of Object.entries(all)) {
      const file = join(outDir, `${name}.tsv`);
      if (existsSync(file))
        throw new Error(`${file} exists, use an empty outDir`);
      const rows = sample(mittel).map((w) => `${w}\t`);
      writeFileSync(file, rows.join("\n") + "\n");
    }
  } else if (cmd === "labels") {
    for (const f of readdirSync(a)
      .filter((f) => f.endsWith(".tsv"))
      .sort()) {
      const counts: Record<string, number> = { G: 0, F: 0, E: 0, S: 0 };
      const rows = readFileSync(join(a, f), "utf8")
        .split("\n")
        .filter((l) => l !== "");
      for (const row of rows) {
        const label = row.split("\t")[1];
        if (!(label in counts))
          throw new Error(`${f}: missing label in "${row}"`);
        counts[label]++;
      }
      console.log(f, rows.length, JSON.stringify(counts));
    }
  } else {
    console.error("usage: stats <downloadDir> <outDir> | labels <dir>");
    process.exit(1);
  }
}

main();
