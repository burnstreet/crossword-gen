import { writeFileSync } from "node:fs";
import path from "node:path";
import { expect } from "@playwright/test";
import { Given, Then, WORTLISTE } from "./fixtures";
import { leseFelder, leseGesuchteWoerter, raetselseite } from "./heft";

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
    const boxen = await page
      .locator("section.solutions")
      .nth(nummer - 1)
      .locator(".solution")
      .evaluateAll((loesungen) =>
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
  async ({ page }, loesung: number, nummer: number) => {
    const titel = await raetselseite(page, nummer).locator("h1").textContent();
    await expect(page.locator(".solution h2").nth(loesung - 1)).toHaveText(
      titel!
    );
  }
);

function loesung(page: import("@playwright/test").Page, nummer: number) {
  return page.locator(".solution").nth(nummer - 1);
}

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
    await page.emulateMedia({ media: "print" });
    const markiert = loesung(page, nummer)
      .locator(".grid [data-words]")
      .first();
    const stil = await markiert.evaluate((feld) => {
      const css = getComputedStyle(feld);
      return {
        farbe: css.backgroundColor,
        exakt: css.getPropertyValue("print-color-adjust"),
      };
    });
    expect(stil.farbe).not.toBe("rgba(0, 0, 0, 0)");
    // Without "exact" the browser drops backgrounds unless print backgrounds are on.
    expect(stil.exakt).toBe("exact");
  }
);

Then("läuft keine Lösungsseite über eine A4-Seite hinaus", async ({ page }) => {
  const seiten = await page.locator("section.solutions").evaluateAll((seiten) =>
    seiten.map((seite) => {
      const rahmen = seite.getBoundingClientRect();
      const mm = (px: number) => (px * 25.4) / 96;
      return {
        breite: mm(rahmen.width),
        hoehe: mm(rahmen.height),
        ragtHinaus:
          seite.scrollHeight > seite.clientHeight ||
          seite.scrollWidth > seite.clientWidth ||
          [...seite.children].some((kind) => {
            const k = kind.getBoundingClientRect();
            return k.bottom > rahmen.bottom || k.right > rahmen.right;
          }),
      };
    })
  );
  expect(seiten).not.toHaveLength(0);
  for (const seite of seiten) {
    expect(seite.breite).toBeLessThanOrEqual(210.01);
    expect(seite.hoehe).toBeLessThanOrEqual(297.01);
    expect(seite.ragtHinaus).toBe(false);
  }
});
