import { readFileSync } from "node:fs";

/** Reads a word list: one word per line, returned in upper case. */
export function loadWortliste(path: string): string[] {
  return readFileSync(path, "utf8")
    .split(/\r?\n/)
    .map((line) => line.trim().toUpperCase())
    .filter(Boolean);
}
