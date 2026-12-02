import { describe, expect, it } from "vitest";
import { pruefeOptionen } from "../src/optionen";

describe("pruefeOptionen", () => {
  it("accepts a valid call", () => {
    expect(pruefeOptionen({ wortsuche: 2, zahlen: 1 })).toBeUndefined();
  });

  it("rejects a call without any puzzle", () => {
    expect(pruefeOptionen({ wortsuche: 0 })).toMatch(/Keine Rätsel/);
    expect(pruefeOptionen({ wortsuche: 0, zahlen: 0 })).toMatch(/Keine Rätsel/);
  });

  it.each([
    ["wortsuche", -1],
    ["wortsuche", 1.5],
    ["zahlen", NaN],
    ["seed", 0.5],
    ["seed", -1],
    ["seed", 2 ** 32],
    ["seed", ""],
    ["seed", "1e3"],
    ["seed", "0x10"],
    ["wortsuche", ""],
    ["wortsucheGroesse", 3],
    ["wortsucheWoerter", 0],
    ["wortsucheWoerter", 71],
    ["zahlenGroesse", 2],
    ["versuche", 0],
    ["versuche", 1.5],
  ])("rejects %s = %s and names the option", (key, value) => {
    const flag = "--" + key.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());
    expect(pruefeOptionen({ wortsuche: 1, [key]: value })).toContain(flag);
  });

  it("accepts the three Stufen and refuses any other", () => {
    for (const stufe of ["leicht", "mittel", "schwer"]) {
      expect(
        pruefeOptionen({ zahlen: 1, schwierigkeit: stufe })
      ).toBeUndefined();
    }
    expect(pruefeOptionen({ zahlen: 1, schwierigkeit: "extrem" })).toContain(
      "--schwierigkeit muss leicht, mittel oder schwer sein"
    );
  });

  it("accepts options at their lower bound", () => {
    expect(
      pruefeOptionen({
        wortsuche: 1,
        wortsucheGroesse: 4,
        wortsucheWoerter: 1,
        zahlenGroesse: 5,
        versuche: 1,
      })
    ).toBeUndefined();
  });

  it.each([6, 12, "12"])("rejects the even Zahlen edge length %s", (value) => {
    expect(pruefeOptionen({ zahlen: 1, zahlenGroesse: value })).toMatch(
      /--zahlen-groesse muss eine ungerade ganze Zahl ab 3 sein/
    );
  });

  it("accepts the odd Zahlen edge length 3", () => {
    expect(pruefeOptionen({ zahlen: 1, zahlenGroesse: 3 })).toBeUndefined();
  });
});
