# language: de
Funktionalität: Wortsuche mit eindeutiger Lösung und einstellbarer Größe
  Der Löser findet jedes gesuchte Wort genau einmal im Gitter. Der
  Heftersteller kann Gittergröße und Wortanzahl ändern und bekommt auch dann
  ein Rätsel, wenn nicht alle Wörter ins Gitter passen.

  Szenario: Jedes gesuchte Wort steht genau einmal im Gitter
    Angenommen die Wortliste aus "words/small.txt"
    Wenn ich das Tool mit "--wortsuche 1 --seed 7 --words woerter.txt --out heft.html" aufrufe
    Und ich das Heft "heft.html" öffne
    Dann kommt jedes gesuchte Wort von Rätsel 1 genau einmal im Gitter vor

  Szenario: Die Kantenlänge lässt sich ändern
    Angenommen die Wortliste aus "words/small.txt"
    Wenn ich das Tool mit "--wortsuche 1 --seed 7 --wortsuche-groesse 10 --words woerter.txt --out heft.html" aufrufe
    Und ich das Heft "heft.html" öffne
    Dann hat das Gitter von Rätsel 1 10 Zeilen und 10 Spalten
    Und stehen unter dem Gitter von Rätsel 1 12 gesuchte Wörter

  Szenario: Die Wortanzahl lässt sich ändern
    Angenommen die Wortliste aus "words/small.txt"
    Wenn ich das Tool mit "--wortsuche 1 --seed 7 --wortsuche-woerter 5 --words woerter.txt --out heft.html" aufrufe
    Und ich das Heft "heft.html" öffne
    Dann hat das Gitter von Rätsel 1 20 Zeilen und 20 Spalten
    Und stehen unter dem Gitter von Rätsel 1 5 gesuchte Wörter

  Szenario: Passen nicht alle Wörter ins Gitter, erscheint das Rätsel mit weniger Wörtern
    Angenommen die Wortliste mit den Wörtern:
      """
      haus
      maus
      laus
      zu
      Donaudampfschifffahrt
      """
    Wenn ich das Tool mit "--wortsuche 1 --seed 7 --words woerter.txt --out heft.html" aufrufe
    Dann endet der Aufruf mit Rückgabecode 0
    Wenn ich das Heft "heft.html" öffne
    Dann stehen unter dem Gitter von Rätsel 1 genau die gesuchten Wörter:
      """
      HAUS
      LAUS
      MAUS
      """
    Und kommt jedes gesuchte Wort von Rätsel 1 genau einmal im Gitter vor

  Szenario: Wörter, die länger als die Kantenlänge sind, werden nicht gezogen
    Angenommen die Wortliste mit den Wörtern:
      """
      haus
      maus
      fenster
      """
    Wenn ich das Tool mit "--wortsuche 1 --seed 7 --wortsuche-groesse 5 --words woerter.txt --out heft.html" aufrufe
    Und ich das Heft "heft.html" öffne
    Dann stehen unter dem Gitter von Rätsel 1 genau die gesuchten Wörter:
      """
      HAUS
      MAUS
      """

  Szenario: Auch viele gesuchte Wörter stehen alle lesbar auf der einen Seite
    Angenommen die Wortliste aus "words/mittel.txt"
    Wenn ich das Tool mit "--wortsuche 1 --seed 7 --wortsuche-woerter 70 --words woerter.txt --out heft.html" aufrufe
    Und ich das Heft "heft.html" öffne
    Dann stehen unter dem Gitter von Rätsel 1 70 gesuchte Wörter
    Und ist jedes im Gitter von Rätsel 1 versteckte Wort unter dem Gitter innerhalb der Seite zu sehen
    Und ist die Schrift der gesuchten Wörter von Rätsel 1 mindestens 3 mm groß
    Und läuft keine Rätselseite über eine A4-Seite hinaus

  Szenario: Auch viele lange und breite gesuchte Wörter stehen alle lesbar auf der einen Seite
    Angenommen die Wortliste mit 80 breiten Wörtern aus 12 Buchstaben
    Wenn ich das Tool mit "--wortsuche 1 --seed 7 --wortsuche-groesse 30 --wortsuche-woerter 70 --words woerter.txt --out heft.html" aufrufe
    Und ich das Heft "heft.html" öffne
    Dann stehen unter dem Gitter von Rätsel 1 70 gesuchte Wörter
    Und ist jedes im Gitter von Rätsel 1 versteckte Wort unter dem Gitter innerhalb der Seite zu sehen
    Und ist die Schrift der gesuchten Wörter von Rätsel 1 mindestens 3 mm groß

  Szenario: Mehr gesuchte Wörter, als lesbar auf die Seite passen, werden abgelehnt
    Angenommen die Wortliste aus "words/mittel.txt"
    Wenn ich das Tool mit "--wortsuche 1 --seed 7 --wortsuche-woerter 71 --words woerter.txt --out heft.html" aufrufe
    Dann endet der Aufruf mit Rückgabecode 1
    Und nennt die Fehlermeldung "--wortsuche-woerter darf höchstens 70 sein"
    Und liegt im Ausgabeordner keine Datei "heft.html"
