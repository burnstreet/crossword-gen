# language: de
Funktionalität: Heft mit einer Wortsuche
  Der Heftersteller ruft das Tool auf und bekommt eine eigenständige
  HTML-Datei mit einer A4-Seite, auf der eine Wortsuche steht.

  Grundlage:
    Angenommen die Wortliste aus "words/small.txt"
    Wenn ich das Tool mit "--wortsuche 1 --seed 7 --words woerter.txt --out heft.html" aufrufe

  Szenario: Der Aufruf schreibt genau eine eigenständige HTML-Datei
    Dann endet der Aufruf mit Rückgabecode 0
    Und liegt im Ausgabeordner außer der Wortliste nur die Datei "heft.html"
    Und verweist das Heft "heft.html" auf keine Nebendateien

  Szenario: Die Wortsuche hat ein Gitter mit 20×20 Feldern und 12 Wörtern
    Wenn ich das Heft "heft.html" öffne
    Dann hat das Gitter von Rätsel 1 20 Zeilen und 20 Spalten
    Und stehen unter dem Gitter von Rätsel 1 12 gesuchte Wörter

  Szenario: Jedes Feld trägt einen Buchstaben aus A–Z oder ÄÖÜ
    Wenn ich das Heft "heft.html" öffne
    Dann trägt jedes Feld von Rätsel 1 genau einen Buchstaben aus "ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜ"

  Szenario: Ohne Umlaute in den gesuchten Wörtern zeigt das Gitter keine Umlaute
    Angenommen die Wortliste mit den Wörtern:
      """
      Apfel
      Birne
      Kirsche
      Pflaume
      Traube
      Melone
      Orange
      Zitrone
      Banane
      Ananas
      Mango
      Feige
      """
    Wenn ich das Tool mit "--wortsuche 1 --seed 7 --words woerter.txt --out heft.html" aufrufe
    Und ich das Heft "heft.html" öffne
    Dann trägt jedes Feld von Rätsel 1 genau einen Buchstaben aus "ABCDEFGHIJKLMNOPQRSTUVWXYZ"

  Szenario: Die gesuchten Wörter stehen alphabetisch sortiert unter dem Gitter
    Wenn ich das Heft "heft.html" öffne
    Dann sind die gesuchten Wörter von Rätsel 1 alphabetisch sortiert
    Und stammt jedes gesuchte Wort von Rätsel 1 aus der Wortliste

  Szenario: Jedes gesuchte Wort ist im Gitter versteckt
    Wenn ich das Heft "heft.html" öffne
    Dann steht jedes gesuchte Wort von Rätsel 1 in gerader Linie im Gitter
    Und sind die Felder jedes gesuchten Worts von Rätsel 1 als zugehörig gekennzeichnet

  Szenario: Die Seite trägt nur Titel, Gitter und gesuchte Wörter
    Wenn ich das Heft "heft.html" öffne
    Dann trägt Rätsel 1 den Titel "Wortsuche 1"
    Und enthält die Seite von Rätsel 1 außer Titel, Gitter und gesuchten Wörtern keinen Text

  Szenario: Rätselseite und Lösungsseite passen auf je eine A4-Seite
    Wenn ich das Heft "heft.html" öffne
    Dann hat das gedruckte A4-PDF 2 Seiten
    Und läuft keine Rätselseite über eine A4-Seite hinaus

  Szenario: Einträge mit HTML-Zeichen gelangen nicht ins Heft
    Angenommen die Wortliste mit den Wörtern:
      """
      <b>fett</b>
      "a'b"&<c>
      <script>
      Apfel
      Birne
      Kirsche
      Pflaume
      Traube
      Melone
      Orange
      Zitrone
      Banane
      Ananas
      Mango
      Feige
      """
    Wenn ich das Tool mit "--wortsuche 1 --seed 7 --words woerter.txt --out heft.html" aufrufe
    Und ich das Heft "heft.html" öffne
    Dann stehen unter dem Gitter von Rätsel 1 genau die gesuchten Wörter:
      """
      ANANAS
      APFEL
      BANANE
      BIRNE
      FEIGE
      KIRSCHE
      MANGO
      MELONE
      ORANGE
      PFLAUME
      TRAUBE
      ZITRONE
      """
    Und steht jedes gesuchte Wort von Rätsel 1 in gerader Linie im Gitter
    Und enthält die Seite von Rätsel 1 außer Titel, Gitter und gesuchten Wörtern keinen Text