# 06: Tracer: Zahlenkreuzworträtsel im Heft

**What to build:** Ein Aufruf mit `--zahlen 1` erzeugt ein Heft mit einem Zahlenkreuzworträtsel auf einer A4-Seite: ein zusammenhängendes Kreuzwortgitter mit Schwarzfeldern, in dem jedes weiße Feld eine kleine Zahl in der Ecke trägt, und darunter ein Codestreifen mit einem Feld pro verwendeter Zahl. Jede Zahl steht für genau einen Buchstaben, alle Wörter stammen aus der Wortliste. Lässt sich ein Gitter nicht füllen, versucht das Tool von selbst ein anderes Muster; nach 50 erfolglosen Versuchen bricht es mit Fehler ab und schreibt kein Heft.

Startwort, Stufe und die Prüfung auf Mehrdeutigkeit gehören nicht zu diesem Ticket (Tickets 07 und 08). Das Rätsel erscheint hier ohne eingetragenes Startwort.

Maßgeblich ist die Spec im selben Verzeichnis, Abschnitt „Zahlenkreuzworträtsel" (User Stories 31 bis 36, 43 bis 45, 51) und „Testing Decisions". Die Spec hält fest, warum der frühere Versuch scheiterte: erst das Muster festlegen, dann passende Wörter suchen.

**Blocked by:** 02 (Wortliste: Normalisierung und Standardliste)

**Status:** resolved

- [x] Gherkin-Szenarien für dieses Ticket stehen vor dem Code
- [x] `--zahlen <n>` erzeugt n Rätselseiten mit Titel aus Rätseltyp und laufender Nummer
- [x] `--zahlen-groesse <n>` setzt die Kantenlänge (Standard 13)
- [x] Gittermuster: Zeilen und Spalten mit geradem Index tragen Wörter, Felder mit zwei ungeraden Koordinaten sind schwarz, weitere Schwarzfelder sind punktsymmetrisch gesetzt
- [x] Ein Muster ist nur gültig, wenn kein Wort zwei Buchstaben lang ist, kein Wort länger ist als das längste Wort der Liste, alle weißen Felder zusammenhängen und jedes weiße Feld zu mindestens einem Wort ab drei Buchstaben gehört
- [x] Gefüllt wird per Backtracking; als Nächstes kommt immer der Wortplatz mit den wenigsten passenden Wörtern
- [x] Jeder Füllversuch hat ein Schrittlimit; ist es erreicht, wird aus dem Seed ein neues Muster abgeleitet
- [x] Nach 50 erfolglosen Versuchen: verständliche Meldung, Rückgabecode ungleich 0, keine Ausgabedatei (Szenario: unfüllbares Gitter mit winziger Wortliste)
- [x] Die im Gitter vorkommenden Buchstaben werden gemischt und ab 1 durchnummeriert; Umlaute bekommen eigene Zahlen
- [x] Gleiche Zahl bedeutet überall denselben Buchstaben und umgekehrt
- [x] Der Codestreifen hat ein Feld pro verwendeter Zahl, höchstens 29
- [x] Kein Wort kommt im Gitter zweimal vor
- [x] Schwarzfelder erscheinen auch im gedruckten PDF schwarz; die Felder sind groß genug zum Hineinschreiben; die Seite läuft nicht über A4 hinaus
- [x] Gitterfelder tragen maschinenlesbare Merkmale (Zeile, Spalte, Zahl, Lösungsbuchstabe, Schwarzfeld)
- [x] Der Generator ist eine reine Funktion und gibt Lösungsgitter mit Schwarzfeldern und die Zuordnung Buchstabe zu Zahl zurück
- [x] vitest-Eigenschaftstests über etwa 200 Seeds: alle Wörter stammen aus der Liste, keines doppelt, Zuordnung eineindeutig, Muster ohne Wortlänge 2, zusammenhängend und punktsymmetrisch
- [x] vitest: gleicher Seed ergibt dasselbe Rätselobjekt
- [x] Ein Heft mit Standardliste und Standardgröße entsteht in wenigen Sekunden

## Comments

- 2026-11-10: Umgesetzt auf Branch `raetselheft-generator` (Merge von `ticket-06`).
