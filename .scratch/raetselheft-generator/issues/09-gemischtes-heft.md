# 09: Gemischtes Heft

**What to build:** Der Heftersteller erzeugt mit einem Aufruf ein Heft, das Wortsuchen und Zahlenkreuzworträtsel mischt (`--wortsuche <n> --zahlen <m>`). Die Typen wechseln sich ab, kein Wort kommt im ganzen Heft zweimal vor, und am Ende stehen die Lösungen beider Typen in derselben Reihenfolge wie die Rätsel. Die Lösung eines Zahlenkreuzworträtsels zeigt das ausgefüllte Gitter und den ausgefüllten Codestreifen. Hefte mit nur einem Typ funktionieren weiterhin.

Maßgeblich ist die Spec im selben Verzeichnis, Abschnitte „Heft und Aufruf" (User Stories 1 bis 4), „Wortliste" (User Story 19), „Lösungen" (User Story 56) und „Heft".

**Blocked by:** 05 (Lösungsseiten für Wortsuchen), 06 (Tracer: Zahlenkreuzworträtsel im Heft)

**Status:** resolved

- [x] Gherkin-Szenarien für dieses Ticket stehen vor dem Code
- [x] Rätselseiten wechseln die Typen ab, beginnend mit der Wortsuche; ist ein Typ aufgebraucht, folgen die restlichen des anderen
- [x] Die laufende Nummer im Titel zählt je Typ
- [x] Ein Heft mit nur Wortsuchen und ein Heft mit nur Zahlenkreuzworträtseln lassen sich erzeugen
- [x] Kein Wort kommt im Heft zweimal vor; ein verwendetes Wort steht den folgenden Rätseln nicht mehr zur Verfügung
- [x] Die Lösung eines Zahlenkreuzworträtsels zeigt das ausgefüllte Gitter und den ausgefüllten Codestreifen, verkleinert im Raster 3×3
- [x] Die Lösungsseiten folgen nach allen Rätselseiten, in derselben Reihenfolge und mit denselben Titeln wie die Rätsel
- [x] Seitenzahl des gedruckten A4-PDFs = Anzahl Rätsel + aufgerundet(Anzahl Rätsel / 9), gezählt über beide Typen
- [x] Gleicher Seed ergibt auch für ein gemischtes Heft eine bytegleiche Datei

## Comments

- 2026-11-10: Umgesetzt auf Branch `raetselheft-generator` (Merge von `ticket-09`).
