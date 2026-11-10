# language: de
Funktionalität: Startwort und Stufe im Zahlenkreuzworträtsel
  Im Gitter ist genau ein Startwort schon eingetragen, seine Buchstaben
  stehen auch im Codestreifen. Der Heftersteller wählt mit --schwierigkeit die
  Stufe, sie bestimmt, wie viele verschiedene Buchstaben das Startwort
  verrät, und steht im Titel der Rätselseite.

  Grundlage:
    Angenommen die Wortliste aus "words/mittel.txt"

  Szenario: Genau ein Startwort ist im Gitter eingetragen
    Wenn ich das Tool mit "--zahlen 1 --seed 7 --words woerter.txt --out heft.html" aufrufe
    Und ich das Heft "heft.html" öffne
    Dann ist im Gitter von Rätsel 1 genau ein Startwort eingetragen
    Und zeigt kein anderes weißes Feld von Rätsel 1 einen Buchstaben

  Szenario: Die Buchstaben des Startworts stehen im Codestreifen
    Wenn ich das Tool mit "--zahlen 1 --seed 7 --words woerter.txt --out heft.html" aufrufe
    Und ich das Heft "heft.html" öffne
    Dann stehen die Buchstaben des Startworts von Rätsel 1 im Codestreifen
    Und sind alle anderen Felder des Codestreifens von Rätsel 1 leer

  Szenario: Andere Felder mit denselben Zahlen bleiben leer
    Wenn ich das Tool mit "--zahlen 1 --seed 7 --words woerter.txt --out heft.html" aufrufe
    Und ich das Heft "heft.html" öffne
    Dann bleiben Felder von Rätsel 1 außerhalb des Startworts leer, auch mit Zahl eines Startwortbuchstabens

  Szenario: Ohne Angabe gilt die Stufe mittel
    Wenn ich das Tool mit "--zahlen 1 --seed 7 --words woerter.txt --out heft.html" aufrufe
    Und ich das Heft "heft.html" öffne
    Dann trägt Rätsel 1 den Titel "Zahlenkreuzworträtsel 1 (mittel)"
    Und hat das Startwort von Rätsel 1 4 bis 5 verschiedene Buchstaben

  Szenariogrundriss: Leicht verrät mindestens 6 verschiedene Buchstaben
    Wenn ich das Tool mit "--zahlen 1 --schwierigkeit leicht --seed <Seed> --words woerter.txt --out heft.html" aufrufe
    Und ich das Heft "heft.html" öffne
    Dann trägt Rätsel 1 den Titel "Zahlenkreuzworträtsel 1 (leicht)"
    Und hat das Startwort von Rätsel 1 mindestens 6 verschiedene Buchstaben

    Beispiele:
      | Seed |
      | 7    |
      | 8    |
      | 9    |
      | 10   |

  Szenariogrundriss: Mittel verrät 4 bis 5 verschiedene Buchstaben
    Wenn ich das Tool mit "--zahlen 1 --schwierigkeit mittel --seed <Seed> --words woerter.txt --out heft.html" aufrufe
    Und ich das Heft "heft.html" öffne
    Dann trägt Rätsel 1 den Titel "Zahlenkreuzworträtsel 1 (mittel)"
    Und hat das Startwort von Rätsel 1 4 bis 5 verschiedene Buchstaben

    Beispiele:
      | Seed |
      | 7    |
      | 8    |
      | 9    |
      | 10   |

  Szenariogrundriss: Schwer verrät 3 verschiedene Buchstaben
    Wenn ich das Tool mit "--zahlen 1 --schwierigkeit schwer --seed <Seed> --words woerter.txt --out heft.html" aufrufe
    Und ich das Heft "heft.html" öffne
    Dann trägt Rätsel 1 den Titel "Zahlenkreuzworträtsel 1 (schwer)"
    Und hat das Startwort von Rätsel 1 genau 3 verschiedene Buchstaben

    Beispiele:
      | Seed |
      | 7    |
      | 8    |
      | 9    |
      | 10   |

  Szenario: Jedes Zahlenkreuzworträtsel eines Hefts hat sein Startwort und die Stufe im Titel
    Wenn ich das Tool mit "--zahlen 2 --zahlen-groesse 9 --schwierigkeit leicht --seed 7 --words woerter.txt --out heft.html" aufrufe
    Und ich das Heft "heft.html" öffne
    Dann trägt Rätsel 1 den Titel "Zahlenkreuzworträtsel 1 (leicht)"
    Und trägt Rätsel 2 den Titel "Zahlenkreuzworträtsel 2 (leicht)"
    Und ist im Gitter von Rätsel 1 genau ein Startwort eingetragen
    Und ist im Gitter von Rätsel 2 genau ein Startwort eingetragen

  Szenario: Eine unbekannte Stufe führt zu einer Fehlermeldung statt zu einem Heft
    Wenn ich das Tool mit "--zahlen 1 --schwierigkeit extrem --seed 7 --words woerter.txt --out heft.html" aufrufe
    Dann endet der Aufruf mit Rückgabecode 1
    Und nennt die Fehlermeldung "leicht, mittel oder schwer"
    Und liegt im Ausgabeordner keine Datei "heft.html"
