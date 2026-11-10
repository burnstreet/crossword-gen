# 05: Lösungsseiten für Wortsuchen

**What to build:** Der Löser findet alle Lösungen gesammelt am Ende des Hefts, verkleinert zu neun Stück pro A4-Seite. Jede Lösung trägt denselben Titel wie ihr Rätsel und zeigt die Lage der Wörter farbig hinterlegt, auch im Ausdruck. Ein Heft mit mehreren Wortsuchen (`--wortsuche <n>`) hat eine Rätselseite je Rätsel und danach die Lösungsseiten.

Maßgeblich ist die Spec im selben Verzeichnis, Abschnitte „Seiten und Druck", „Lösungen" (User Stories 47, 48, 52 bis 55) und „Heft".

**Blocked by:** 01 (Tracer: Heft mit einer Wortsuche)

**Status:** resolved

- [x] Gherkin-Szenarien für dieses Ticket stehen vor dem Code
- [x] `--wortsuche <n>` mit n größer 1 erzeugt n Rätselseiten mit laufender Nummer im Titel
- [x] Die Lösungen stehen nach allen Rätselseiten, in derselben Reihenfolge wie die Rätsel
- [x] Lösungsseiten zeigen ein Raster 3×3 mit verkleinerten Gittern, also neun Lösungen pro A4-Seite
- [x] Jede Lösung trägt denselben Titel wie das zugehörige Rätsel
- [x] In der Lösung sind genau die Felder der versteckten Wörter farbig hinterlegt
- [x] Die Markierung erscheint auch im gedruckten PDF farbig
- [x] Seitenzahl des gedruckten A4-PDFs = Anzahl Rätsel + aufgerundet(Anzahl Rätsel / 9)
- [x] Keine Rätselseite und keine Lösungsseite läuft über eine A4-Seite hinaus

## Comments

- 2026-11-10: Umgesetzt auf Branch `raetselheft-generator` (Merge von `ticket-05`).
