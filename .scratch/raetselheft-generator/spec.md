# Rätselheft-Generator: Wortsuche und Zahlenkreuzworträtsel

Status: ready-for-agent

## Problem Statement

Ich möchte Rätselhefte zum Ausdrucken selbst herstellen: Wortsuchen und Zahlenkreuzworträtsel, gemischt in einem Heft. Von Hand ist das nicht machbar, und das Repo enthält dafür keinen lauffähigen Code mehr. Der frühere Versuch konnte nur Zahlenrätsel, sein Füllverfahren lieferte leere Gitter, und er wurde gelöscht.

## Solution

Ein Kommandozeilen-Tool erzeugt aus einer Wortliste ein Rätselheft als eine einzige, eigenständige HTML-Datei. Ich öffne die Datei im Browser und drucke sie über den Druckdialog als A4-PDF. Jedes Rätsel steht auf einer eigenen A4-Seite, die Lösungen stehen verkleinert am Ende des Hefts. Mit einem Seed lässt sich dasselbe Heft jederzeit wieder erzeugen.

Begriffe in dieser Spec:

- **Heft**: die erzeugte HTML-Datei mit allen Rätselseiten und Lösungsseiten.
- **Wortsuche**: Buchstabengitter, in dem gesuchte Wörter versteckt sind.
- **Zahlenkreuzworträtsel**: Kreuzwortgitter mit Schwarzfeldern, in dem jede Zahl für genau einen Buchstaben steht (Codewort-Rätsel).
- **Codestreifen**: Leiste unter dem Zahlenkreuzworträtsel mit einem Feld pro Zahl, in das der Löser den zugehörigen Buchstaben einträgt.
- **Startwort**: das eine Wort, das im Zahlenkreuzworträtsel schon eingetragen ist.
- **Stufe**: Schwierigkeit des Zahlenkreuzworträtsels (leicht, mittel, schwer).
- **Seed**: Zahl, die alle Zufallsentscheidungen eines Hefts festlegt.

## User Stories

Heft und Aufruf

1. Als Heftersteller möchte ich mit einem Aufruf ein ganzes Heft erzeugen, damit ich nicht jedes Rätsel einzeln bauen muss.
2. Als Heftersteller möchte ich die Anzahl der Wortsuchen und die Anzahl der Zahlenkreuzworträtsel getrennt angeben, damit ich die Mischung selbst bestimme.
3. Als Heftersteller möchte ich ein Heft mit nur einem der beiden Rätseltypen erzeugen können, damit ich auch reine Wortsuche- oder Zahlenrätselhefte bekomme.
4. Als Heftersteller möchte ich, dass sich die beiden Rätseltypen im Heft abwechseln, damit das Heft abwechslungsreich ist.
5. Als Heftersteller möchte ich den Pfad der Ausgabedatei angeben, damit ich mehrere Hefte nebeneinander ablegen kann.
6. Als Heftersteller möchte ich einen sinnvollen Standardnamen für die Ausgabedatei, damit ein Aufruf ohne Pfadangabe funktioniert.
7. Als Heftersteller möchte ich eine klare Fehlermeldung, wenn ich gar keine Rätsel anfordere, damit ich kein leeres Heft bekomme.
8. Als Heftersteller möchte ich eine klare Fehlermeldung bei ungültigen Parametern (negative Anzahl, unbekannte Stufe, zu kleines Gitter), damit ich den Fehler sofort finde.

Seed und Wiederholbarkeit

9. Als Heftersteller möchte ich einen Seed angeben, damit derselbe Aufruf dasselbe Heft ergibt.
10. Als Heftersteller möchte ich, dass ohne Seed-Angabe ein zufälliger Seed gewählt und auf der Konsole ausgegeben wird, damit ich ein gelungenes Heft später wieder erzeugen kann.
11. Als Heftersteller möchte ich, dass jeder Lauf ohne Seed ein anderes Heft ergibt, damit ich beliebig viele verschiedene Hefte bekomme.

Wortliste

12. Als Heftersteller möchte ich den Pfad einer Wortliste angeben, damit ich die Liste später gegen eine bessere tauschen kann.
13. Als Heftersteller möchte ich eine Textdatei mit einem Wort pro Zeile verwenden, damit ich Listen ohne Umwandlung nutzen kann.
14. Als Heftersteller möchte ich eine mitgelieferte mittelgroße Standardliste, damit ein Heft in wenigen Sekunden entsteht.
15. Als Heftersteller möchte ich, dass Groß- und Kleinschreibung in der Wortliste egal ist, damit gemischte Listen funktionieren.
16. Als Heftersteller möchte ich, dass doppelte Einträge und Leerzeilen in der Wortliste ignoriert werden, damit unsaubere Listen nicht stören.
17. Als Heftersteller möchte ich, dass Einträge mit anderen Zeichen als Buchstaben übersprungen werden, damit keine Ziffern oder Bindestriche im Gitter landen.
18. Als Heftersteller möchte ich eine klare Fehlermeldung, wenn die Wortliste fehlt oder zu wenige brauchbare Wörter enthält, damit ich weiß, woran es liegt.
19. Als Löser möchte ich, dass kein Wort im Heft zweimal vorkommt, damit sich die Rätsel nicht wiederholen.

Schreibweise

20. Als Löser möchte ich Ä, Ö und Ü als echte Umlaute im Gitter sehen, damit die Wörter richtig geschrieben sind.
21. Als Löser möchte ich, dass ß als SS geschrieben wird, damit das Gitter nur gewohnte Großbuchstaben enthält.

Wortsuche

22. Als Löser möchte ich ein Buchstabengitter mit versteckten Wörtern, damit ich etwas zu suchen habe.
23. Als Löser möchte ich die gesuchten Wörter alphabetisch sortiert unter dem Gitter sehen, damit ich sie abhaken kann.
24. Als Löser möchte ich Wörter in allen acht Richtungen finden (waagerecht, senkrecht, diagonal, jeweils vorwärts und rückwärts), damit das Rätsel fordernd ist.
25. Als Löser möchte ich, dass sich Wörter kreuzen dürfen, damit das Gitter dichter und reizvoller ist.
26. Als Löser möchte ich, dass jedes gesuchte Wort genau einmal im Gitter vorkommt, damit die Lösung eindeutig ist.
27. Als Löser möchte ich, dass die übrigen Felder mit zufälligen Buchstaben gefüllt sind, und zwar nur dann auch mit Umlauten, wenn ein verstecktes Wort einen Umlaut hat, damit Wörter mit Umlauten nicht auffallen und ein Gitter ohne Umlaut-Wörter keine Umlaute zeigt.
28. Als Heftersteller möchte ich Gittergröße, Wortanzahl und Wortlängen der Wortsuche mit sinnvollen Standards (20×20, 12 Wörter, 4 bis 12 Buchstaben), damit ein Aufruf ohne weitere Angaben eine volle A4-Seite ergibt.
29. Als Heftersteller möchte ich Gittergröße und Wortanzahl der Wortsuche ändern können, damit ich leichtere oder schwerere Hefte bauen kann.
30. Als Heftersteller möchte ich, dass die Wortsuche mit weniger Wörtern erscheint, wenn nicht alle ins Gitter passen, damit der Lauf nicht an einem einzelnen Wort scheitert.

Zahlenkreuzworträtsel

31. Als Löser möchte ich ein Kreuzwortgitter mit Schwarzfeldern, in dem jedes weiße Feld eine kleine Zahl in der Ecke trägt, damit ich Buchstaben eintragen kann.
32. Als Löser möchte ich, dass jede Zahl im ganzen Rätsel für genau einen Buchstaben steht und jeder Buchstabe genau eine Zahl hat, damit das Rätsel logisch lösbar ist.
33. Als Löser möchte ich, dass alle Wörter im Gitter echte Wörter aus der Wortliste sind, damit ich sie erraten kann.
34. Als Löser möchte ich ein zusammenhängendes Gitter, damit jedes gelöste Wort beim nächsten hilft.
35. Als Löser möchte ich einen Codestreifen mit einem Feld pro verwendeter Zahl, damit ich meine Zuordnung festhalten kann.
36. Als Löser möchte ich, dass Umlaute eigene Zahlen bekommen, damit die Wörter richtig geschrieben bleiben.
37. Als Löser möchte ich genau ein fertig eingetragenes Startwort, damit ich einen Einstieg habe.
38. Als Löser möchte ich die Buchstaben des Startworts auch im Codestreifen eingetragen sehen, damit ich sie nicht selbst übertragen muss.
39. Als Löser möchte ich, dass die Buchstaben des Startworts im Gitter nur im Startwort selbst eingetragen sind und nicht an den anderen Stellen mit derselben Zahl, damit das Übertragen Teil des Rätsels bleibt.
40. Als Heftersteller möchte ich eine Stufe wählen (leicht, mittel, schwer), damit ich Hefte für verschiedene Löser bauen kann.
41. Als Löser möchte ich, dass ein leichtes Rätsel ein Startwort mit vielen verschiedenen Buchstaben hat und ein schweres eines mit wenigen, damit die Stufe spürbar ist.
42. Als Löser möchte ich die Stufe im Titel der Rätselseite lesen, damit ich weiß, worauf ich mich einlasse.
    42a. Als Löser möchte ich, dass keine Zahl für einen anderen, sonst unbenutzten Buchstaben stehen könnte und trotzdem lauter richtige Wörter ergäbe, damit ich keine Zahl raten muss.
43. Als Heftersteller möchte ich die Gittergröße des Zahlenkreuzworträtsels ändern können (Standard 13×13), damit ich kleinere oder größere Rätsel bekomme.
44. Als Heftersteller möchte ich, dass das Tool bei einem nicht füllbaren Gitter von selbst ein anderes Gittermuster versucht, damit ein Lauf selten scheitert.
45. Als Heftersteller möchte ich, dass das Tool nach einer festen Zahl erfolgloser Versuche mit einer klaren Fehlermeldung abbricht und kein Heft schreibt, damit ich nie ein unvollständiges Heft drucke.

Seiten und Druck

46. Als Heftersteller möchte ich eine einzige HTML-Datei ohne Nebendateien, damit ich sie weitergeben und überall öffnen kann.
47. Als Heftersteller möchte ich, dass jedes Rätsel genau eine A4-Seite füllt und nicht umbricht, damit der Ausdruck sauber ist.
48. Als Heftersteller möchte ich, dass Schwarzfelder und Markierungen auch im Druck farbig erscheinen, damit das PDF wie die Vorschau aussieht.
49. Als Löser möchte ich auf jeder Rätselseite einen Titel mit Rätseltyp und laufender Nummer, damit ich Rätsel und Lösung zuordnen kann.
50. Als Löser möchte ich eine aufgeräumte Seite ohne Regeltext und Fußzeile, damit das Gitter möglichst groß ist.
51. Als Löser möchte ich Felder, die groß genug zum Hineinschreiben sind, damit ich das Zahlenkreuzworträtsel mit dem Stift lösen kann.

Lösungen

52. Als Löser möchte ich alle Lösungen gesammelt am Ende des Hefts, damit ich nicht versehentlich spicke.
53. Als Heftersteller möchte ich neun Lösungen pro A4-Seite, damit die Lösungen wenig Papier brauchen.
54. Als Löser möchte ich jede Lösung mit demselben Titel wie das Rätsel beschriftet sehen, damit ich die richtige finde.
55. Als Löser möchte ich in der Wortsuche-Lösung die gefundenen Wörter farbig hinterlegt sehen, damit ich ihre Lage erkenne.
56. Als Löser möchte ich in der Zahlenkreuzworträtsel-Lösung das ausgefüllte Gitter und den ausgefüllten Codestreifen sehen, damit ich meine Zuordnung prüfen kann.

## Implementation Decisions

Technik

- TypeScript auf Node mit commander für die Kommandozeile; das vorhandene Gerüst bleibt. Der gelöschte Altcode wird nicht wiederverwendet.
- Die Ausgabe ist ausschließlich HTML mit eingebettetem CSS. Das Tool erzeugt kein PDF; Playwright ist nur Testwerkzeug.

Module

- **Kommandozeile**: liest Optionen, prüft sie, ruft die Generatoren auf, schreibt das Heft. Enthält keine Rätsellogik.
- **Zufallsgenerator**: liefert aus einem Seed eine wiederholbare Zufallsfolge samt Mischen und Auswählen. Alle Zufallsentscheidungen laufen über ihn; die eingebaute Zufallsfunktion der Laufzeit wird nur zum Würfeln eines fehlenden Seeds benutzt.
- **Wortliste**: lädt die Datei und normalisiert. Großbuchstaben, ß wird SS, Ä/Ö/Ü bleiben, Duplikate und Leerzeilen entfallen, Einträge mit anderen Zeichen als A–Z und ÄÖÜ werden übersprungen.
- **Wortsuche-Generator**: reine Funktion. Eingabe: Wörter, Gittergröße, Wortanzahl, Zufallsgenerator. Ausgabe: Buchstabengitter und die Lage jedes versteckten Worts (Startfeld, Richtung).
- **Zahlenkreuzworträtsel-Generator**: reine Funktion. Eingabe: Wörter, Gittergröße, Stufe, Zufallsgenerator. Ausgabe: Lösungsgitter mit Schwarzfeldern, Zuordnung Buchstabe zu Zahl, Startwort mit Lage.
- **Heft-Erzeugung**: macht aus den Rätselobjekten das HTML. Kennt keine Erzeugungslogik.

Kommandozeile (Vertrag)

| Option                    | Bedeutung                                      | Standard                     |
| ------------------------- | ---------------------------------------------- | ---------------------------- |
| `--wortsuche <n>`         | Anzahl Wortsuchen                              | 0                            |
| `--zahlen <n>`            | Anzahl Zahlenkreuzworträtsel                   | 0                            |
| `--seed <n>`              | Seed                                           | zufällig, wird ausgegeben    |
| `--words <pfad>`          | Wortliste                                      | mitgelieferte mittlere Liste |
| `--out <pfad>`            | Ausgabedatei                                   | `heft.html`                  |
| `--schwierigkeit <stufe>` | leicht, mittel oder schwer                     | mittel                       |
| `--wortsuche-groesse <n>` | Kantenlänge Wortsuche                          | 20                           |
| `--wortsuche-woerter <n>` | Wortanzahl Wortsuche                           | 12                           |
| `--zahlen-groesse <n>`    | Kantenlänge Zahlenkreuzworträtsel              | 13                           |
| `--versuche <n>`          | Muster-Versuche je Zahlenkreuzworträtsel, ab 1 | 250                          |

- Bei Erfolg Rückgabecode 0, bei jedem Fehler ein anderer Rückgabecode und keine Ausgabedatei.
- Gleicher Seed, gleiche Wortliste und gleiche Optionen ergeben eine bytegleiche Datei. Das HTML enthält deshalb weder Datum noch Laufzeitangaben.

Wortliste

- Die mitgelieferte mittlere Liste wird einmalig aus der vollen Liste abgeleitet: alle Wörter mit 3 bis 7 Buchstaben, etwa 37.000 Einträge. Sie ist die Standardliste. Die kleine Liste mit 99 Wörtern bleibt für winzige Testgitter.
- Kein Wort wird im Heft zweimal verwendet; ein verwendetes Wort steht den folgenden Rätseln nicht mehr zur Verfügung.

Wortsuche

- Wörter mit 4 bis 12 Buchstaben, höchstens so lang wie die Kantenlänge, werden zufällig gezogen und der Länge nach absteigend platziert.
- Jedes Wort bekommt eine zufällige Lage in einer der acht Richtungen. Ein Feld ist zulässig, wenn es frei ist oder schon denselben Buchstaben trägt.
- Findet ein Wort keinen Platz, wird ein anderes gezogen. Gehen die Kandidaten aus, erscheint das Rätsel mit weniger Wörtern.
- Die Restfelder werden zufällig mit A–Z gefüllt, zusätzlich mit ÄÖÜ nur dann, wenn mindestens eines der versteckten Wörter einen Umlaut enthält. Danach wird jedes versteckte Wort in allen acht Richtungen gezählt; kommt eines mehrfach vor, wird neu gefüllt.

Zahlenkreuzworträtsel

- Gittermuster in Gitterform wie im Beispielbild: Zeilen und Spalten mit geradem Index tragen Wörter, Felder mit zwei ungeraden Koordinaten sind schwarz. Weitere, punktsymmetrisch gesetzte Schwarzfelder teilen die Zeilen und Spalten in Wörter.
- Ein Muster ist gültig, wenn kein Wort zwei Buchstaben lang ist, kein Wort länger ist als das längste Wort der Liste (höchstens 10 Buchstaben; längere Wörter der Liste werden im Zahlenkreuzworträtsel nicht verwendet, längere Plätze teilen Schwarzfelder), alle weißen Felder zusammenhängen und jedes weiße Feld zu mindestens einem Wort ab drei Buchstaben gehört.
- Gefüllt wird per Backtracking über die Wortplätze. Als Nächstes kommt immer der Platz mit den wenigsten passenden Wörtern. Passende Wörter liefert ein Index nach Länge, Position und Buchstabe.
- Jeder Füllversuch hat ein Schrittlimit. Ist es erreicht, wird aus dem Seed ein neues Muster abgeleitet. Nach `--versuche` erfolglosen Versuchen (Standard 250) bricht der Lauf mit Fehler ab; die Fehlermeldung nennt die Zahl der Versuche.
- Die im Gitter vorkommenden Buchstaben werden gemischt und ab 1 durchnummeriert. Der Codestreifen hat so viele Felder wie Buchstaben vorkommen, höchstens 29.
- Startwort nach Stufe, gemessen an der Zahl verschiedener Buchstaben: leicht mindestens 6, mittel 4 bis 5, schwer 3. Gibt es kein passendes Wort im Gitter, gilt das mit dem geringsten Abstand zur Vorgabe.
- Das Startwort ist auf der Rätselseite im Gitter eingetragen, seine Buchstaben zusätzlich im Codestreifen. Andere Felder mit denselben Zahlen bleiben leer.
- Prüfung auf Mehrdeutigkeit: Für jeden Buchstaben im gefüllten Gitter wird jeder im Gitter unbenutzte Buchstabe an seiner Stelle eingesetzt. Ergeben sich dabei an allen betroffenen Wortplätzen wieder Wörter der Liste, ist das Gitter mehrdeutig (Beispiel: ein einzelnes H in HAUS, wenn M und L sonst nicht vorkommen). Ein mehrdeutiges Gitter wird verworfen und zählt als erfolgloser Versuch. Geprüft wird gegen die ganze geladene Wortliste, auch gegen Wörter, die im Heft schon verwendet sind.
- Eine vollständige Prüfung auf eindeutige Lösbarkeit (etwa Vertauschen zweier verwendeter Buchstaben) findet nicht statt.

Heft

- Reihenfolge: Rätselseiten mit abwechselnden Typen, beginnend mit der Wortsuche; ist ein Typ aufgebraucht, folgen die restlichen des anderen. Danach die Lösungsseiten in derselben Reihenfolge.
- Titel: Rätseltyp und laufende Nummer je Typ, beim Zahlenkreuzworträtsel zusätzlich die Stufe.
- Jede Rätselseite ist ein eigener Seitenabschnitt mit erzwungenem Seitenumbruch. Maße in Millimetern, damit das Gitter unabhängig vom Bildschirm auf A4 passt.
- Lösungsseiten: Raster 3×3 mit verkleinerten Gittern.
- Alle Wörter werden beim Einfügen ins HTML maskiert, da die Wortliste eine Eingabe von außen ist.
- Gitterfelder tragen maschinenlesbare Merkmale (Zeile, Spalte, Buchstabe oder Zahl, Schwarzfeld, Zugehörigkeit zu einem versteckten Wort), damit Tests das Heft über das HTML prüfen können.

## Testing Decisions

Ein guter Test prüft nur von außen sichtbares Verhalten: was ein Aufruf erzeugt oder was ein Generator zurückgibt. Er prüft keine Zwischenschritte, keine inneren Datenstrukturen und keine Reihenfolge innerer Aufrufe, und er bleibt gültig, wenn das Füllverfahren ausgetauscht wird.

Es gibt zwei Nahtstellen. Vorbilder im Repo gibt es nicht; der Altcode hatte keine Tests.

**Hauptnaht: Aufruf des Tools → erzeugte HTML-Datei** (playwright-bdd, Szenarien in Gherkin). Der Test startet das Tool mit Parametern, öffnet das Heft in Chromium und prüft:

- Seitenzahl des gedruckten A4-PDFs = Anzahl Rätsel + aufgerundet(Anzahl Rätsel / 9)
- keine Rätselseite läuft über eine A4-Seite hinaus
- gleicher Seed ergibt eine bytegleiche Datei, verschiedene Seeds verschiedene Dateien
- ohne Seed steht der gewählte Seed auf der Konsole, und ein Lauf mit diesem Seed ergibt dieselbe Datei
- Typen wechseln sich ab, Titel und Nummern stimmen, Lösungen stehen in gleicher Reihenfolge am Ende
- Wortsuche: jedes Wort der Liste unter dem Gitter steht genau einmal im Gitter; die Liste ist alphabetisch; die Lösung markiert genau diese Wörter
- Zahlenkreuzworträtsel: gleiche Zahl bedeutet in der Lösung überall denselben Buchstaben und umgekehrt; der Codestreifen hat ein Feld pro verwendeter Zahl; das Startwort steht in Gitter und Codestreifen und passt zur Stufe; der Titel nennt die Stufe
- ß erscheint als SS, Umlaute bleiben erhalten
- kein Wort kommt im Heft zweimal vor
- Fehlerfälle: fehlende Wortliste, keine Rätsel angefordert, ungültige Stufe, unfüllbares Gitter mit winziger Wortliste. Jeweils Fehlercode, verständliche Meldung, keine Ausgabedatei

**Zweite Naht: die beiden Generatorfunktionen** (vitest). Nur für das, was über das HTML zu langsam wäre:

- Eigenschaften über viele Seeds, etwa 200 Gitter je Typ: jedes Wortsuche-Wort genau einmal vorhanden; alle Wörter des Zahlenkreuzworträtsels stammen aus der Liste, keines doppelt; Zuordnung Buchstabe zu Zahl eineindeutig
- Gültigkeit der Gittermuster: keine Wortlänge 2, zusammenhängend, punktsymmetrisch
- keine Mehrdeutigkeit: in keinem erzeugten Gitter lässt sich ein Buchstabe durch einen unbenutzten ersetzen, sodass wieder nur Wörter der Liste entstehen; dazu ein gezielter Fall mit einer Wortliste, die HAUS, MAUS und LAUS enthält
- gleicher Seed ergibt dasselbe Rätselobjekt

Wortliste, Zufallsgenerator und Heft-Erzeugung bekommen keine eigenen Tests; die Hauptnaht deckt sie ab.

Vorgehen: zuerst die Gherkin-Szenarien, dann testgetrieben Modul für Modul. Schnelle Tests nutzen die mittlere Liste oder kleine Gitter mit der kleinen Liste; die volle Liste mit 36 MB kommt in keinem Test vor.

## Out of Scope

- PDF-Erzeugung durch das Tool selbst
- Browser-Oberfläche oder Vorschau
- Suche nach einer besseren deutschen Grundformen-Wortliste und Bereinigung der vollen Liste von Flexionsformen
- Themenlisten oder eigene Wortvorgaben je Rätsel
- Einstellbare Richtungen oder Stufen für die Wortsuche
- Regeltexte, Fußzeilen, Deckblatt, Seitenzahlen, Logo
- Vollständige Prüfung auf eindeutige Lösbarkeit des Zahlenkreuzworträtsels; nur der Austausch gegen unbenutzte Buchstaben wird abgefangen
- Klassische Kreuzworträtsel mit Fragen und andere Rätseltypen
- Nachbau des Designs aus den Beispielbildern; sie zeigen nur die Rätseltypen

## Further Notes

- Die volle Wortliste hat etwa 2,19 Millionen Einträge, aber nur rund 16.400 mit 3 bis 6 Buchstaben, und sie enthält viele Flexionsformen und Eigennamen. Kurze Wörter sind für das Zahlenkreuzworträtsel der Engpass.
- Mit der mittleren Liste sind Wortsuche-Wörter höchstens 7 Buchstaben lang, obwohl der Standard bis 12 erlaubt. Längere Wörter erscheinen erst mit einer Liste, die sie enthält.
- Der frühere Fehlversuch scheiterte daran, dass er jedes Wort der Liste platzieren wollte und kein Gittermuster vorgab. Diese Spec dreht das um: erst das Muster, dann passende Wörter suchen.
- Vor jedem Commit gelten die in CLAUDE.md genannten Prüfungen.
