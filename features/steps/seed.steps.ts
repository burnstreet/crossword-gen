import { spawnSync } from "node:child_process";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { expect } from "@playwright/test";
import { Given, When, Then, WORTLISTE } from "./fixtures";

const lies = (ordner: string, datei: string) =>
  readFileSync(path.join(ordner, datei), "utf8");

const SEED_AUSGABE = /Seed: (\d+)/;

Given(
  "eine Datei {string} mit dem Inhalt {string}",
  async ({ aufruf }, datei: string, inhalt: string) => {
    writeFileSync(path.join(aufruf.ordner, datei), inhalt);
  }
);

When(
  "ich das Tool mit {string} und dem ausgegebenen Seed aufrufe",
  async ({ aufruf }, args: string) => {
    const seed = SEED_AUSGABE.exec(aufruf.stdout)?.[1];
    expect(seed, "kein Seed auf der Konsole").toBeDefined();
    const lauf = spawnSync(
      process.execPath,
      [path.resolve("dist/index.js"), ...args.split(/\s+/), "--seed", seed!],
      { cwd: aufruf.ordner, encoding: "utf8" }
    );
    Object.assign(aufruf, {
      status: lauf.status,
      stdout: lauf.stdout,
      stderr: lauf.stderr,
    });
  }
);

Then("gibt der Aufruf auf der Konsole einen Seed aus", async ({ aufruf }) => {
  expect(aufruf.stdout).toMatch(SEED_AUSGABE);
});

Then(
  "sind die Dateien {string} und {string} bytegleich",
  async ({ aufruf }, a: string, b: string) => {
    expect(lies(aufruf.ordner, a)).toEqual(lies(aufruf.ordner, b));
  }
);

Then(
  "unterscheiden sich die Dateien {string} und {string}",
  async ({ aufruf }, a: string, b: string) => {
    expect(lies(aufruf.ordner, a)).not.toEqual(lies(aufruf.ordner, b));
  }
);

Then("endet der Aufruf mit einem Fehler", async ({ aufruf }) => {
  expect(aufruf.status, aufruf.stdout).toBeGreaterThan(0);
});

Then("nennt die Fehlermeldung {string}", async ({ aufruf }, teil: string) => {
  expect(aufruf.stderr).toContain(teil);
});

// A stack trace would run over many lines.
Then(
  "besteht die Fehlermeldung aus einer einzigen Zeile",
  async ({ aufruf }) => {
    expect(aufruf.stderr.trim().split("\n")).toHaveLength(1);
  }
);

Then(
  "liegt im Ausgabeordner außer der Wortliste keine Datei",
  async ({ aufruf }) => {
    expect(readdirSync(aufruf.ordner)).toEqual([WORTLISTE]);
  }
);

Then(
  "hat die Datei {string} weiterhin den Inhalt {string}",
  async ({ aufruf }, datei: string, inhalt: string) => {
    expect(lies(aufruf.ordner, datei)).toBe(inhalt);
  }
);
