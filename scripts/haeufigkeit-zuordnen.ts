// Attaches corpus counts to the Wiktionary base forms.
//   ts-node scripts/haeufigkeit-zuordnen.ts <lemmata.txt> <de_full.txt> <out.tsv>
// <de_full.txt> is the FrequencyWords list ("word count" per line, lower case). A base form gets the count of its
// lower-case spelling; base forms that never occur are left out. Output: "Lemma<TAB>count", sorted by lemma.
import { readFileSync, writeFileSync } from "node:fs";

const [lemmataPath, frequencyPath, outPath] = process.argv.slice(2);
const counts = new Map<string, number>();
for (const line of readFileSync(frequencyPath, "utf8").split(/\r?\n/)) {
  const [word, count] = line.split(" ");
  if (word && count) counts.set(word, Number(count));
}
const rows: string[] = [];
for (const lemma of readFileSync(lemmataPath, "utf8").split(/\r?\n/)) {
  const count = counts.get(lemma.toLowerCase());
  if (lemma && count) rows.push(`${lemma}\t${count}`);
}
writeFileSync(outPath, rows.sort().join("\n") + "\n");
console.log(`lemmas with count: ${rows.length}`);
