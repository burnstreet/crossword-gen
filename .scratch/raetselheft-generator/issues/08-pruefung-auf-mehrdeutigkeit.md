# 08: Prüfung auf Mehrdeutigkeit

**What to build:** Der Löser muss im Zahlenkreuzworträtsel keine Zahl raten: Kein erzeugtes Gitter enthält eine Zahl, die ebenso gut für einen anderen, sonst unbenutzten Buchstaben stehen könnte und trotzdem lauter richtige Wörter ergäbe. Beispiel aus der Spec: ein einzelnes H in HAUS, wenn M und L sonst nicht vorkommen und MAUS und LAUS in der Liste stehen.

Eine vollständige Prüfung auf eindeutige Lösbarkeit (etwa Vertauschen zweier verwendeter Buchstaben) gehört ausdrücklich nicht dazu.

Maßgeblich ist die Spec im selben Verzeichnis, Abschnitt „Zahlenkreuzworträtsel" (User Story 42a) und „Testing Decisions", zweite Naht.

**Blocked by:** 06 (Tracer: Zahlenkreuzworträtsel im Heft)

**Status:** resolved

- [x] Der vitest-Test steht vor dem Code
- [x] Für jeden Buchstaben im gefüllten Gitter wird jeder im Gitter unbenutzte Buchstabe an seiner Stelle eingesetzt; ergeben sich an allen betroffenen Wortplätzen wieder Wörter der Liste, gilt das Gitter als mehrdeutig
- [x] Ein mehrdeutiges Gitter wird verworfen und zählt als erfolgloser Versuch im Sinne der Grenze von 250 Versuchen
- [x] Geprüft wird gegen die ganze geladene Wortliste, auch gegen Wörter, die im Heft schon verwendet sind
- [x] Gezielter Testfall mit einer Wortliste, die HAUS, MAUS und LAUS enthält: Der Generator liefert kein Gitter, in dem H, M oder L austauschbar ist
- [x] vitest-Eigenschaftstest über etwa 200 Seeds: In keinem erzeugten Gitter lässt sich ein Buchstabe durch einen unbenutzten ersetzen, sodass wieder nur Wörter der Liste entstehen
- [x] Ein Heft mit Standardliste und Standardgröße entsteht weiterhin in wenigen Sekunden

## Comments

- 2026-11-10: Umgesetzt auf Branch `raetselheft-generator` (Merge von `ticket-08`).
