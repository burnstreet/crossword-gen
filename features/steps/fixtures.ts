import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { test as base, createBdd } from "playwright-bdd";

/** One scenario's working folder and the outcome of its last tool call. */
export type Aufruf = {
  ordner: string;
  status: number | null;
  stdout: string;
  stderr: string;
};

/** Every scenario's word list lives under this name in its working folder. */
export const WORTLISTE = "woerter.txt";

export const test = base.extend<{ aufruf: Aufruf }>({
  aufruf: async ({}, use, testInfo) => {
    const ordner = testInfo.outputPath();
    mkdirSync(ordner, { recursive: true });
    await use({ ordner, status: null, stdout: "", stderr: "" });
  },
});

export const { Given, When, Then } = createBdd(test);

const TOOL = path.resolve("dist/index.js");

/**
 * Runs the tool in the scenario's working folder, so relative paths in the
 * arguments (word list, output file) resolve there, and keeps the outcome.
 */
export function rufeToolAuf(aufruf: Aufruf, args: string[]) {
  const { status, stdout, stderr } = spawnSync(
    process.execPath,
    [TOOL, ...args],
    {
      cwd: aufruf.ordner,
      encoding: "utf8",
    }
  );
  Object.assign(aufruf, { status, stdout, stderr });
}

/** The scenario's word list in upper case. */
export function leseWortliste(aufruf: Aufruf): Set<string> {
  const text = readFileSync(path.join(aufruf.ordner, WORTLISTE), "utf8");
  return new Set(text.toUpperCase().split(/\r?\n/));
}
