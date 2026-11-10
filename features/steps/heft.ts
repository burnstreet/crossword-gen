import { expect } from "@playwright/test";
import type { Locator, Page } from "@playwright/test";

/** A grid cell as the Heft exposes it through its data attributes. */
export type Feld = {
  zeile: number;
  spalte: number;
  buchstabe: string;
  /** Hidden words this cell belongs to. */
  woerter: string[];
};

/** The page section of the n-th puzzle (1-based, in Heft order). */
export function raetselseite(page: Page, nummer: number): Locator {
  return page.locator("section.puzzle").nth(nummer - 1);
}

export function leseFelder(page: Page, nummer: number): Promise<Feld[]> {
  return raetselseite(page, nummer)
    .locator(".grid [data-row]")
    .evaluateAll((felder) =>
      felder.map((feld) => {
        const daten = (feld as HTMLElement).dataset;
        return {
          zeile: Number(daten.row),
          spalte: Number(daten.col),
          buchstabe: daten.letter ?? "",
          woerter: daten.words ? daten.words.split(" ") : [],
        };
      })
    );
}

/** The grid as rows of letters, indexed [zeile][spalte]. */
export async function leseGitter(
  page: Page,
  nummer: number
): Promise<string[][]> {
  const gitter: string[][] = [];
  for (const feld of await leseFelder(page, nummer)) {
    (gitter[feld.zeile] ??= [])[feld.spalte] = feld.buchstabe;
  }
  return gitter;
}

export function leseGesuchteWoerter(
  page: Page,
  nummer: number
): Promise<string[]> {
  return raetselseite(page, nummer).locator(".words li").allTextContents();
}

const RICHTUNGEN = [-1, 0, 1].flatMap((dz) =>
  [-1, 0, 1].filter((ds) => dz || ds).map((ds) => [dz, ds])
);

/**
 * Every place where the word can be read in the grid, in any of the eight
 * directions. Each place is the list of its cells as "zeile,spalte".
 */
export function findeVorkommen(gitter: string[][], wort: string): string[][] {
  const buchstaben = [...wort];
  const vorkommen: string[][] = [];
  gitter.forEach((zeile, z) =>
    zeile.forEach((_, s) => {
      for (const [dz, ds] of RICHTUNGEN) {
        const felder = buchstaben.map((_, i) => [z + i * dz, s + i * ds]);
        if (felder.every(([fz, fs], i) => gitter[fz]?.[fs] === buchstaben[i])) {
          vorkommen.push(felder.map(([fz, fs]) => `${fz},${fs}`));
        }
      }
    })
  );
  return vorkommen;
}

export function loesung(page: Page, nummer: number): Locator {
  return page.locator(".solution").nth(nummer - 1);
}

/** The solutions on the n-th solutions page. */
export function loesungenAufSeite(page: Page, nummer: number): Locator {
  return page
    .locator("section.solutions")
    .nth(nummer - 1)
    .locator(".solution");
}

/** Every page matching the selector is at most A4 and holds all its content. */
export async function pruefeKeinUeberlauf(page: Page, selector: string) {
  const seiten = await page.locator(selector).evaluateAll((seiten) =>
    seiten.map((seite) => {
      const rahmen = seite.getBoundingClientRect();
      return {
        breite: rahmen.width,
        hoehe: rahmen.height,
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
    // The section's own size guards against a later change of the page CSS.
    expect(mm(seite.breite)).toBeLessThanOrEqual(210.01);
    expect(mm(seite.hoehe)).toBeLessThanOrEqual(297.01);
    expect(seite.ragtHinaus).toBe(false);
  }
}

/** CSS pixels, as the browser measures, in millimetres. */
export const mm = (px: number) => (px * 25.4) / 96;

/** What the puzzle page says beside the parts matching the selector. */
export function leseUebrigenText(
  page: Page,
  nummer: number,
  selector: string
): Promise<string> {
  return raetselseite(page, nummer).evaluate((seite, selector) => {
    const kopie = seite.cloneNode(true) as HTMLElement;
    kopie.querySelectorAll(selector).forEach((teil) => teil.remove());
    return kopie.textContent?.trim() ?? "";
  }, selector);
}

/**
 * Background colour of each cell under print media and its
 * print-color-adjust; without "exact" the browser drops backgrounds in print.
 */
export async function leseDruckfarben(page: Page, felder: Locator) {
  await page.emulateMedia({ media: "print" });
  return felder.evaluateAll((felder) =>
    felder.map((feld) => {
      const stil = getComputedStyle(feld);
      return {
        farbe: stil.backgroundColor,
        druck: stil.getPropertyValue("print-color-adjust"),
      };
    })
  );
}
