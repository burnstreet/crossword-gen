# 07: Startwort und Stufe

**What to build:** Der Löser bekommt im Zahlenkreuzworträtsel einen Einstieg: Genau ein Startwort ist im Gitter schon eingetragen, und seine Buchstaben stehen auch im Codestreifen. Der Heftersteller wählt mit `--schwierigkeit` die Stufe (leicht, mittel, schwer). Sie bestimmt, wie viele verschiedene Buchstaben das Startwort verrät, und steht im Titel der Rätselseite.

Maßgeblich ist die Spec im selben Verzeichnis, Abschnitt „Zahlenkreuzworträtsel" (User Stories 37 bis 42).

**Blocked by:** 06 (Tracer: Zahlenkreuzworträtsel im Heft)

**Status:** resolved

- [x] Gherkin-Szenarien für dieses Ticket stehen vor dem Code
- [x] `--schwierigkeit <stufe>` nimmt leicht, mittel oder schwer an; Standard ist mittel
- [x] Unbekannte Stufe: verständliche Meldung, Rückgabecode ungleich 0, keine Ausgabedatei
- [x] Das Startwort wird nach der Zahl verschiedener Buchstaben gewählt: leicht mindestens 6, mittel 4 bis 5, schwer 3
- [x] Gibt es kein passendes Wort im Gitter, gilt das mit dem geringsten Abstand zur Vorgabe
- [x] Auf der Rätselseite ist genau ein Startwort im Gitter eingetragen
- [x] Die Buchstaben des Startworts sind im Codestreifen eingetragen
- [x] Andere Felder mit denselben Zahlen bleiben im Gitter leer
- [x] Der Titel der Rätselseite nennt die Stufe
- [x] Der Generator gibt das Startwort mit seiner Lage zurück

## Comments

- 2026-11-10: Umgesetzt auf Branch `raetselheft-generator` (Merge von `ticket-07`).
