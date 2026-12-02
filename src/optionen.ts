import { MAX_WORTSUCHE_WOERTER } from "./heft";
import { STUFEN, isZahlenGroesse } from "./zahlenkreuzwort";

/** Allowed range per whole-number option; options not passed are skipped. */
const BEREICH: Record<string, [min: number, max: number]> = {
  wortsuche: [0, Infinity],
  zahlen: [0, Infinity],
  // The generator keeps 32 bits of the seed, so larger seeds would repeat smaller ones.
  seed: [0, 2 ** 32 - 1],
  wortsucheGroesse: [4, Infinity],
  wortsucheWoerter: [1, Infinity],
  versuche: [1, Infinity],
};

const GANZE_ZAHL = /^\d+$/;

/** Returns a German error message for the first invalid option, or undefined. */
export function pruefeOptionen(
  optionen: Record<string, unknown>
): string | undefined {
  for (const [name, [min, max]] of Object.entries(BEREICH)) {
    const wert = optionen[name];
    if (wert === undefined) continue;
    const zahl = Number(wert);
    if (!GANZE_ZAHL.test(String(wert)) || zahl < min || zahl > max) {
      const flag = "--" + name.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());
      return max === Infinity
        ? `${flag} muss eine ganze Zahl ab ${min} sein (Angabe: ${wert}).`
        : `${flag} muss eine ganze Zahl von ${min} bis ${max} sein (Angabe: ${wert}).`;
    }
  }
  if (Number(optionen.wortsucheWoerter) > MAX_WORTSUCHE_WOERTER) {
    return `--wortsuche-woerter darf höchstens ${MAX_WORTSUCHE_WOERTER} sein, mehr Wörter passen nicht lesbar unter das Gitter (Angabe: ${optionen.wortsucheWoerter}).`;
  }
  const stufe = optionen.schwierigkeit;
  if (stufe !== undefined && !(STUFEN as readonly unknown[]).includes(stufe)) {
    return `--schwierigkeit muss leicht, mittel oder schwer sein (Angabe: ${stufe}).`;
  }
  const groesse = optionen.zahlenGroesse;
  if (
    groesse !== undefined &&
    !(GANZE_ZAHL.test(String(groesse)) && isZahlenGroesse(Number(groesse)))
  ) {
    return `--zahlen-groesse muss eine ungerade ganze Zahl ab 3 sein (Angabe: ${groesse}).`;
  }
  if (!Number(optionen.wortsuche) && !Number(optionen.zahlen)) {
    return "Keine Rätsel angefordert: --wortsuche oder --zahlen muss größer als 0 sein.";
  }
}
