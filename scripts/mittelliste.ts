// One-off: derives words/mittel.txt (3 to 7 letters) from the full word list.
import { writeFileSync } from "node:fs";
import { loadWortliste } from "../src/wortliste";

const mittel = loadWortliste(
  "words/word_list_german_uppercase_spell_checked.txt"
)
  .filter((wort) => wort.length >= 3 && wort.length <= 7)
  .sort();
writeFileSync("words/mittel.txt", mittel.join("\n") + "\n");
console.log(mittel.length);
