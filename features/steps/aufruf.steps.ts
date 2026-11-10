import { spawnSync } from "node:child_process";
import {
  copyFileSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import { expect } from "@playwright/test";
import { Given, When, Then, WORTLISTE } from "./fixtures";

const TOOL = path.resolve("dist/index.js");

Given("die Wortliste aus {string}", async ({ aufruf }, quelle: string) => {
  copyFileSync(path.resolve(quelle), path.join(aufruf.ordner, WORTLISTE));
});

Given("die Wortliste mit den Wörtern:", async ({ aufruf }, woerter: string) => {
  writeFileSync(path.join(aufruf.ordner, WORTLISTE), woerter + "\n");
});

// Runs in the scenario's working folder, so relative paths in the arguments
// (word list, output file) resolve there.
When("ich das Tool mit {string} aufrufe", async ({ aufruf }, args: string) => {
  const lauf = spawnSync(process.execPath, [TOOL, ...args.split(/\s+/)], {
    cwd: aufruf.ordner,
    encoding: "utf8",
  });
  Object.assign(aufruf, {
    status: lauf.status,
    stdout: lauf.stdout,
    stderr: lauf.stderr,
  });
});

Then(
  "endet der Aufruf mit Rückgabecode {int}",
  async ({ aufruf }, code: number) => {
    expect(aufruf.status, aufruf.stderr).toBe(code);
  }
);

Then(
  "liegt im Ausgabeordner außer der Wortliste nur die Datei {string}",
  async ({ aufruf }, datei: string) => {
    expect(readdirSync(aufruf.ordner).sort()).toEqual(
      [datei, WORTLISTE].sort()
    );
  }
);

Then(
  "verweist das Heft {string} auf keine Nebendateien",
  async ({ aufruf }, datei: string) => {
    const html = readFileSync(path.join(aufruf.ordner, datei), "utf8");
    expect(html).not.toMatch(/\b(src|href)\s*=|url\(|@import/i);
  }
);

Then("meldet das Tool {string}", async ({ aufruf }, text: string) => {
  expect(aufruf.stderr).toContain(text);
});

Then(
  "liegt im Ausgabeordner keine Datei {string}",
  async ({ aufruf }, datei: string) => {
    expect(readdirSync(aufruf.ordner)).not.toContain(datei);
  }
);
