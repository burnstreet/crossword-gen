import { readFileSync } from "node:fs";

/** Every letter a word of a list can hold. */
export const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜ";

/** Normalizes entries to upper case and drops duplicates and invalid entries. */
export function normalisiere(zeilen: string[]): string[] {
  return [
    ...new Set(
      zeilen
        .map((zeile) => zeile.trim().toUpperCase())
        .filter((wort) => /^[A-ZÄÖÜ]+$/.test(wort))
    ),
  ];
}

/** Reads a word list, one word per line. Normalizes to upper case and drops duplicates and invalid entries. */
export function loadWortliste(path: string): string[] {
  let text: string;
  try {
    text = readFileSync(path, "utf8");
  } catch {
    throw new Error(`Wortliste nicht gefunden: ${path}`);
  }
  const woerter = normalisiere(text.split(/\r?\n/));
  if (woerter.length === 0) {
    throw new Error(
      `Die Wortliste enthält zu wenige brauchbare Wörter: ${path}`
    );
  }
  return woerter;
}
