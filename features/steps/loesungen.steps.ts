import { writeFileSync } from "node:fs";
import path from "node:path";
import { expect } from "@playwright/test";
import { Given, Then, WORTLISTE } from "./fixtures";
import {
  leseFelder,
  leseDruckfarben,
  leseGesuchteWoerter,
  loesung,
  loesungenAufSeite,
  pruefeKeinUeberlauf,
  raetselseite,
} from "./heft";

const buchstabe = (i: number) => String.fromCharCode(65 + (Math.floor(i) % 26));

Given(
  "die Wortliste mit {int} verschiedenen Wörtern",
  async ({ aufruf }, anzahl: number) => {
    const woerter = Array.from(
      { length: anzahl },
      (_, i) => buchstabe(i) + buchstabe(i / 26) + buchstabe(i / 676) + "XQ"
    );
    writeFileSync(
      path.join(aufruf.ordner, WORTLISTE),
      woerter.join("\n") + "\n"
    );
  }
);

// M and W are the widest capitals; the two letters after them keep the words
// apart.
Given(
  "die Wortliste mit {int} breiten Wörtern aus 12 Buchstaben",
  async ({ aufruf }, anzahl: number) => {
    const woerter = Array.from(
      { length: anzahl },
      (_, i) => "WM" + buchstabe(i) + buchstabe(i / 26) + "WMWMWMWM"
    );
    writeFileSync(
      path.join(aufruf.ordner, WORTLISTE),
      woerter.join("\n") + "\n"
    );
  }
);

Then("hat das Heft {int} Rätselseiten", async ({ page }, anzahl: number) => {
  await expect(page.locator("section.puzzle")).toHaveCount(anzahl);
});

Then(
  "kommt kein gesuchtes Wort in zwei Rätseln des Hefts vor",
  async ({ page }) => {
    const alle: string[] = [];
    const anzahl = await page.locator("section.puzzle").count();
    for (let nummer = 1; nummer <= anzahl; nummer++) {
      alle.push(...(await leseGesuchteWoerter(page, nummer)));
    }
    expect(alle).not.toHaveLength(0);
    expect(new Set(alle).size).toBe(alle.length);
  }
);

Then("stehen alle Lösungsseiten nach allen Rätselseiten", async ({ page }) => {
  const klassen = await page
    .locator("body > section.page")
    .evaluateAll((seiten) =>
      seiten.map((seite) =>
        seite.classList.contains("puzzle") ? "rätsel" : "lösung"
      )
    );
  const erste = klassen.indexOf("lösung");
  expect(erste).toBeGreaterThan(0);
  expect(klassen.slice(0, erste).every((art) => art === "rätsel")).toBe(true);
  expect(klassen.slice(erste).every((art) => art === "lösung")).toBe(true);
});

Then(
  "tragen die Lösungen nacheinander die Titel {string}",
  async ({ page }, titel: string) => {
    await expect(page.locator("section.solutions .solution h2")).toHaveText(
      titel.split(", ")
    );
  }
);

Then(
  "hat Lösungsseite {int} {int} Lösungen in {int} Zeilen und {int} Spalten",
  async (
    { page },
    nummer: number,
    anzahl: number,
    zeilen: number,
    spalten: number
  ) => {
    const boxen = await loesungenAufSeite(page, nummer).evaluateAll(
      (loesungen) =>
        loesungen.map((l) => {
          const { x, y } = l.getBoundingClientRect();
          return { x: Math.round(x), y: Math.round(y) };
        })
    );
    expect(boxen).toHaveLength(anzahl);
    expect(new Set(boxen.map((b) => b.y)).size).toBe(zeilen);
    expect(new Set(boxen.map((b) => b.x)).size).toBe(spalten);
  }
);

Then(
  "trägt Lösung {int} denselben Titel wie Rätsel {int}",
  async ({ page }, nummerLoesung: number, nummer: number) => {
    const titel = await raetselseite(page, nummer).locator("h1").textContent();
    await expect(loesung(page, nummerLoesung).locator("h2")).toHaveText(titel!);
  }
);

Then(
  "sind in Lösung {int} genau die Felder der versteckten Wörter von Rätsel {int} farbig hinterlegt",
  async ({ page }, nummerLoesung: number, nummer: number) => {
    const erwartet = (await leseFelder(page, nummer))
      .filter((feld) => feld.woerter.length > 0)
      .map((feld) => `${feld.zeile},${feld.spalte}`);
    expect(erwartet).not.toHaveLength(0);
    const faerbungen = await loesung(page, nummerLoesung)
      .locator(".grid [data-row]")
      .evaluateAll((felder) =>
        felder.map((feld) => ({
          zelle: `${(feld as HTMLElement).dataset.row},${(feld as HTMLElement).dataset.col}`,
          farbe: getComputedStyle(feld).backgroundColor,
        }))
      );
    const farbig = faerbungen.filter((f) => f.farbe !== "rgba(0, 0, 0, 0)");
    expect(farbig.map((f) => f.zelle).sort()).toEqual([...erwartet].sort());
  }
);

Then(
  "sind in Lösung {int} die markierten Felder auch im Ausdruck farbig hinterlegt",
  async ({ page }, nummer: number) => {
    const stile = await leseDruckfarben(
      page,
      loesung(page, nummer).locator(".grid [data-words]")
    );
    expect(stile).not.toHaveLength(0);
    for (const stil of stile) {
      expect(stil.farbe).not.toBe("rgba(0, 0, 0, 0)");
      expect(stil.druck).toBe("exact");
    }
  }
);

Then("läuft keine Lösungsseite über eine A4-Seite hinaus", async ({ page }) => {
  await pruefeKeinUeberlauf(page, "section.solutions");
});

Then(
  "beginnen auf Lösungsseite {int} die Gitter jeder Zeile auf gleicher Höhe",
  async ({ page }, nummer: number) => {
    const abstaende = await loesungenAufSeite(page, nummer).evaluateAll(
      (loesungen) =>
        loesungen.map((l) =>
          Math.round(
            l.querySelector(".grid")!.getBoundingClientRect().y -
              l.getBoundingClientRect().y
          )
        )
    );
    expect(new Set(abstaende).size).toBe(1);
  }
);
