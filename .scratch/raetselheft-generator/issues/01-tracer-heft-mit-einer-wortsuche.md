# 01: Tracer: Heft mit einer Wortsuche

**What to build:** Ein Aufruf des Tools mit `--wortsuche 1`, `--seed`, `--words` und `--out` erzeugt ein Heft: eine eigenständige HTML-Datei mit einer A4-Seite, auf der eine Wortsuche steht. Der Heftersteller öffnet die Datei im Browser und sieht ein Buchstabengitter, darunter die gesuchten Wörter und darüber einen Titel. Dieses Ticket legt auch das Testgerüst an (playwright-bdd für die Hauptnaht, vitest für die Generatoren), weil das Repo noch keinen Quellcode und keine Tests enthält. Die Wortliste wird hier nur eingelesen (ein Wort pro Zeile, Großschreibung); die vollständige Normalisierung folgt in Ticket 02.

Maßgeblich ist die Spec im selben Verzeichnis, Abschnitte „Wortsuche", „Heft" und „Testing Decisions". Vorgehen laut Spec: zuerst die Gherkin-Szenarien, dann testgetrieben.

**Blocked by:** None (can start immediately)

**Status:** resolved

- [x] Gherkin-Szenarien für dieses Ticket stehen vor dem Code und laufen mit playwright-bdd gegen die erzeugte HTML-Datei
- [x] vitest ist eingerichtet und führt mindestens einen Test des Wortsuche-Generators aus
- [x] `--wortsuche 1 --seed <n> --words <pfad> --out <pfad>` schreibt genau eine HTML-Datei ohne Nebendateien und endet mit Rückgabecode 0
- [x] Alle Zufallsentscheidungen laufen über einen Zufallsgenerator, der aus dem Seed eine wiederholbare Folge liefert
- [x] Das Gitter hat 20×20 Felder und enthält 12 Wörter, sofern die Liste genug passende Wörter hat
- [x] Wörter liegen in allen acht Richtungen und dürfen sich kreuzen; ein Feld ist nur zulässig, wenn es frei ist oder denselben Buchstaben trägt
- [x] Restfelder sind zufällig mit A–Z gefüllt, mit ÄÖÜ nur wenn ein verstecktes Wort einen Umlaut hat
- [x] Die gesuchten Wörter stehen alphabetisch sortiert unter dem Gitter
- [x] Die Seite trägt den Titel aus Rätseltyp und laufender Nummer, ohne Regeltext und Fußzeile
- [x] Die Rätselseite ist ein eigener Seitenabschnitt mit Maßen in Millimetern und läuft im gedruckten A4-PDF nicht über eine Seite hinaus
- [x] Gitterfelder tragen maschinenlesbare Merkmale (Zeile, Spalte, Buchstabe, Zugehörigkeit zu einem versteckten Wort)
- [x] Wörter werden beim Einfügen ins HTML maskiert
- [x] Der Wortsuche-Generator ist eine reine Funktion und gibt Gitter und Lage jedes Worts (Startfeld, Richtung) zurück

## Comments

- 2026-11-10: Umgesetzt auf Branch `raetselheft-generator` (Merge von `ticket-01`).
