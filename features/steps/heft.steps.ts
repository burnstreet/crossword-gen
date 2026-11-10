import { readFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { expect } from "@playwright/test";
import { When, Then, WORTLISTE } from "./fixtures";
import {
  findeVorkommen,
  leseFelder,
  leseGesuchteWoerter,
  leseGitter,
  raetselseite,
} from "./heft";

When("ich das Heft {string} öffne", async ({ page, aufruf }, datei: string) => {
  await page.goto(pathToFileURL(path.join(aufruf.ordner, datei)).href);
});

Then(
  "hat das Gitter von Rätsel {int} {int} Zeilen und {int} Spalten",
  async ({ page }, nummer: number, zeilen: number, spalten: number) => {
    const gitter = await leseGitter(page, nummer);
    expect(gitter.map((zeile) => zeile.filter(() => true).length)).toEqual(
      Array(zeilen).fill(spalten)
    );
  }
);

Then(
  "trägt jedes Feld von Rätsel {int} genau einen Buchstaben aus {string}",
  async ({ page }, nummer: number, alphabet: string) => {
    const felder = await leseFelder(page, nummer);
    for (const feld of felder) {
      expect([...alphabet]).toContain(feld.buchstabe);
    }
    const sichtbar = await raetselseite(page, nummer)
      .locator(".grid [data-row]")
      .allTextContents();
    expect(sichtbar).toEqual(felder.map((feld) => feld.buchstabe));
  }
);

Then(
  "stehen unter dem Gitter von Rätsel {int} {int} gesuchte Wörter",
  async ({ page }, nummer: number, anzahl: number) => {
    expect(await leseGesuchteWoerter(page, nummer)).toHaveLength(anzahl);
    const seite = raetselseite(page, nummer);
    const gitter = (await seite.locator(".grid").boundingBox())!;
    const liste = (await seite.locator(".words").boundingBox())!;
    expect(liste.y).toBeGreaterThanOrEqual(gitter.y + gitter.height);
  }
);

Then(
  "stehen unter dem Gitter von Rätsel {int} genau die gesuchten Wörter:",
  async ({ page }, nummer: number, woerter: string) => {
    expect((await leseGesuchteWoerter(page, nummer)).sort()).toEqual(
      woerter.split("\n").sort()
    );
  }
);

Then(
  "sind die gesuchten Wörter von Rätsel {int} alphabetisch sortiert",
  async ({ page }, nummer: number) => {
    const woerter = await leseGesuchteWoerter(page, nummer);
    expect(woerter).toEqual([...woerter].sort(new Intl.Collator("de").compare));
  }
);

Then(
  "stammt jedes gesuchte Wort von Rätsel {int} aus der Wortliste",
  async ({ page, aufruf }, nummer: number) => {
    const liste = readFileSync(path.join(aufruf.ordner, WORTLISTE), "utf8")
      .toUpperCase()
      .split(/\r?\n/);
    for (const wort of await leseGesuchteWoerter(page, nummer)) {
      expect(liste).toContain(wort);
    }
  }
);

Then(
  "steht jedes gesuchte Wort von Rätsel {int} in gerader Linie im Gitter",
  async ({ page }, nummer: number) => {
    const gitter = await leseGitter(page, nummer);
    for (const wort of await leseGesuchteWoerter(page, nummer)) {
      expect(findeVorkommen(gitter, wort), wort).not.toHaveLength(0);
    }
  }
);

Then(
  "sind die Felder jedes gesuchten Worts von Rätsel {int} als zugehörig gekennzeichnet",
  async ({ page }, nummer: number) => {
    const gitter = await leseGitter(page, nummer);
    const felder = await leseFelder(page, nummer);
    for (const wort of await leseGesuchteWoerter(page, nummer)) {
      const gekennzeichnet = felder
        .filter((feld) => feld.woerter.includes(wort))
        .map((feld) => `${feld.zeile},${feld.spalte}`)
        .sort();
      const vorkommen = findeVorkommen(gitter, wort).map((v) => v.sort());
      expect(vorkommen, wort).toContainEqual(gekennzeichnet);
    }
  }
);

Then(
  "trägt Rätsel {int} den Titel {string}",
  async ({ page }, nummer: number, titel: string) => {
    await expect(raetselseite(page, nummer).locator("h1")).toHaveText(titel);
  }
);

Then(
  "enthält die Seite von Rätsel {int} außer Titel, Gitter und gesuchten Wörtern keinen Text",
  async ({ page }, nummer: number) => {
    const rest = await raetselseite(page, nummer).evaluate((seite) => {
      const kopie = seite.cloneNode(true) as HTMLElement;
      kopie
        .querySelectorAll("h1, .grid, .words")
        .forEach((teil) => teil.remove());
      return kopie.textContent;
    });
    expect(rest?.trim()).toBe("");
  }
);

Then(
  "hat das gedruckte A4-PDF {int} Seite(n)",
  async ({ page }, seiten: number) => {
    const pdf = await page.pdf({ format: "A4", printBackground: true });
    expect(pdf.toString("latin1").match(/\/Type\s*\/Page\b/g)).toHaveLength(
      seiten
    );
  }
);

Then("läuft keine Rätselseite über eine A4-Seite hinaus", async ({ page }) => {
  const seiten = await page.locator("section.puzzle").evaluateAll((seiten) =>
    seiten.map((seite) => {
      const mm = (px: number) => (px * 25.4) / 96;
      return {
        breite: mm(seite.getBoundingClientRect().width),
        hoehe: mm(seite.getBoundingClientRect().height),
        ragtHinaus:
          seite.scrollHeight > seite.clientHeight ||
          seite.scrollWidth > seite.clientWidth,
      };
    })
  );
  expect(seiten).not.toHaveLength(0);
  for (const seite of seiten) {
    // The section's own size guards against a later change of the page CSS.
    expect(seite.breite).toBeLessThanOrEqual(210.01);
    expect(seite.hoehe).toBeLessThanOrEqual(297.01);
    expect(seite.ragtHinaus).toBe(false);
  }
});

Then(
  "kommt jedes gesuchte Wort von Rätsel {int} genau einmal im Gitter vor",
  async ({ page }, nummer: number) => {
    const gitter = await leseGitter(page, nummer);
    for (const wort of await leseGesuchteWoerter(page, nummer)) {
      // A palindrome reads the same from both ends; that is one place.
      const orte = new Set(
        findeVorkommen(gitter, wort).map((v) => v.sort().join(";"))
      );
      expect(orte.size, wort).toBe(1);
    }
  }
);

Then(
  "stammen alle gesuchten Wörter von Rätsel {int} aus der Wortliste {string}",
  async ({ page }, nummer: number, quelle: string) => {
    const liste = new Set(
      readFileSync(path.resolve(quelle), "utf8").split(/\r?\n/)
    );
    for (const wort of await leseGesuchteWoerter(page, nummer)) {
      expect(liste.has(wort), wort).toBe(true);
    }
  }
);
