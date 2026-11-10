# language: de
Funktionalität: Wortliste und Schreibweise
  Der Heftersteller darf unsaubere Wortlisten verwenden. Im Heft stehen nur
  richtig geschriebene Wörter in Großbuchstaben; ohne eigene Liste gilt die
  mitgelieferte mittlere Liste.

  Szenario: Groß- und Kleinschreibung der Liste ist egal, das Heft zeigt nur Großbuchstaben
    Angenommen die Wortliste mit den Wörtern:
      """
      Apfel
      birne
      KIRSCHE
      Pflaume
      TRAUBE
      melone
      Orange
      zitrone
      Banane
      ananas
      Mango
      Feige
      """
    Wenn ich das Tool mit "--wortsuche 1 --seed 3 --words woerter.txt --out heft.html" aufrufe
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

  Szenario: Umlaute bleiben erhalten und ß wird zu SS
    Angenommen die Wortliste mit den Wörtern:
      """
      Käse
      Ofen
      Übung
      Straße
      Fuß
      Größe
      Brot
      Milch
      Butter
      Honig
      Nuss
      Mehl
      """
    Wenn ich das Tool mit "--wortsuche 1 --seed 3 --words woerter.txt --out heft.html" aufrufe
    Und ich das Heft "heft.html" öffne
    Dann stehen unter dem Gitter von Rätsel 1 genau die gesuchten Wörter:
      """
      BROT
      BUTTER
      FUSS
      GRÖSSE
      HONIG
      KÄSE
      MEHL
      MILCH
      NUSS
      OFEN
      STRASSE
      ÜBUNG
      """

  Szenario: Doppelte Einträge, Leerzeilen und unbrauchbare Zeichen werden ignoriert
    Angenommen die Wortliste mit den Wörtern:
      """
      Apfel

      apfel
      APFEL
      Bürger-Meister
      Haus 2
      Café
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
    Wenn ich das Tool mit "--wortsuche 1 --seed 3 --words woerter.txt --out heft.html" aufrufe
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

  Szenario: Ohne --words wird die mitgelieferte mittlere Liste verwendet
    Wenn ich das Tool mit "--wortsuche 1 --seed 5 --out heft.html" aufrufe
    Und ich das Heft "heft.html" öffne
    Dann endet der Aufruf mit Rückgabecode 0
    Und stammen alle gesuchten Wörter von Rätsel 1 aus der Wortliste "words/mittel.txt"

  Szenario: Eine fehlende Wortliste führt zu einer Fehlermeldung statt zu einem Heft
    Wenn ich das Tool mit "--wortsuche 1 --seed 5 --words fehlt.txt --out heft.html" aufrufe
    Dann endet der Aufruf mit Rückgabecode 1
    Und nennt die Fehlermeldung "Wortliste nicht gefunden"
    Und liegt im Ausgabeordner keine Datei "heft.html"

  Szenario: Eine Liste ohne ein einziges brauchbares Wort führt zu einer Fehlermeldung statt zu einem Heft
    Angenommen die Wortliste mit den Wörtern:
      """
      Haus 2
      Café
      A-B

      """
    Wenn ich das Tool mit "--wortsuche 1 --seed 5 --words woerter.txt --out heft.html" aufrufe
    Dann endet der Aufruf mit Rückgabecode 1
    Und nennt die Fehlermeldung "zu wenige brauchbare Wörter"
    Und liegt im Ausgabeordner keine Datei "heft.html"

  Szenario: Eine kleine Liste ergibt eine Wortsuche mit weniger Wörtern
    Angenommen die Wortliste mit den Wörtern:
      """
      Apfel
      Birne
      Kirsche
      """
    Wenn ich das Tool mit "--wortsuche 1 --seed 5 --words woerter.txt --out heft.html" aufrufe
    Und ich das Heft "heft.html" öffne
    Dann endet der Aufruf mit Rückgabecode 0
    Und stehen unter dem Gitter von Rätsel 1 genau die gesuchten Wörter:
      """
      APFEL
      BIRNE
      KIRSCHE
      """