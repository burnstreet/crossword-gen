import { readFileSync } from "node:fs";

/** Fewest usable words a Heft can be built from (one Wortsuche holds 12). */
const MINDESTANZAHL = 12;

/**
 * Reads a word list: one word per line. Words are upper-cased (ß becomes SS);
 * duplicates, blank lines and entries with characters outside A-Z and ÄÖÜ are dropped.
 */
export function loadWortliste(path: string): string[] {
  let text: string;
  try {
    text = readFileSync(path, "utf8");
  } catch {
    throw new Error(`Wortliste nicht gefunden: ${path}`);
  }
  const woerter = [
    ...new Set(
      text
        .split(/\r?\n/)
        .map((zeile) => zeile.trim().toUpperCase())
        .filter((wort) => /^[A-ZÄÖÜ]+$/.test(wort))
    ),
  ];
  if (woerter.length < MINDESTANZAHL) {
    throw new Error(
      `Die Wortliste enthält zu wenige brauchbare Wörter (${woerter.length}, mindestens ${MINDESTANZAHL}): ${path}`
    );
  }
  return woerter;
}
