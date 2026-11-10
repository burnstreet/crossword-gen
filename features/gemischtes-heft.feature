# language: de
Funktionalität: Gemischtes Heft
  Der Heftersteller mischt Wortsuchen und Zahlenkreuzworträtsel in einem Heft.
  Die Typen wechseln sich ab, kein Wort kommt zweimal vor, und am Ende stehen
  die Lösungen beider Typen in der Reihenfolge der Rätsel.

  Grundlage:
    Angenommen die Wortliste aus "words/mittel.txt"

  Szenario: Die Typen wechseln sich ab, beginnend mit der Wortsuche
    Wenn ich das Tool mit "--wortsuche 2 --zahlen 2 --zahlen-groesse 9 --seed 7 --words woerter.txt --out heft.html" aufrufe
    Und ich das Heft "heft.html" öffne
    Dann endet der Aufruf mit Rückgabecode 0
    Und trägt Rätsel 1 den Titel "Wortsuche 1"
    Und trägt Rätsel 2 den Titel "Zahlenkreuzworträtsel 1 (mittel)"
    Und trägt Rätsel 3 den Titel "Wortsuche 2"
    Und trägt Rätsel 4 den Titel "Zahlenkreuzworträtsel 2 (mittel)"

  Szenario: Ist ein Typ aufgebraucht, folgen die restlichen des anderen
    Wenn ich das Tool mit "--wortsuche 3 --zahlen 1 --zahlen-groesse 9 --seed 7 --words woerter.txt --out heft.html" aufrufe
    Und ich das Heft "heft.html" öffne
    Dann trägt Rätsel 1 den Titel "Wortsuche 1"
    Und trägt Rätsel 2 den Titel "Zahlenkreuzworträtsel 1 (mittel)"
    Und trägt Rätsel 3 den Titel "Wortsuche 2"
    Und trägt Rätsel 4 den Titel "Wortsuche 3"

  Szenario: Überwiegen die Zahlenkreuzworträtsel, folgen die restlichen von ihnen
    Wenn ich das Tool mit "--wortsuche 1 --zahlen 3 --zahlen-groesse 9 --seed 7 --words woerter.txt --out heft.html" aufrufe
    Und ich das Heft "heft.html" öffne
    Dann trägt Rätsel 1 den Titel "Wortsuche 1"
    Und trägt Rätsel 2 den Titel "Zahlenkreuzworträtsel 1 (mittel)"
    Und trägt Rätsel 3 den Titel "Zahlenkreuzworträtsel 2 (mittel)"
    Und trägt Rätsel 4 den Titel "Zahlenkreuzworträtsel 3 (mittel)"

  Szenario: Kein Wort kommt im ganzen Heft zweimal vor
    Wenn ich das Tool mit "--wortsuche 4 --zahlen 4 --zahlen-groesse 9 --seed 7 --words woerter.txt --out heft.html" aufrufe
    Und ich das Heft "heft.html" öffne
    Dann kommt kein Wort im ganzen Heft zweimal vor

  Szenario: Die Lösungen beider Typen folgen in der Reihenfolge der Rätsel
    Wenn ich das Tool mit "--wortsuche 2 --zahlen 2 --zahlen-groesse 9 --seed 7 --words woerter.txt --out heft.html" aufrufe
    Und ich das Heft "heft.html" öffne
    Dann stehen alle Lösungsseiten nach allen Rätselseiten
    Und tragen die Lösungen nacheinander die Titel "Wortsuche 1, Zahlenkreuzworträtsel 1 (mittel), Wortsuche 2, Zahlenkreuzworträtsel 2 (mittel)"

  Szenario: Die Lösung eines Zahlenkreuzworträtsels zeigt Gitter und Codestreifen ausgefüllt
    Wenn ich das Tool mit "--wortsuche 1 --zahlen 1 --seed 7 --words woerter.txt --out heft.html" aufrufe
    Und ich das Heft "heft.html" öffne
    Dann zeigt Lösung 2 das ausgefüllte Gitter und den ausgefüllten Codestreifen von Rätsel 2
    Und stehen im Codestreifen von Lösung 2 Zahl und Buchstabe jedes Felds untereinander, mindestens 1.7 mm und 2.5 mm groß

  Szenario: Eine Lösungsseite mit beiden Typen zeigt neun Lösungen als Raster 3×3
    Wenn ich das Tool mit "--wortsuche 5 --zahlen 5 --zahlen-groesse 9 --seed 7 --words woerter.txt --out heft.html" aufrufe
    Und ich das Heft "heft.html" öffne
    Dann hat Lösungsseite 1 9 Lösungen in 3 Zeilen und 3 Spalten
    Und hat Lösungsseite 2 1 Lösungen in 1 Zeilen und 1 Spalten
    Und beginnen auf Lösungsseite 1 die Gitter jeder Zeile auf gleicher Höhe
    Und läuft keine Lösungsseite über eine A4-Seite hinaus

  Szenario: Die Seitenzahl zählt Rätsel beider Typen
    Wenn ich das Tool mit "--wortsuche 5 --zahlen 5 --zahlen-groesse 9 --seed 7 --words woerter.txt --out heft.html" aufrufe
    Und ich das Heft "heft.html" öffne
    Dann hat das gedruckte A4-PDF 12 Seiten

  Szenario: Ein Heft nur mit Zahlenkreuzworträtseln hat Lösungsseiten
    Wenn ich das Tool mit "--zahlen 2 --zahlen-groesse 9 --seed 7 --words woerter.txt --out heft.html" aufrufe
    Und ich das Heft "heft.html" öffne
    Dann hat das Heft 2 Rätselseiten
    Und tragen die Lösungen nacheinander die Titel "Zahlenkreuzworträtsel 1 (mittel), Zahlenkreuzworträtsel 2 (mittel)"
    Und hat das gedruckte A4-PDF 3 Seiten

  Szenario: Ein Heft nur mit Wortsuchen funktioniert weiterhin
    Wenn ich das Tool mit "--wortsuche 2 --seed 7 --words woerter.txt --out heft.html" aufrufe
    Und ich das Heft "heft.html" öffne
    Dann trägt Rätsel 2 den Titel "Wortsuche 2"
    Und hat das gedruckte A4-PDF 3 Seiten

  Szenario: Gleicher Seed ergibt auch für ein gemischtes Heft eine bytegleiche Datei
    Wenn ich das Tool mit "--wortsuche 2 --zahlen 2 --zahlen-groesse 9 --seed 7 --words woerter.txt --out a.html" aufrufe
    Und ich das Tool mit "--wortsuche 2 --zahlen 2 --zahlen-groesse 9 --seed 7 --words woerter.txt --out b.html" aufrufe
    Dann sind die Dateien "a.html" und "b.html" bytegleich
