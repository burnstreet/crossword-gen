import { readFileSync } from "node:fs";
import path from "node:path";
import { expect, type Page } from "@playwright/test";
import { Then, WORTLISTE, type Aufruf } from "./fixtures";
import { leseGesuchteWoerter, leseGitter, loesung, raetselseite } from "./heft";

/** A cell of a Zahlenkreuzworträtsel as the Heft exposes it. */
type Zahlenfeld = {
  zeile: number;
  spalte: number;
  schwarz: boolean;
  zahl: string | undefined;
  buchstabe: string | undefined;
  start: boolean;
  /** The letter written into the cell, empty if the solver has to fill it. */
  eingetragen: string;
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
          start: "start" in daten,
          eingetragen: feld.querySelector(".letter")?.textContent ?? "",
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
        eingetragen: feld.querySelector(".letter")?.textContent ?? "",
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
  "zeigt jedes weiße Feld außerhalb des Startworts von Rätsel {int} nur seine Zahl in der oberen linken Ecke",
  async ({ page }, nummer: number) => {
    const weiss = (await leseZahlenfelder(page, nummer)).filter(
      (feld) => !feld.schwarz && !feld.start
    );
    expect(weiss).not.toHaveLength(0);
    for (const feld of weiss) {
      expect(feld.zahl).toMatch(/^[1-9]\d*$/);
      expect(feld.text).toBe(feld.zahl);
    }
    const lagen = await raetselseite(page, nummer)
      .locator(".grid [data-number]:not([data-start])")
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

/** The scenario's word list in upper case. */
function leseWortliste(aufruf: Aufruf): Set<string> {
  const text = readFileSync(path.join(aufruf.ordner, WORTLISTE), "utf8");
  return new Set(text.toUpperCase().split(/\r?\n/));
}

Then(
  "stammt jedes Wort im Zahlengitter von Rätsel {int} aus der Wortliste",
  async ({ page, aufruf }, nummer: number) => {
    const liste = leseWortliste(aufruf);
    const woerter = await leseWoerter(page, nummer);
    expect(woerter).not.toHaveLength(0);
    for (const wort of woerter) expect(liste.has(wort), wort).toBe(true);
  }
);

Then(
  "lässt sich in Rätsel {int} kein Buchstabe durch einen unbenutzten ersetzen, sodass wieder nur Wörter der Wortliste entstehen",
  async ({ page, aufruf }, nummer: number) => {
    const liste = leseWortliste(aufruf);
    const woerter = await leseWoerter(page, nummer);
    expect(woerter).not.toHaveLength(0);
    const benutzt = new Set(woerter.join(""));
    const unbenutzt = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜ"].filter(
      (buchstabe) => !benutzt.has(buchstabe)
    );
    for (const alt of benutzt) {
      for (const neu of unbenutzt) {
        const ersetzt = woerter.map((wort) => wort.split(alt).join(neu));
        expect(
          ersetzt.every((wort) => liste.has(wort)),
          `${alt} könnte auch ${neu} sein`
        ).toBe(false);
      }
    }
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
  "hat der Codestreifen von Rätsel {int} genau ein Feld pro verwendeter Zahl",
  async ({ page }, nummer: number) => {
    const streifen = await leseCodestreifen(page, nummer);
    expect(streifen.map((feld) => Number(feld.zahl))).toEqual(
      await leseZahlen(page, nummer)
    );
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

/** The Startwort cells and the solution letters of the grid. */
async function leseStartwort(page: Page, nummer: number) {
  const felder = await leseZahlenfelder(page, nummer);
  return { felder, start: felder.filter((feld) => feld.start) };
}

Then(
  "ist im Gitter von Rätsel {int} genau ein Startwort eingetragen",
  async ({ page }, nummer: number) => {
    const { start } = await leseStartwort(page, nummer);
    expect(start.length).toBeGreaterThanOrEqual(3);
    for (const feld of start) expect(feld.eingetragen).toBe(feld.buchstabe);
    // The marked cells are a whole word of the grid: one line, no gap, and
    // black or the edge on both ends.
    const quer = start.every((feld) => feld.zeile === start[0].zeile);
    const hoch = start.every((feld) => feld.spalte === start[0].spalte);
    expect(quer || hoch).toBe(true);
    const gitter = await leseLoesung(page, nummer);
    const zeile = start[0].zeile;
    const spalte = start[0].spalte;
    const linie = quer ? gitter[zeile] : gitter.map((z) => z[spalte]);
    const von = quer ? start[0].spalte : start[0].zeile;
    const wort = start.map((feld) => feld.buchstabe).join("");
    expect(linie.slice(von, von + start.length).join("")).toBe(wort);
    expect(linie[von - 1] ?? " ").toBe(" ");
    expect(linie[von + start.length] ?? " ").toBe(" ");
  }
);

Then(
  "zeigt kein anderes weißes Feld von Rätsel {int} einen Buchstaben",
  async ({ page }, nummer: number) => {
    const { felder } = await leseStartwort(page, nummer);
    for (const feld of felder) {
      if (!feld.schwarz && !feld.start) expect(feld.eingetragen).toBe("");
    }
  }
);

Then(
  "stehen die Buchstaben des Startworts von Rätsel {int} im Codestreifen",
  async ({ page }, nummer: number) => {
    const { start } = await leseStartwort(page, nummer);
    const streifen = await leseCodestreifen(page, nummer);
    for (const feld of start) {
      const eintrag = streifen.find((li) => li.zahl === feld.zahl);
      expect(eintrag?.eingetragen, `Zahl ${feld.zahl}`).toBe(feld.buchstabe);
    }
  }
);

Then(
  "sind alle anderen Felder des Codestreifens von Rätsel {int} leer",
  async ({ page }, nummer: number) => {
    const { start } = await leseStartwort(page, nummer);
    const verraten = new Set(start.map((feld) => feld.zahl));
    for (const li of await leseCodestreifen(page, nummer)) {
      if (!verraten.has(li.zahl)) expect(li.text).toBe(li.zahl);
    }
  }
);

Then(
  "bleiben Felder von Rätsel {int} außerhalb des Startworts leer, auch mit Zahl eines Startwortbuchstabens",
  async ({ page }, nummer: number) => {
    const { felder, start } = await leseStartwort(page, nummer);
    const verraten = new Set(start.map((feld) => feld.zahl));
    const gleich = felder.filter(
      (feld) => !feld.schwarz && !feld.start && verraten.has(feld.zahl)
    );
    // A letter of the Startwort that occurs nowhere else would prove nothing.
    expect(gleich).not.toHaveLength(0);
    for (const feld of gleich) expect(feld.text).toBe(feld.zahl);
  }
);

async function verschiedeneBuchstaben(page: Page, nummer: number) {
  const { start } = await leseStartwort(page, nummer);
  return new Set(start.map((feld) => feld.buchstabe)).size;
}

Then(
  "hat das Startwort von Rätsel {int} mindestens {int} verschiedene Buchstaben",
  async ({ page }, nummer: number, mindestens: number) => {
    expect(await verschiedeneBuchstaben(page, nummer)).toBeGreaterThanOrEqual(
      mindestens
    );
  }
);

Then(
  "hat das Startwort von Rätsel {int} {int} bis {int} verschiedene Buchstaben",
  async ({ page }, nummer: number, von: number, bis: number) => {
    const anzahl = await verschiedeneBuchstaben(page, nummer);
    expect(anzahl).toBeGreaterThanOrEqual(von);
    expect(anzahl).toBeLessThanOrEqual(bis);
  }
);

Then(
  "hat das Startwort von Rätsel {int} genau {int} verschiedene Buchstaben",
  async ({ page }, nummer: number, genau: number) => {
    expect(await verschiedeneBuchstaben(page, nummer)).toBe(genau);
  }
);

Then(
  "stehen im Codestreifen von Lösung {int} Zahl und Buchstabe jedes Felds untereinander, mindestens {float} mm und {float} mm groß",
  async ({ page }, nummer: number, mmZahl: number, mmBuchstabe: number) => {
    const felder = await loesung(page, nummer)
      .locator(".code > li")
      .evaluateAll((lis) =>
        lis.map((li) => {
          const mm = (px: number) => (px * 25.4) / 96;
          const lage = (teil: Element) => {
            const text = document.createRange();
            text.selectNodeContents(teil);
            const { top, bottom, left, right } = text.getBoundingClientRect();
            return {
              top,
              bottom,
              left,
              right,
              schrift: mm(parseFloat(getComputedStyle(teil).fontSize)),
            };
          };
          return {
            feld: li.getBoundingClientRect().toJSON(),
            zahl: lage(li.querySelector(".number")!),
            buchstabe: lage(li.querySelector(".letter")!),
          };
        })
      );
    expect(felder).not.toHaveLength(0);
    for (const { feld, zahl, buchstabe } of felder) {
      // The boxes are those of the text lines, a little taller than the ink,
      // so they may touch or cross the border by a pixel.
      expect(zahl.bottom).toBeLessThanOrEqual(buchstabe.top + 1);
      expect(zahl.top).toBeGreaterThanOrEqual(feld.top - 1);
      expect(buchstabe.bottom).toBeLessThanOrEqual(feld.bottom + 1);
      expect(Math.min(zahl.left, buchstabe.left)).toBeGreaterThanOrEqual(
        feld.left
      );
      expect(Math.max(zahl.right, buchstabe.right)).toBeLessThanOrEqual(
        feld.right
      );
      expect(zahl.schrift).toBeGreaterThanOrEqual(mmZahl);
      expect(buchstabe.schrift).toBeGreaterThanOrEqual(mmBuchstabe);
    }
  }
);
