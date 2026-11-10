# language: de
Funktionalität: Lösungsseiten für Wortsuchen
  Der Löser findet alle Lösungen gesammelt am Ende des Hefts, verkleinert zu
  neun Stück pro A4-Seite.

  Grundlage:
    Angenommen die Wortliste aus "words/small.txt"

  Szenario: Mehrere Wortsuchen ergeben je eine Rätselseite mit laufender Nummer
    Wenn ich das Tool mit "--wortsuche 3 --seed 7 --words woerter.txt --out heft.html" aufrufe
    Und ich das Heft "heft.html" öffne
    Dann endet der Aufruf mit Rückgabecode 0
    Und hat das Heft 3 Rätselseiten
    Und trägt Rätsel 1 den Titel "Wortsuche 1"
    Und trägt Rätsel 2 den Titel "Wortsuche 2"
    Und trägt Rätsel 3 den Titel "Wortsuche 3"

  Szenario: Kein Wort kommt in zwei Wortsuchen desselben Hefts vor
    Wenn ich das Tool mit "--wortsuche 4 --seed 7 --words woerter.txt --out heft.html" aufrufe
    Und ich das Heft "heft.html" öffne
    Dann kommt kein gesuchtes Wort in zwei Rätseln des Hefts vor

  Szenario: Die Lösungen folgen nach allen Rätselseiten in der Reihenfolge der Rätsel
    Wenn ich das Tool mit "--wortsuche 3 --seed 7 --words woerter.txt --out heft.html" aufrufe
    Und ich das Heft "heft.html" öffne
    Dann stehen alle Lösungsseiten nach allen Rätselseiten
    Und tragen die Lösungen nacheinander die Titel "Wortsuche 1, Wortsuche 2, Wortsuche 3"

  Szenario: Eine Lösungsseite zeigt neun Lösungen als Raster 3×3
    Angenommen die Wortliste mit 130 verschiedenen Wörtern
    Wenn ich das Tool mit "--wortsuche 10 --seed 7 --words woerter.txt --out heft.html" aufrufe
    Und ich das Heft "heft.html" öffne
    Dann hat Lösungsseite 1 9 Lösungen in 3 Zeilen und 3 Spalten
    Und hat Lösungsseite 2 1 Lösungen in 1 Zeilen und 1 Spalten

  Szenario: Jede Lösung trägt denselben Titel wie ihr Rätsel
    Wenn ich das Tool mit "--wortsuche 3 --seed 7 --words woerter.txt --out heft.html" aufrufe
    Und ich das Heft "heft.html" öffne
    Dann trägt Lösung 2 denselben Titel wie Rätsel 2

  Szenario: In der Lösung sind genau die Felder der versteckten Wörter farbig hinterlegt
    Wenn ich das Tool mit "--wortsuche 2 --seed 7 --words woerter.txt --out heft.html" aufrufe
    Und ich das Heft "heft.html" öffne
    Dann sind in Lösung 1 genau die Felder der versteckten Wörter von Rätsel 1 farbig hinterlegt
    Und sind in Lösung 2 genau die Felder der versteckten Wörter von Rätsel 2 farbig hinterlegt

  Szenario: Die Markierung bleibt im Ausdruck farbig
    Wenn ich das Tool mit "--wortsuche 1 --seed 7 --words woerter.txt --out heft.html" aufrufe
    Und ich das Heft "heft.html" öffne
    Dann sind in Lösung 1 die markierten Felder auch im Ausdruck farbig hinterlegt

  Szenario: Die Seitenzahl ist Rätsel plus aufgerundet Rätsel durch neun
    Angenommen die Wortliste mit 130 verschiedenen Wörtern
    Wenn ich das Tool mit "--wortsuche 10 --seed 7 --words woerter.txt --out heft.html" aufrufe
    Und ich das Heft "heft.html" öffne
    Dann hat das gedruckte A4-PDF 12 Seiten
    Und läuft keine Rätselseite über eine A4-Seite hinaus
    Und läuft keine Lösungsseite über eine A4-Seite hinaus

  Szenario: Geht die Wortliste aus, erscheinen spätere Wortsuchen mit weniger Wörtern
    Angenommen die Wortliste mit 20 verschiedenen Wörtern
    Wenn ich das Tool mit "--wortsuche 2 --seed 7 --words woerter.txt --out heft.html" aufrufe
    Und ich das Heft "heft.html" öffne
    Dann endet der Aufruf mit Rückgabecode 0
    Und stehen unter dem Gitter von Rätsel 1 12 gesuchte Wörter
    Und stehen unter dem Gitter von Rätsel 2 8 gesuchte Wörter
    Und kommt kein gesuchtes Wort in zwei Rätseln des Hefts vor

  Szenario: Eine Wortsuche ohne ein einziges Wort wird nie gedruckt
    Angenommen die Wortliste mit 12 verschiedenen Wörtern
    Wenn ich das Tool mit "--wortsuche 2 --seed 7 --words woerter.txt --out heft.html" aufrufe
    Dann endet der Aufruf mit Rückgabecode 1
    Und nennt die Fehlermeldung "Wortsuche 2 hätte kein einziges Wort"
    Und liegt im Ausgabeordner außer der Wortliste keine Datei
