// Derives words/mittel.txt from the Wiktionary lemma list (words/wiktionary-lemmata.txt, see words/QUELLE.md).
import { writeFileSync } from "node:fs";
import { loadWortliste } from "../src/wortliste";

const mittel = loadWortliste("words/wiktionary-lemmata.txt")
  .filter((wort) => wort.length >= 3 && wort.length <= 7)
  .sort();
writeFileSync("words/mittel.txt", mittel.join("\n") + "\n");
