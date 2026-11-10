# 04: Seed und Parameterprüfung

**What to build:** Der Heftersteller kann ein gelungenes Heft jederzeit wieder erzeugen: Mit Seed ergibt derselbe Aufruf dieselbe Datei, ohne Seed würfelt das Tool einen und gibt ihn auf der Konsole aus. Ungültige Aufrufe scheitern sofort mit einer verständlichen Meldung und hinterlassen keine Ausgabedatei. Ein Aufruf ohne `--out` schreibt nach `heft.html`.

Maßgeblich ist die Spec im selben Verzeichnis, Abschnitte „Heft und Aufruf", „Seed und Wiederholbarkeit" (User Stories 5 bis 11) und „Kommandozeile (Vertrag)".

**Blocked by:** 01 (Tracer: Heft mit einer Wortsuche)

**Status:** resolved

- [x] Gherkin-Szenarien für dieses Ticket stehen vor dem Code
- [x] Gleicher Seed, gleiche Wortliste und gleiche Optionen ergeben eine bytegleiche Datei; das HTML enthält weder Datum noch Laufzeitangaben
- [x] Verschiedene Seeds ergeben verschiedene Dateien
- [x] Ohne `--seed` wird ein zufälliger Seed gewählt und auf der Konsole ausgegeben; ein Lauf mit diesem Seed ergibt dieselbe Datei
- [x] Zwei Läufe ohne Seed ergeben verschiedene Hefte
- [x] Die eingebaute Zufallsfunktion der Laufzeit wird nur zum Würfeln eines fehlenden Seeds benutzt
- [x] Ohne `--out` heißt die Ausgabedatei `heft.html`
- [x] Keine Rätsel angefordert (beide Anzahlen 0): verständliche Meldung, Rückgabecode ungleich 0, keine Ausgabedatei
- [x] Negative Anzahl, nicht ganzzahlige Angabe oder zu kleines Gitter: verständliche Meldung, Rückgabecode ungleich 0, keine Ausgabedatei
- [x] Bei jedem Fehler bleibt keine neue Ausgabedatei zurück

## Comments

- 2026-11-10: Umgesetzt auf Branch `raetselheft-generator` (Merge von `ticket-04`).
