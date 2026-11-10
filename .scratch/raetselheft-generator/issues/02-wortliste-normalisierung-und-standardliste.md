# 02: Wortliste: Normalisierung und Standardliste

**What to build:** Der Heftersteller kann beliebige, auch unsaubere Wortlisten verwenden, und ein Aufruf ohne `--words` funktioniert mit einer mitgelieferten mittleren Liste. Der Löser sieht richtig geschriebene Wörter: Umlaute bleiben, ß erscheint als SS. Fehlt die Liste oder enthält sie zu wenige brauchbare Wörter, bekommt der Heftersteller eine klare Fehlermeldung statt eines Hefts.

Maßgeblich ist die Spec im selben Verzeichnis, Abschnitte „Wortliste" und „Schreibweise" (User Stories 12 bis 18, 20, 21).

**Blocked by:** 01 (Tracer: Heft mit einer Wortsuche)

**Status:** resolved

- [x] Gherkin-Szenarien für dieses Ticket stehen vor dem Code
- [x] Groß- und Kleinschreibung in der Wortliste ist egal; im Heft stehen nur Großbuchstaben
- [x] ß wird zu SS; Ä, Ö und Ü bleiben als Umlaute erhalten
- [x] Doppelte Einträge und Leerzeilen werden ignoriert
- [x] Einträge mit anderen Zeichen als A–Z und ÄÖÜ (nach der Umwandlung) werden übersprungen
- [x] Die mittlere Liste ist einmalig aus der vollen Liste abgeleitet (alle Wörter mit 3 bis 7 Buchstaben, etwa 37.000 Einträge) und liegt im Repo
- [x] Ohne `--words` wird die mittlere Liste verwendet
- [x] Die kleine Liste mit 99 Wörtern bleibt für winzige Testgitter erhalten
- [x] Fehlende Wortliste: verständliche Meldung, Rückgabecode ungleich 0, keine Ausgabedatei
- [x] Zu wenige brauchbare Wörter: verständliche Meldung, Rückgabecode ungleich 0, keine Ausgabedatei
- [x] Kein Test lädt die volle Liste mit 36 MB

## Comments

- 2026-11-10: Umgesetzt auf Branch `raetselheft-generator` (Merge von `ticket-02`).
