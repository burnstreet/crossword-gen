# language: de
Funktionalität: Seed und Parameterprüfung
  Der Heftersteller kann ein gelungenes Heft wieder erzeugen. Ungültige
  Aufrufe scheitern sofort mit einer verständlichen Meldung und lassen keine
  Ausgabedatei zurück.

  Grundlage:
    Angenommen die Wortliste aus "words/small.txt"

  Szenario: Gleicher Seed ergibt eine bytegleiche Datei
    Wenn ich das Tool mit "--wortsuche 1 --seed 7 --words woerter.txt --out a.html" aufrufe
    Und ich das Tool mit "--wortsuche 1 --seed 7 --words woerter.txt --out b.html" aufrufe
    Dann sind die Dateien "a.html" und "b.html" bytegleich

  Szenario: Verschiedene Seeds ergeben verschiedene Dateien
    Wenn ich das Tool mit "--wortsuche 1 --seed 7 --words woerter.txt --out a.html" aufrufe
    Und ich das Tool mit "--wortsuche 1 --seed 8 --words woerter.txt --out b.html" aufrufe
    Dann unterscheiden sich die Dateien "a.html" und "b.html"

  Szenario: Ohne Seed wird ein Seed gewürfelt, ausgegeben und ist wiederholbar
    Wenn ich das Tool mit "--wortsuche 1 --words woerter.txt --out a.html" aufrufe
    Dann endet der Aufruf mit Rückgabecode 0
    Und gibt der Aufruf auf der Konsole einen Seed aus
    Wenn ich das Tool mit "--wortsuche 1 --words woerter.txt --out b.html" und dem ausgegebenen Seed aufrufe
    Dann sind die Dateien "a.html" und "b.html" bytegleich

  Szenario: Zwei Läufe ohne Seed ergeben verschiedene Hefte
    Wenn ich das Tool mit "--wortsuche 1 --words woerter.txt --out a.html" aufrufe
    Und ich das Tool mit "--wortsuche 1 --words woerter.txt --out b.html" aufrufe
    Dann unterscheiden sich die Dateien "a.html" und "b.html"

  Szenario: Ohne --out heißt die Ausgabedatei heft.html
    Wenn ich das Tool mit "--wortsuche 1 --seed 7 --words woerter.txt" aufrufe
    Dann endet der Aufruf mit Rückgabecode 0
    Und liegt im Ausgabeordner außer der Wortliste nur die Datei "heft.html"

  Szenario: Keine Rätsel angefordert
    Wenn ich das Tool mit "--seed 7 --words woerter.txt" aufrufe
    Dann endet der Aufruf mit einem Fehler
    Und nennt die Fehlermeldung "Keine Rätsel angefordert"
    Und liegt im Ausgabeordner außer der Wortliste keine Datei

  Szenario: Beide Anzahlen sind ausdrücklich 0
    Wenn ich das Tool mit "--wortsuche 0 --seed 7 --words woerter.txt" aufrufe
    Dann endet der Aufruf mit einem Fehler
    Und nennt die Fehlermeldung "Keine Rätsel angefordert"
    Und liegt im Ausgabeordner außer der Wortliste keine Datei

  Szenario: Ungültige Angaben werden mit einer Meldung abgelehnt
    Wenn ich das Tool mit "<Aufruf> --words woerter.txt" aufrufe
    Dann endet der Aufruf mit einem Fehler
    Und nennt die Fehlermeldung "<Meldung>"
    Und liegt im Ausgabeordner außer der Wortliste keine Datei

    Beispiele:
      | Aufruf                     | Meldung                  |
      | --wortsuche=-1 --seed 7    | --wortsuche              |
      | --wortsuche 1.5 --seed 7   | --wortsuche              |
      | --wortsuche abc --seed 7   | --wortsuche              |
      | --wortsuche 1 --seed 1.5   | --seed                   |
      | --wortsuche 1 --seed abc   | --seed                   |
      | --wortsuche 1e3 --seed 7   | --wortsuche              |
      | --wortsuche 1 --wortsuche-groesse 3 --seed 7   | --wortsuche-groesse |
      | --wortsuche 1 --wortsuche-groesse=-5 --seed 7  | --wortsuche-groesse |
      | --wortsuche 1 --wortsuche-groesse 10.5 --seed 7 | --wortsuche-groesse |
      | --wortsuche 1 --wortsuche-woerter 0 --seed 7   | --wortsuche-woerter |
      | --wortsuche 1 --wortsuche-woerter=-2 --seed 7  | --wortsuche-woerter |
      | --wortsuche 1 --wortsuche-woerter 2.5 --seed 7 | --wortsuche-woerter |
      | --wortsuche 1 --seed=-1    | --seed                   |
      | --wortsuche 1 --seed 4294967296 | --seed              |

  Szenario: Ein Ausgabepfad, der sich nicht schreiben lässt, wird mit einer Meldung abgelehnt
    Wenn ich das Tool mit "--wortsuche 1 --seed 7 --words woerter.txt --out fehlt/heft.html" aufrufe
    Dann endet der Aufruf mit Rückgabecode 1
    Und nennt die Fehlermeldung "fehlt/heft.html ließ sich nicht schreiben"
    Und besteht die Fehlermeldung aus einer einzigen Zeile
    Und liegt im Ausgabeordner außer der Wortliste keine Datei

  Szenario: Eine bestehende Ausgabedatei bleibt bei einem Fehler unberührt
    Angenommen eine Datei "heft.html" mit dem Inhalt "alt"
    Wenn ich das Tool mit "--wortsuche=-1 --seed 7 --words woerter.txt" aufrufe
    Dann endet der Aufruf mit einem Fehler
    Und hat die Datei "heft.html" weiterhin den Inhalt "alt"
