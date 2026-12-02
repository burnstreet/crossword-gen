# language: de
Funktionalität: Heft mit einem Zahlenkreuzworträtsel
  Der Heftersteller ruft das Tool mit --zahlen auf und bekommt eine A4-Seite
  mit einem Kreuzwortgitter, in dem jede Zahl für genau einen Buchstaben
  steht, und darunter einen Codestreifen.

  Grundlage:
    Angenommen die Wortliste aus "words/mittel.txt"

  Szenario: Die Rätselseite trägt Titel, Gitter in Standardgröße und Codestreifen
    Wenn ich das Tool mit "--zahlen 1 --seed 7 --words woerter.txt --out heft.html" aufrufe
    Und ich das Heft "heft.html" öffne
    Dann endet der Aufruf mit Rückgabecode 0
    Und trägt Rätsel 1 den Titel "Zahlenkreuzworträtsel 1 (mittel)"
    Und hat das Gitter von Rätsel 1 13 Zeilen und 13 Spalten
    Und enthält die Seite von Rätsel 1 außer Titel, Gitter und Codestreifen keinen Text

  Szenario: Jedes weiße Feld außerhalb des Startworts zeigt nur eine kleine Zahl in der Ecke
    Wenn ich das Tool mit "--zahlen 1 --seed 7 --words woerter.txt --out heft.html" aufrufe
    Und ich das Heft "heft.html" öffne
    Dann zeigt jedes weiße Feld außerhalb des Startworts von Rätsel 1 nur seine Zahl in der oberen linken Ecke
    Und zeigen die Schwarzfelder von Rätsel 1 nichts

  Szenario: Jede Zahl steht für genau einen Buchstaben
    Wenn ich das Tool mit "--zahlen 1 --seed 7 --words woerter.txt --out heft.html" aufrufe
    Und ich das Heft "heft.html" öffne
    Dann bedeutet in Rätsel 1 gleiche Zahl überall denselben Buchstaben und umgekehrt
    Und sind die Zahlen von Rätsel 1 ab 1 lückenlos vergeben

  Szenario: Alle Wörter im Gitter stammen aus der Wortliste und keines steht doppelt
    Wenn ich das Tool mit "--zahlen 1 --seed 7 --words woerter.txt --out heft.html" aufrufe
    Und ich das Heft "heft.html" öffne
    Dann stammt jedes Wort im Zahlengitter von Rätsel 1 aus der Wortliste
    Und kommt kein Wort im Zahlengitter von Rätsel 1 zweimal vor

  Szenario: Keine Zahl könnte ebenso gut für einen unbenutzten Buchstaben stehen
    Wenn ich das Tool mit "--zahlen 1 --seed 11 --words woerter.txt --out heft.html" aufrufe
    Und ich das Heft "heft.html" öffne
    Dann lässt sich in Rätsel 1 kein Buchstabe durch einen unbenutzten ersetzen, sodass wieder nur Wörter der Wortliste entstehen

  Szenario: Das Gitter hat die Form eines Kreuzwortgitters
    Wenn ich das Tool mit "--zahlen 1 --seed 7 --words woerter.txt --out heft.html" aufrufe
    Und ich das Heft "heft.html" öffne
    Dann sind in Rätsel 1 alle Felder mit zwei ungeraden Koordinaten schwarz
    Und ist kein Wort im Zahlengitter von Rätsel 1 zwei Buchstaben lang
    Und hängen alle weißen Felder von Rätsel 1 zusammen

  Szenario: Der Codestreifen hat ein Feld pro verwendeter Zahl
    Wenn ich das Tool mit "--zahlen 1 --seed 7 --words woerter.txt --out heft.html" aufrufe
    Und ich das Heft "heft.html" öffne
    Dann hat der Codestreifen von Rätsel 1 genau ein Feld pro verwendeter Zahl
    Und hat der Codestreifen von Rätsel 1 höchstens 29 Felder
    Und steht der Codestreifen von Rätsel 1 unter dem Gitter

  Szenario: Die Seite ist druckbar und zum Hineinschreiben groß genug
    Wenn ich das Tool mit "--zahlen 1 --seed 7 --words woerter.txt --out heft.html" aufrufe
    Und ich das Heft "heft.html" öffne
    Dann sind die Schwarzfelder von Rätsel 1 auch im Druck schwarz
    Und sind die Felder von Gitter und Codestreifen von Rätsel 1 mindestens 13 mm groß
    Und läuft keine Rätselseite über eine A4-Seite hinaus

  Szenario: Mehrere Zahlenkreuzworträtsel bekommen je eine Seite mit laufender Nummer
    Wenn ich das Tool mit "--zahlen 2 --zahlen-groesse 9 --seed 7 --words woerter.txt --out heft.html" aufrufe
    Und ich das Heft "heft.html" öffne
    Dann trägt Rätsel 1 den Titel "Zahlenkreuzworträtsel 1 (mittel)"
    Und trägt Rätsel 2 den Titel "Zahlenkreuzworträtsel 2 (mittel)"
    Und läuft keine Rätselseite über eine A4-Seite hinaus

  Szenario: Die Kantenlänge lässt sich ändern
    Wenn ich das Tool mit "--zahlen 1 --zahlen-groesse 9 --seed 7 --words woerter.txt --out heft.html" aufrufe
    Und ich das Heft "heft.html" öffne
    Dann hat das Gitter von Rätsel 1 9 Zeilen und 9 Spalten

  Szenario: Ohne Angaben entsteht das Rätsel aus der Standardliste in Standardgröße
    Wenn ich das Tool mit "--zahlen 1 --seed 11 --out heft.html" aufrufe
    Und ich das Heft "heft.html" öffne
    Dann endet der Aufruf mit Rückgabecode 0
    Und hat das Gitter von Rätsel 1 13 Zeilen und 13 Spalten
    Und stammt jedes Wort im Zahlengitter von Rätsel 1 aus der Wortliste

  Szenario: Gleicher Seed ergibt dasselbe Zahlenkreuzworträtsel, ein anderer ein anderes
    Wenn ich das Tool mit "--zahlen 1 --seed 7 --words woerter.txt --out a.html" aufrufe
    Und ich das Tool mit "--zahlen 1 --seed 7 --words woerter.txt --out b.html" aufrufe
    Und ich das Tool mit "--zahlen 1 --seed 8 --words woerter.txt --out c.html" aufrufe
    Dann sind die Dateien "a.html" und "b.html" bytegleich
    Und unterscheiden sich die Dateien "a.html" und "c.html"

  Szenario: Eine gerade Kantenlänge führt zu einer Fehlermeldung statt zu einem Heft
    Wenn ich das Tool mit "--zahlen 1 --zahlen-groesse 12 --seed 7 --words woerter.txt --out heft.html" aufrufe
    Dann endet der Aufruf mit Rückgabecode 1
    Und nennt die Fehlermeldung "ungerade ganze Zahl ab 3"
    Und liegt im Ausgabeordner keine Datei "heft.html"

  Szenario: Umlaute bekommen eigene Zahlen und ß wird zu SS
    Angenommen die Wortliste mit den Wörtern:
      """
      Floß
      Fisch
      Organ
      Sonne
      Sägen
      Henne
      """
    Wenn ich das Tool mit "--zahlen 1 --zahlen-groesse 5 --seed 7 --words woerter.txt --out heft.html" aufrufe
    Und ich das Heft "heft.html" öffne
    Dann stehen im Zahlengitter von Rätsel 1 genau die Wörter:
      """
      FISCH
      FLOSS
      HENNE
      ORGAN
      SÄGEN
      SONNE
      """
    Und tragen in Rätsel 1 die Buchstaben "A" und "Ä" verschiedene Zahlen
    Und bedeutet in Rätsel 1 gleiche Zahl überall denselben Buchstaben und umgekehrt
    Und hat der Codestreifen von Rätsel 1 genau ein Feld pro verwendeter Zahl

  Szenario: Die Eindeutigkeit wird auch gegen Wörter geprüft, die im Heft schon verwendet sind
    # Vier dieser Wörter umrahmen ein 3×3-Gitter. Es gibt zwei Rahmen ohne
    # gemeinsames Wort, einen mit ABC und einen mit AYC. Im zweiten Rätsel
    # könnte B für Y stehen oder umgekehrt, aber nur wegen des Worts, das das
    # erste Rätsel schon verbraucht hat.
    Angenommen die Wortliste mit den Wörtern:
      """
      ABC
      ADX
      CFG
      XYG
      AYC
      AJK
      CLM
      KNM
      """
    Wenn ich das Tool mit "--zahlen 1 --zahlen-groesse 3 --seed 7 --words woerter.txt --out eins.html" aufrufe
    Dann endet der Aufruf mit Rückgabecode 0
    Wenn ich das Tool mit "--zahlen 2 --zahlen-groesse 3 --seed 7 --words woerter.txt --out zwei.html" aufrufe
    Dann endet der Aufruf mit Rückgabecode 1
    Und nennt die Fehlermeldung "nicht eindeutig"
    Und liegt im Ausgabeordner keine Datei "zwei.html"

  Szenario: Ein unfüllbares Gitter führt zu einer Fehlermeldung statt zu einem Heft
    Angenommen die Wortliste mit den Wörtern:
      """
      Apfel
      Birne
      Kirsche
      """
    Wenn ich das Tool mit "--zahlen 1 --seed 7 --words woerter.txt --out heft.html" aufrufe
    Dann endet der Aufruf mit Rückgabecode 1
    Und nennt die Fehlermeldung "Nach 250 Versuchen ist kein Zahlenkreuzworträtsel entstanden"
    Und liegt im Ausgabeordner keine Datei "heft.html"

  Szenario: Die Zahl der Versuche lässt sich ändern
    Angenommen die Wortliste mit den Wörtern:
      """
      Apfel
      Birne
      Kirsche
      """
    Wenn ich das Tool mit "--zahlen 1 --versuche 3 --seed 7 --words woerter.txt --out heft.html" aufrufe
    Dann endet der Aufruf mit Rückgabecode 1
    Und nennt die Fehlermeldung "Nach 3 Versuchen ist kein Zahlenkreuzworträtsel entstanden"
    Und liegt im Ausgabeordner keine Datei "heft.html"

  Szenario: Null Versuche führen zu einer Fehlermeldung statt zu einem Heft
    Wenn ich das Tool mit "--zahlen 1 --versuche 0 --seed 7 --words woerter.txt --out heft.html" aufrufe
    Dann endet der Aufruf mit Rückgabecode 1
    Und nennt die Fehlermeldung "--versuche muss eine ganze Zahl ab 1 sein"
    Und liegt im Ausgabeordner keine Datei "heft.html"
