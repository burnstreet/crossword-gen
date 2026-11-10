import { describe, expect, it } from "vitest";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { loadWortliste } from "../src/wortliste";

function liste(inhalt: string): string {
  const datei = path.join(mkdtempSync(path.join(tmpdir(), "wl-")), "w.txt");
  writeFileSync(datei, inhalt);
  return datei;
}

const GENUG = Array.from(
  { length: 12 },
  (_, i) => "W" + "ABCDEFGHIJKL"[i]
).join("\n");

describe("loadWortliste", () => {
  it("upper-cases, turns ß into SS and keeps umlauts", () => {
    const woerter = loadWortliste(liste("Straße\nköln\nÜbung\n" + GENUG));
    expect(woerter).toEqual(
      expect.arrayContaining(["STRASSE", "KÖLN", "ÜBUNG"])
    );
  });

  it("drops duplicates, blank lines and entries with other characters", () => {
    const woerter = loadWortliste(
      liste("Haus\n\nhaus\nHAUS\nA-B\nX Y\nCafé\n" + GENUG)
    );
    expect(woerter.filter((w) => w === "HAUS")).toHaveLength(1);
    expect(woerter).not.toContain("A-B");
    expect(woerter).not.toContain("CAFÉ");
    expect(woerter).not.toContain("");
    expect(woerter).toHaveLength(13);
  });

  it("reports a missing file in German", () => {
    expect(() => loadWortliste("gibt-es-nicht.txt")).toThrow(
      /Wortliste nicht gefunden/
    );
  });

  it("reports too few usable words in German", () => {
    expect(() => loadWortliste(liste("Haus\nA-B\n"))).toThrow(
      /zu wenige brauchbare Wörter/
    );
  });
});

describe("mittlere Liste", () => {
  const woerter = readFileSync("words/mittel.txt", "utf8").trim().split("\n");

  it("holds only words of 3 to 7 letters from A-Z and ÄÖÜ", () => {
    expect(woerter.length).toBeGreaterThan(30000);
    for (const w of woerter) expect(w).toMatch(/^[A-ZÄÖÜ]{3,7}$/);
  });
});
