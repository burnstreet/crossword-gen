import { readFileSync } from "node:fs";
import path from "node:path";
import { expect, type Page } from "@playwright/test";
import { Then, WORTLISTE } from "./fixtures";
import { leseGesuchteWoerter, leseGitter, raetselseite } from "./heft";

/** A cell of a Zahlenkreuzworträtsel as the Heft exposes it. */
type Zahlenfeld = {
  zeile: number;
  spalte: number;
  schwarz: boolean;
  zahl: string | undefined;
  buchstabe: string | undefined;
  text: string;
};

function leseZahlenfelder(page: Page, nummer: number): Promise<Zahlenfeld[]> {
  return raetselseite(page, nummer)
    .locator(".grid [data-row]")
    .evaluateAll((felder) =>
      felder.map((feld) => {
        const daten = (feld as HTMLElement).dataset;
        return {
          zeile: Number(daten.row),
          spalte: Number(daten.col),
          schwarz: "black" in daten,
          zahl: daten.number,
          buchstabe: daten.letter,
          text: feld.textContent ?? "",
        };
      })
    );
}

/** The solution as rows of letters; a black cell is a blank. */
async function leseLoesung(page: Page, nummer: number): Promise<string[][]> {
  return (await leseGitter(page, nummer)).map((zeile) =>
    zeile.map((buchstabe) => buchstabe || " ")
  );
}

/** The numbers used in the grid, ascending. */
async function leseZahlen(page: Page, nummer: number): Promise<number[]> {
  const zahlen = (await leseZahlenfelder(page, nummer))
    .filter((feld) => !feld.schwarz)
    .map((feld) => Number(feld.zahl));
  return [...new Set(zahlen)].sort((a, b) => a - b);
}

/** Every run of two or more white cells in a row or column. */
async function leseWoerter(page: Page, nummer: number): Promise<string[]> {
  const gitter = await leseLoesung(page, nummer);
  const spalten = gitter.map((_, s) => gitter.map((zeile) => zeile[s]));
  return [...gitter, ...spalten].flatMap((linie) =>
    linie
      .join("")
      .split(" ")
      .filter((wort) => wort.length > 1)
  );
}

function leseCodestreifen(page: Page, nummer: number) {
  return raetselseite(page, nummer)
    .locator(".code > li")
    .evaluateAll((felder) =>
      felder.map((feld) => ({
        zahl: (feld as HTMLElement).dataset.number,
        text: feld.textContent ?? "",
      }))
    );
}

Then("kommt kein Wort im ganzen Heft zweimal vor", async ({ page }) => {
  const alle: string[] = [];
  const anzahl = await page.locator("section.puzzle").count();
  for (let nummer = 1; nummer <= anzahl; nummer++) {
    const istZahlen = await raetselseite(page, nummer).evaluate((seite) =>
      seite.classList.contains("zahlen")
    );
    alle.push(
      ...(istZahlen
        ? await leseWoerter(page, nummer)
        : (await leseGesuchteWoerter(page, nummer)).map((w) => w.toUpperCase()))
    );
  }
  expect(alle).not.toHaveLength(0);
  expect(new Set(alle).size).toBe(alle.length);
});

Then(
  "zeigt Lösung {int} das ausgefüllte Gitter und den ausgefüllten Codestreifen von Rätsel {int}",
  async ({ page }, nummerLoesung: number, nummer: number) => {
    const felder = await leseZahlenfelder(page, nummer);
    const loesung = page.locator(".solution").nth(nummerLoesung - 1);
    const gezeigt = await loesung
      .locator(".grid [data-row]")
      .evaluateAll((zellen) =>
        zellen.map((zelle) => ({
          zeile: Number((zelle as HTMLElement).dataset.row),
          spalte: Number((zelle as HTMLElement).dataset.col),
          text: zelle.textContent ?? "",
        }))
      );
    expect(gezeigt).toEqual(
      felder.map((feld) => ({
        zeile: feld.zeile,
        spalte: feld.spalte,
        text: feld.buchstabe ?? "",
      }))
    );
    const buchstabeJeZahl = new Map(
      felder.filter((f) => !f.schwarz).map((f) => [f.zahl!, f.buchstabe!])
    );
    const streifen = await loesung
      .locator(".code > li")
      .evaluateAll((lis) =>
        lis.map((li) => [(li as HTMLElement).dataset.number, li.textContent])
      );
    expect(streifen).toHaveLength(buchstabeJeZahl.size);
    for (const [zahl, text] of streifen) {
      expect(text).toBe(`${zahl}${buchstabeJeZahl.get(zahl!)}`);
    }
  }
);

Then(
  "enthält die Seite von Rätsel {int} außer Titel, Gitter und Codestreifen keinen Text",
  async ({ page }, nummer: number) => {
    const rest = await raetselseite(page, nummer).evaluate((seite) => {
      const kopie = seite.cloneNode(true) as HTMLElement;
      kopie
        .querySelectorAll("h1, .grid, .code")
        .forEach((teil) => teil.remove());
      return kopie.textContent;
    });
    expect(rest?.trim()).toBe("");
  }
);

Then(
  "zeigt jedes weiße Feld von Rätsel {int} nur seine Zahl in der oberen linken Ecke",
  async ({ page }, nummer: number) => {
    const weiss = (await leseZahlenfelder(page, nummer)).filter(
      (feld) => !feld.schwarz
    );
    expect(weiss).not.toHaveLength(0);
    for (const feld of weiss) {
      expect(feld.zahl).toMatch(/^[1-9]\d*$/);
      expect(feld.text).toBe(feld.zahl);
    }
    const lagen = await raetselseite(page, nummer)
      .locator(".grid [data-number]")
      .evaluateAll((felder) =>
        felder.map((feld) => {
          const aussen = feld.getBoundingClientRect();
          const zahl = feld.firstElementChild!.getBoundingClientRect();
          return {
            links: zahl.right <= aussen.left + aussen.width / 2,
            oben: zahl.bottom <= aussen.top + aussen.height / 2,
            innen: zahl.left >= aussen.left && zahl.top >= aussen.top,
          };
        })
      );
    for (const lage of lagen) {
      expect(lage).toEqual({ links: true, oben: true, innen: true });
    }
  }
);

Then(
  "zeigen die Schwarzfelder von Rätsel {int} nichts",
  async ({ page }, nummer: number) => {
    const schwarz = (await leseZahlenfelder(page, nummer)).filter(
      (feld) => feld.schwarz
    );
    expect(schwarz).not.toHaveLength(0);
    for (const feld of schwarz) {
      expect(feld).toMatchObject({ text: "", zahl: undefined });
      expect(feld.buchstabe).toBeUndefined();
    }
  }
);

Then(
  "bedeutet in Rätsel {int} gleiche Zahl überall denselben Buchstaben und umgekehrt",
  async ({ page }, nummer: number) => {
    const buchstabeJeZahl = new Map<string, string>();
    const zahlJeBuchstabe = new Map<string, string>();
    for (const feld of await leseZahlenfelder(page, nummer)) {
      if (feld.schwarz) continue;
      const zahl = feld.zahl!;
      const buchstabe = feld.buchstabe!;
      expect(buchstabeJeZahl.get(zahl) ?? buchstabe).toBe(buchstabe);
      expect(zahlJeBuchstabe.get(buchstabe) ?? zahl).toBe(zahl);
      buchstabeJeZahl.set(zahl, buchstabe);
      zahlJeBuchstabe.set(buchstabe, zahl);
    }
  }
);

Then(
  "sind die Zahlen von Rätsel {int} ab 1 lückenlos vergeben",
  async ({ page }, nummer: number) => {
    const zahlen = await leseZahlen(page, nummer);
    expect(zahlen).toEqual(zahlen.map((_, i) => i + 1));
  }
);

Then(
  "stammt jedes Wort im Zahlengitter von Rätsel {int} aus der Wortliste",
  async ({ page, aufruf }, nummer: number) => {
    const text = readFileSync(path.join(aufruf.ordner, WORTLISTE), "utf8");
    const liste = new Set(text.toUpperCase().split(/\r?\n/));
    const woerter = await leseWoerter(page, nummer);
    expect(woerter).not.toHaveLength(0);
    for (const wort of woerter) expect(liste.has(wort), wort).toBe(true);
  }
);

Then(
  "kommt kein Wort im Zahlengitter von Rätsel {int} zweimal vor",
  async ({ page }, nummer: number) => {
    const woerter = await leseWoerter(page, nummer);
    expect(new Set(woerter).size).toBe(woerter.length);
  }
);

Then(
  "sind in Rätsel {int} alle Felder mit zwei ungeraden Koordinaten schwarz",
  async ({ page }, nummer: number) => {
    for (const feld of await leseZahlenfelder(page, nummer)) {
      if (feld.zeile % 2 === 1 && feld.spalte % 2 === 1) {
        expect(feld.schwarz, `${feld.zeile},${feld.spalte}`).toBe(true);
      }
    }
  }
);

Then(
  "ist kein Wort im Zahlengitter von Rätsel {int} zwei Buchstaben lang",
  async ({ page }, nummer: number) => {
    for (const wort of await leseWoerter(page, nummer)) {
      expect(wort.length, wort).toBeGreaterThanOrEqual(3);
    }
  }
);

Then(
  "hängen alle weißen Felder von Rätsel {int} zusammen",
  async ({ page }, nummer: number) => {
    const gitter = await leseLoesung(page, nummer);
    const weiss = (z: number, s: number) => (gitter[z]?.[s] ?? " ") !== " ";
    const erreicht = new Set<string>();
    const offen = [[0, gitter[0].findIndex((feld) => feld !== " ")]];
    while (offen.length > 0) {
      const [z, s] = offen.pop()!;
      if (!weiss(z, s) || erreicht.has(`${z},${s}`)) continue;
      erreicht.add(`${z},${s}`);
      offen.push([z - 1, s], [z + 1, s], [z, s - 1], [z, s + 1]);
    }
    expect(erreicht.size).toBe(
      gitter.flat().filter((feld) => feld !== " ").length
    );
  }
);

Then(
  "hat der Codestreifen von Rätsel {int} genau ein leeres Feld pro verwendeter Zahl",
  async ({ page }, nummer: number) => {
    const streifen = await leseCodestreifen(page, nummer);
    expect(streifen.map((feld) => Number(feld.zahl))).toEqual(
      await leseZahlen(page, nummer)
    );
    // Empty apart from its number: the solver writes the letter in.
    for (const feld of streifen) expect(feld.text).toBe(feld.zahl);
  }
);

Then(
  "hat der Codestreifen von Rätsel {int} höchstens {int} Felder",
  async ({ page }, nummer: number, hoechstens: number) => {
    const streifen = await leseCodestreifen(page, nummer);
    expect(streifen.length).toBeLessThanOrEqual(hoechstens);
  }
);

Then(
  "steht der Codestreifen von Rätsel {int} unter dem Gitter",
  async ({ page }, nummer: number) => {
    const seite = raetselseite(page, nummer);
    const gitter = (await seite.locator(".grid").boundingBox())!;
    const streifen = (await seite.locator(".code").boundingBox())!;
    expect(streifen.y).toBeGreaterThanOrEqual(gitter.y + gitter.height);
  }
);

Then(
  "sind die Schwarzfelder von Rätsel {int} auch im Druck schwarz",
  async ({ page }, nummer: number) => {
    await page.emulateMedia({ media: "print" });
    const stile = await raetselseite(page, nummer)
      .locator(".grid [data-black]")
      .evaluateAll((felder) =>
        felder.map((feld) => {
          const stil = getComputedStyle(feld);
          return {
            farbe: stil.backgroundColor,
            // Without "exact" the browser drops backgrounds when printing.
            druck: stil.getPropertyValue("print-color-adjust"),
          };
        })
      );
    expect(stile).not.toHaveLength(0);
    for (const stil of stile) {
      expect(stil).toEqual({ farbe: "rgb(0, 0, 0)", druck: "exact" });
    }
  }
);

Then(
  "sind die Felder von Gitter und Codestreifen von Rätsel {int} mindestens {int} mm groß",
  async ({ page }, nummer: number, mm: number) => {
    const groessen = await raetselseite(page, nummer)
      .locator(".grid [data-row], .code > li")
      .evaluateAll((felder) =>
        felder.map((feld) => {
          const { width, height } = feld.getBoundingClientRect();
          return (Math.min(width, height) * 25.4) / 96;
        })
      );
    expect(Math.min(...groessen)).toBeGreaterThanOrEqual(mm);
  }
);
