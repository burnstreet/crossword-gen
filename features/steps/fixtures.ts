import { mkdirSync } from "node:fs";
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
