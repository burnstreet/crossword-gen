import { readFileSync } from "node:fs";

/** Reads a word list, one word per line. Normalizes to upper case and drops duplicates and invalid entries. */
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
  if (woerter.length === 0) {
    throw new Error(
      `Die Wortliste enthält zu wenige brauchbare Wörter: ${path}`
    );
  }
  return woerter;
}
