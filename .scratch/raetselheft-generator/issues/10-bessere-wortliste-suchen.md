# 10: Bessere Wortliste suchen

**What to build:** Der Löser trifft in den Rätseln auf geläufige deutsche Grundformen statt auf Flexionsformen und Eigennamen. Dazu wird eine bessere deutsche Wortliste gesucht, bewertet und, wenn sie besser ist, zur Quelle der mitgelieferten mittleren Liste gemacht. Die heutige volle Liste hat etwa 2,19 Millionen Einträge, davon viele Flexionsformen und Eigennamen, und nur rund 16.400 Wörter mit 3 bis 6 Buchstaben; kurze Wörter sind für das Zahlenkreuzworträtsel der Engpass.

Hinweis: Die Spec im selben Verzeichnis führt diese Suche unter „Out of Scope". Dieses Ticket hebt den Eintrag auf Wunsch des Hefterstellers auf. Die Bereinigung der vollen Liste von Hand bleibt außerhalb des Umfangs.

**Blocked by:** 02 (Wortliste: Normalisierung und Standardliste)

**Status:** resolved

- [x] Mindestens drei frei verfügbare deutsche Wortlisten sind aus Primärquellen geprüft
- [x] Ein Befund im Repo nennt je Kandidat: Quelle, Lizenz, Umfang, Anteil Grundformen, Anteil Eigennamen, Anzahl Wörter je Länge von 3 bis 12 Buchstaben, Umgang mit Umlauten und ß
- [x] Der Befund enthält eine begründete Empfehlung, oder die begründete Aussage, dass kein Kandidat besser ist als die heutige Liste
- [x] Die Lizenz der empfohlenen Liste erlaubt das Ablegen im Repo; Quelle und Lizenz sind im Repo vermerkt
- [x] Wird eine Liste empfohlen: Die mittlere Standardliste ist neu aus ihr abgeleitet und enthält genug Wörter mit 3 bis 7 Buchstaben, dass ein 13×13-Zahlenkreuzworträtsel weiterhin in wenigen Sekunden entsteht
- [x] Wird eine Liste empfohlen: Eine Stichprobe von 100 zufälligen Wörtern der neuen mittleren Liste enthält deutlich weniger Flexionsformen und Eigennamen als dieselbe Stichprobe der alten; beide Zählungen stehen im Befund
- [x] Alle vorhandenen Szenarien und Eigenschaftstests laufen mit der neuen Standardliste durch
- [x] Kein Test lädt eine Liste mit mehreren Megabyte

## Comments

- 2026-11-10: Umgesetzt auf Branch `raetselheft-generator` (Merge von `ticket-10`).
