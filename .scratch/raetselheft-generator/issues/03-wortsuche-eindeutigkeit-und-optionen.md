# 03: Wortsuche: Eindeutigkeit und Optionen

**What to build:** Der Löser findet jedes gesuchte Wort genau einmal im Gitter, die Lösung ist also eindeutig. Der Heftersteller kann Gittergröße und Wortanzahl der Wortsuche ändern und bekommt auch dann ein Rätsel, wenn nicht alle Wörter ins Gitter passen: Es erscheint dann mit weniger Wörtern.

Maßgeblich ist die Spec im selben Verzeichnis, Abschnitt „Wortsuche" (User Stories 26, 28 bis 30) und „Testing Decisions", zweite Naht.

**Blocked by:** 01 (Tracer: Heft mit einer Wortsuche)

**Status:** resolved

- [x] Gherkin-Szenarien für dieses Ticket stehen vor dem Code
- [x] Nach dem Füllen der Restfelder wird jedes versteckte Wort in allen acht Richtungen gezählt; kommt eines mehrfach vor, wird neu gefüllt
- [x] Im fertigen Heft steht jedes Wort der Liste unter dem Gitter genau einmal im Gitter
- [x] `--wortsuche-groesse <n>` setzt die Kantenlänge (Standard 20)
- [x] `--wortsuche-woerter <n>` setzt die Wortanzahl (Standard 12)
- [x] Gezogen werden nur Wörter mit 4 bis 12 Buchstaben, höchstens so lang wie die Kantenlänge; platziert wird der Länge nach absteigend
- [x] Findet ein Wort keinen Platz, wird ein anderes gezogen; gehen die Kandidaten aus, erscheint das Rätsel mit weniger Wörtern und der Lauf endet erfolgreich
- [x] vitest-Eigenschaftstest über etwa 200 Seeds: jedes Wortsuche-Wort ist genau einmal im Gitter vorhanden
- [x] vitest: gleicher Seed ergibt dasselbe Rätselobjekt

## Comments

- 2026-11-10: Umgesetzt auf Branch `raetselheft-generator` (Merge von `ticket-03`).
