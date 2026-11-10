/** Smallest allowed value per whole-number option; options not passed are skipped. */
const MINIMUM: Record<string, number> = {
  wortsuche: 0,
  zahlen: 0,
  seed: -Infinity,
  wortsucheGroesse: 4,
  wortsucheWoerter: 1,
  zahlenGroesse: 5,
};

/** Returns a German error message for the first invalid option, or undefined. */
export function pruefeOptionen(
  optionen: Record<string, unknown>
): string | undefined {
  for (const [name, minimum] of Object.entries(MINIMUM)) {
    const wert = optionen[name];
    if (wert === undefined) continue;
    if (!Number.isSafeInteger(Number(wert)) || Number(wert) < minimum) {
      const flag = "--" + name.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());
      return minimum === -Infinity
        ? `${flag} muss eine ganze Zahl sein (Angabe: ${wert}).`
        : `${flag} muss eine ganze Zahl ab ${minimum} sein (Angabe: ${wert}).`;
    }
  }
  if (!Number(optionen.wortsuche) && !Number(optionen.zahlen)) {
    return "Keine Rätsel angefordert: --wortsuche oder --zahlen muss größer als 0 sein.";
  }
}
