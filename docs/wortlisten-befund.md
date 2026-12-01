# Befund: bessere deutsche Wortliste (Ticket 10)

Stand: 2026-11-10. Alle Zahlen stammen aus Listen, die für diesen Befund heruntergeladen und mit
`scripts/wortlisten-befund.ts` gezählt wurden. Die Downloads liegen außerhalb des Repos.

## Empfehlung

Die mittlere Standardliste besteht aus den **Grundformen des deutschen Wiktionarys (Kandidat 4), die zugleich im
Untertitel-Korpus von FrequencyWords mindestens 50-mal vorkommen**, ohne Einträge mit vulgären oder beleidigenden
Kennzeichnungen (Abschnitt „Geläufigkeit", dort Zahlen und Begründung). Das sind 8.362 Wörter mit 3 bis 7 Buchstaben.
Von 100 zufälligen Wörtern der Liste kennt ein typischer Erwachsener 83, bei 15 ist es unsicher (Fachwort,
seltenes Wort) und 2 sind unbekannt; in der Liste vor dem Häufigkeitsschnitt waren es 55, 26 und 19.

Die erste Stufe (alle Grundformen, ohne Häufigkeitsschnitt) hatte 20.475 Wörter und von 100 Wörtern 92 Grundformen,
1 Flexionsform und 3 Eigennamen; die bisherige mittlere Liste (vor Ticket 10) 38 Grundformen, 41 Flexionsformen und
6 Eigennamen. Die Abschnitte „Umfang" bis „Bewertung" beschreiben diese erste Stufe und die Kandidaten.

Zahlenkreuzworträtsel 13×13 und 9×9 entstehen mit der endgültigen Liste ohne Fehlschlag (Abschnitt „Geläufigkeit").

## Geläufigkeit: Häufigkeitsschnitt

**Quelle der Häufigkeit.** FrequencyWords von Hermit Dave (https://github.com/hermitdave/FrequencyWords), Liste
`content/2018/de/de_full.txt` (Untertitel-Korpus OpenSubtitles 2018, 1.157.685 Wortformen in Kleinschreibung mit
Anzahl). Lizenz laut README (https://github.com/hermitdave/FrequencyWords/blob/master/README.md): „MIT License for
code. CC-by-sa-4.0 for content." Das ist dieselbe Lizenz wie die des Wiktionarys, die abgeleitete Liste bleibt unter
CC BY-SA 4.0. Nicht verwendet: DeReWo (CC BY-NC), Leipzig (Lizenz nicht lesbar, siehe oben), wordfreq (nicht geprüft).

**Ableitung** (alles in `scripts/`):

1. `dewiktionary-lemmata.py`: Grundformen aus dem Dump, nur Einträge der deutschen Sprachsektion. Neu: Eine Seite
   fällt weg, wenn eine Bedeutung eine vulgäre oder beleidigende Kennzeichnung trägt (`{{K|…}}`, kursive
   Bezeichnung oder Verweis wie `[[Schimpfwort]]`; Wortstämme vulg, derb, diskriminierend, beleidigend, Schimpfwort,
   rassistisch, obszön) oder die erste Bedeutung abwertend/pejorativ gekennzeichnet ist, außerdem ein Substantiv, das
   aus einem so entfernten Verb entsteht (Ficken). Bedeutungen weiter hinten, die nur abwertend sind, zählen nicht,
   sonst fielen Wörter wie Hund weg. Ergebnis: 149.586 Grundformen (rund 2.000 entfernt).
2. `haeufigkeit-zuordnen.ts`: Jede Grundform erhält die Anzahl ihrer kleingeschriebenen Form im Korpus; Grundformen,
   die nie vorkommen, entfallen: 88.778 bleiben (`words/wiktionary-lemmata.tsv`). Englische Wörter, die das Wiktionary
   als deutsch führt (Yeast), kommen im Korpus selten vor und fallen so meist weg.
3. `mittelliste.ts`: 3 bis 7 Buchstaben, normalisiert, Anzahl mindestens `MIN_STANDARD` = 50.

**Schnitt gemessen.** Wörter je Länge (3 bis 7 Buchstaben) bei mehreren Mindestanzahlen
(`wortlisten-befund.ts schwellen`):

| Mindestanzahl | 3   | 4     | 5     | 6     | 7     | Summe  |
| ------------- | --- | ----- | ----- | ----- | ----- | ------ |
| 1             | 502 | 1.674 | 3.052 | 4.653 | 5.672 | 15.553 |
| 10            | 467 | 1.434 | 2.372 | 3.508 | 3.872 | 11.653 |
| 25            | 420 | 1.280 | 2.051 | 2.955 | 3.140 | 9.846  |
| **50**        | 373 | 1.166 | 1.772 | 2.488 | 2.563 | 8.362  |
| 100           | 311 | 985   | 1.503 | 1.985 | 1.918 | 6.702  |
| 200           | 269 | 817   | 1.220 | 1.528 | 1.424 | 5.258  |
| 400           | 220 | 673   | 967   | 1.139 | 1.021 | 4.020  |

Zum Vergleich hatte die Liste vor dem Schnitt 523, 1.884, 3.806, 6.131 und 8.131 Wörter (20.475).

**Kennt ein typischer Erwachsener das Wort?** Je Liste dieselbe Ziehung von 100 Wörtern (Seed 10, aus der
sortierten Liste mit 3 bis 7 Buchstaben, `wortlisten-befund.ts stichprobe`), von Hand eingestuft, eine Person, ohne
zweite Bewertung: **B** kennt ein typischer Erwachsener (Alltagswort), **U** unsicher (Fachwort, seltenes oder
veraltetes Wort, Fremdwort, das manche kennen), **N** unbekannt, Eigenname oder nicht deutsch. Bei 100 Wörtern
ist die Unsicherheit etwa ±8 Prozentpunkte. Dateien in `docs/wortlisten-stichproben/bekanntheit/`.

| Liste                                                       | B   | U   | N   |
| ----------------------------------------------------------- | --- | --- | --- |
| Liste vor dem Schnitt (`aktuell`, 20.475 Wörter)            | 55  | 26  | 19  |
| Mindestanzahl 1 (`min1`) \*                                 | 57  | 23  | 20  |
| Mindestanzahl 25 (`min25`) \*                               | 72  | 18  | 10  |
| Mindestanzahl 50 (`min50`) \*                               | 90  | 7   | 3   |
| Mindestanzahl 100 (`min100`) \*                             | 86  | 11  | 3   |
| **Mindestanzahl 50, endgültige Liste** (`min50-endgueltig`) | 83  | 15  | 2   |

\* Diese vier Listen und die erste Zeile entstanden vor der Verschärfung des Filters für vulgäre und beleidigende
Einträge (damals nur erste Bedeutung); die letzte Zeile ist die ausgelieferte Liste. Die Ziehungen unterscheiden
sich dadurch, die Werte sind darum nur grob vergleichbar. Ab Mindestanzahl 50 flacht der Gewinn ab (90, 86 und 83
liegen innerhalb der Unsicherheit), die Liste wird aber mit jeder Stufe kleiner; 50 ist der Kompromiss.

**Schnitt gewählt: 50 für alle Längen.** Ein gelockerter Schnitt für kurze Wörter war nicht nötig:

| Größe | Liste                        | Wörter | Fehlschläge von 1000 | Versuche im Mittel | Versuche max. | Median je Rätsel | Max. je Rätsel |
| ----- | ---------------------------- | ------ | -------------------- | ------------------ | ------------- | ---------------- | -------------- |
| 13×13 | Liste vor dem Schnitt        | 20.475 | 0                    | 1,340              | 6             | 20 ms            | 48 ms          |
| 13×13 | endgültig (Mindestanzahl 50) | 8.362  | 0                    | 1,281              | 5             | 12 ms            | 34 ms          |
| 9×9   | Liste vor dem Schnitt        | 20.475 | 0                    | 1,577              | 8             | 20 ms            | 50 ms          |
| 9×9   | endgültig (Mindestanzahl 50) | 8.362  | 0                    | 1,415              | 6             | 11 ms            | 30 ms          |

Gemessen mit `scripts/zahlen-messung.ts`, Seeds 1 bis 1000, wie im Abschnitt „Messung". Auch die Mindestanzahlen 1
bis 200 ergaben vor der Verschärfung des Filters keinen Fehlschlag (13×13 und 9×9, je 1000 Seeds; mittlere Versuche
1,25 bis 1,32 bei 13×13 und 1,35 bis 1,59 bei 9×9). Ein Heft mit 30 Wortsuchen und 30 Zahlenkreuzworträtseln entsteht
mit der Liste ohne Fehler.

**Grenzen.**

- Die Häufigkeit stammt aus Filmuntertiteln: Alltags- und Umgangssprache ist überrepräsentiert, Schriftsprache und
  Fachwörter sind unterrepräsentiert; Namen aus Filmen ändern nichts, weil nur Wiktionary-Grundformen gelten.
  Gleichschreibung mit anderen Wörtern (Homographen, englische Wörter im deutschen Text) zählt mit.
- Einzelne Einträge sind weiterhin grenzwertig (zum Beispiel HEI, PACE, FEED, TUNTE). Der Filter für Beleidigungen
  prüft nur die Kennzeichnungen im Wiktionary; nicht gekennzeichnete anstößige Wörter bleiben.
- Ob ein Wort „bekannt" ist, ist ein Urteil einer Person.
- Der Filter für Beleidigungen liest nur den ersten Bedeutungsblock der Seite und prüft Stichwörter als Teilzeichenfolgen (`abw`, `pej`, `derb`, `vulg`); er kann daher einzelne anstößige Wörter übersehen und einzelne harmlose entfernen. Er wurde nicht weiter verfeinert, weil die Stichproben danach neu bewertet werden müssten.
- Die Liste ist mit 8.362 Wörtern klein: bei 7 Buchstaben 2.563 Wörter. Für sehr viele Rätsel in einem Heft oder
  größere Gitter wäre die Mindestanzahl 25 (9.846 Wörter) die nächste Stufe.

Zwanzig zufällige Wörter der Liste (PowerShell `Get-Random -SetSeed 7`): GRILL GRAUSIG LEIER PULVER BRAUN ABHILFE
KRITIK PICKEN BAGGERN EINZEL RECKEN ESSBAR KAMIN PANIK EILIG ALLTAGS WÜRZIG DRINNEN LENKER DILL.

## Kandidaten

| Nr. | Kandidat                                                             | Primärquelle                                               | Lizenz                                      | Ablage im Repo erlaubt                                          |
| --- | -------------------------------------------------------------------- | ---------------------------------------------------------- | ------------------------------------------- | --------------------------------------------------------------- |
| 1   | `enz/german-wordlist` (Wortliste von Tanglet)                        | https://github.com/enz/german-wordlist                     | CC0 1.0                                     | ja                                                              |
| 2   | `gambolputty/german-nouns` (Substantive aus dem Wiktionary)          | https://github.com/gambolputty/german-nouns                | CC BY-SA 4.0                                | ja, mit Namensnennung und Weitergabe unter gleichen Bedingungen |
| 3   | LibreOffice `de_DE_frami` (Hunspell, aus igerman98)                  | https://github.com/LibreOffice/dictionaries/tree/master/de | GPL 2 oder 3                                | ja, als GPL                                                     |
| 4   | Wiktionary-Grundformen, selbst ausgezogen                            | https://dumps.wikimedia.org/dewiktionary/latest/           | CC BY-SA 4.0 und GFDL                       | ja, mit Namensnennung und Weitergabe unter gleichen Bedingungen |
| 5   | `davidak/wortliste`                                                  | https://github.com/davidak/wortliste                       | Skript GPL, Daten CC BY-ND, CC BY, CC BY-NC | nein, nicht gemessen                                            |
| -   | Bisherige Liste `words/word_list_german_uppercase_spell_checked.txt` | im Repo, Herkunft nicht dokumentiert                       | unbekannt                                   | Maßstab                                                         |

Belege der Lizenzen, wörtlich aus den Primärquellen:

- Kandidat 1: Die Datei `COPYING` im Repo (https://github.com/enz/german-wordlist/blob/master/COPYING) beginnt mit
  „Creative Commons Legal Code / CC0 1.0 Universal". Die README sagt: „names, proper nouns, toponyms,
  abbreviations, archaic words and outdated spellings are not allowed". Von Grundformen steht dort nichts, die
  Liste enthält Flexionsformen (siehe Stichprobe).
- Kandidat 2: Die Datei `LICENSE` (https://github.com/gambolputty/german-nouns/blob/main/LICENSE) beginnt mit
  „Attribution-ShareAlike 4.0 International"; `pyproject.toml` nennt `license = "CC BY-SA 4.0"`. Die README sagt:
  „Compiled from the WiktionaryDE". Die Datei ist nur Substantive.
- Kandidat 3: `README_de_DE_frami.txt`
  (https://github.com/LibreOffice/dictionaries/blob/master/de/README_de_DE_frami.txt): „Das Wörterbuch und alle
  enthaltenen Wortlisten sind lizenziert unter der GNU GPL, Version 2 oder 3." und „Die zusätzlichen Aufnahmen
  sind ungeprüft." Die `.dic`-Datei enthält Wortstämme mit Affixflags, keine ausgeschriebenen Formen.
- Kandidat 4: https://dumps.wikimedia.org/legal.html: „Except as discussed below, all original textual content is
  licensed under the GNU Free Documentation License (GFDL) and the Creative Commons Attribution-Share-Alike 4.0
  License."
- Kandidat 5: README (https://github.com/davidak/wortliste): „Das Script zur Generierung der Wortliste
  (wortliste-generieren.sh) steht unter der GPL. DWDS ist unter CC BY-ND, LCC unter CC BY und DeReWo unter CC BY-NC
  lizenziert." Wegen ND (keine Bearbeitung) und NC (nicht kommerziell) darf die abgeleitete Liste nicht ins Repo.
  Nicht gemessen.
- Nicht geprüft: Die Wortlisten der Universität Leipzig (https://wortschatz.uni-leipzig.de). Der Server blockiert
  Abrufe mit einer Bot-Schranke, die Lizenz konnte aus der Primärquelle nicht gelesen werden. Die Liste liefert
  ohnehin nur Wortformen mit Häufigkeit, keine Grundformen.

## Wie gemessen wurde

- Alle Kandidaten gehen durch `loadWortliste` aus `src/wortliste.ts`: Großschreibung, nur A-Z und ÄÖÜ, Duplikate
  entfernt. Das ß wird dabei zu SS (`"ß".toUpperCase()`), Umlaute bleiben erhalten.
- Kandidat 2 gibt es einmal komplett („nouns-alle") und einmal ohne Einträge, deren Wortart Toponym, Vorname,
  Nachname, Eigenname, Abkürzung, Buchstabe, Symbol, Affix, gebundenes Lexem oder Zahl nennt („nouns-ohne-namen").
- Kandidat 3 liest nur die Wortstämme vor dem `/`. Die Datei ist ISO-8859-1 kodiert.
- Kandidat 4 entsteht mit `scripts/dewiktionary-lemmata.py` aus `dewiktionary-latest-pages-articles-multistream.xml.bz2`
  (Dump vom 2026-11-01, abgerufen am 2026-11-10): Eine Seite zählt, wenn sie eine deutsche Wortart-Überschrift hat,
  deren Wortarten alle Grundformklassen sind (Substantiv, Verb, Adjektiv, Adverb, Konjunktion, Präposition,
  Pronomen, Partikel und verwandte). Überschriften für Konjugierte Form, Deklinierte Form, Toponym, Vorname,
  Nachname, Eigenname, Abkürzung, Affix und Wortverbindung zählen nicht. In der ersten Stufe (ohne Filter für Beleidigungen) bleiben aus 1.423.063 Seiten 151.587
  Titel (nur Buchstaben).
- Stichprobe: Aus den nach Alphabet sortierten Wörtern mit 3 bis 7 Buchstaben jeder Liste werden mit einem
  seedbaren Zufallsgenerator (mulberry32, Seed 10) per Teilmischen nach Fisher-Yates 100 Wörter gezogen. Dasselbe
  Verfahren gilt für alle Listen, die Wörter stehen in `docs/wortlisten-stichproben/`.
- Die Einstufung hat eine Person von Hand vorgenommen, ohne zweite Bewertung: **G** Grundform (auch Infinitiv,
  Positiv, unveränderliche Wörter, Wörter, die nur im Plural stehen; Sprach- und Völkernamen gelten als G),
  **F** Flexionsform (Plural, Genitiv, Konjugation, Steigerung, Deklination), **E** Eigenname (Person, Ort, Fluss,
  Marke, Gestalt), **S** Sonstiges (Abkürzung, Nichtwort, Bruchstück, nicht erkannt). Gezählt hat
  `scripts/wortlisten-befund.ts labels`. Bei 100 Wörtern liegt die Unsicherheit eines Anteils bei etwa ±10
  Prozentpunkten; die Unterschiede unten sind größer, die zwischen 3 und 6 Eigennamen nicht.

## Umfang

| Liste                    | Roheinträge | nach Normalisierung | davon 3 bis 7 Buchstaben | Roheinträge mit Umlaut | Roheinträge mit ß |
| ------------------------ | ----------- | ------------------- | ------------------------ | ---------------------- | ----------------- |
| bisherige volle Liste    | 2.188.248   | 2.181.029           | 36.549                   | 485.432                | 48.712            |
| 1 enz                    | 685.830     | 675.569             | 70.754                   | 138.703                | 11.974            |
| 2 nouns-alle             | 102.444     | 94.994              | 17.532                   | 15.331                 | 1.840             |
| 2 nouns-ohne-namen       | 92.966      | 88.029              | 13.944                   | 14.529                 | 1.682             |
| 3 frami-Stämme           | 258.204     | 163.511             | 20.858                   | 55.146                 | 4.771             |
| 4 Wiktionary-Grundformen | 151.588     | 149.875             | 20.475                   | 25.942                 | 3.110             |

Die normalisierte Zahl liegt unter der Roheinträge-Zahl durch Bindestriche, Leerzeichen, Punkte, andere Zeichen
und Duplikate nach Großschreibung. Umlaute bleiben in allen Listen erhalten; ß wird immer zu SS.

## Wörter je Länge (nach Normalisierung)

| Länge | alt     | 1 enz  | 2 nouns-alle | 2 nouns-ohne-namen | 3 frami | 4 Wiktionary |
| ----- | ------- | ------ | ------------ | ------------------ | ------- | ------------ |
| 3     | 512     | 724    | 625          | 399                | 687     | 523          |
| 4     | 1.690   | 3.434  | 2.025        | 1.518              | 1.982   | 1.884        |
| 5     | 4.379   | 9.536  | 3.746        | 2.917              | 3.643   | 3.806        |
| 6     | 9.434   | 20.698 | 5.024        | 4.023              | 6.385   | 6.131        |
| 7     | 20.534  | 36.362 | 6.112        | 5.087              | 8.161   | 8.131        |
| 8     | 46.496  | 56.928 | 8.122        | 7.156              | 10.994  | 11.809       |
| 9     | 87.532  | 83.786 | 9.734        | 8.919              | 13.873  | 15.591       |
| 10    | 135.832 | 83.451 | 10.647       | 10.081             | 16.200  | 17.711       |
| 11    | 172.218 | 80.626 | 10.172       | 9.790              | 16.793  | 17.169       |
| 12    | 193.036 | 71.217 | 8.578        | 8.361              | 15.860  | 14.928       |

## Stichproben (100 Wörter, 3 bis 7 Buchstaben, Seed 10)

| Liste                                                | Grundformen | Flexionsformen | Eigennamen | Sonstiges |
| ---------------------------------------------------- | ----------- | -------------- | ---------- | --------- |
| bisherige mittlere Liste (`words/mittel.txt` alt)    | 38          | 41             | 6          | 15        |
| 1 enz                                                | 34          | 63             | 0          | 3         |
| 2 nouns-alle                                         | 72          | 1              | 27         | 0         |
| 2 nouns-ohne-namen                                   | 97          | 0              | 2          | 1         |
| 3 frami-Stämme                                       | 60          | 14             | 20         | 6         |
| 4 Wiktionary-Grundformen (= neue `words/mittel.txt`) | 92          | 1              | 3          | 4         |

## Messung: Zahlenkreuzworträtsel 13×13 und 9×9

`scripts/zahlen-messung.ts` ruft den Generator (`generateZahlenkreuzwort`, mit der Mehrdeutigkeitsprüfung aus
Ticket 08) für die Seeds 1 bis 1000 auf und misst die Zeit je Aufruf (einschließlich des Aufbaus des Wortindex).
Die Liste dient zugleich als `words` und als `dictionary`. Die Versuche (von höchstens 50) stehen im Ergebnis des
Generators (`attempts`). Die Tabelle unten stammt aus einer Kopie des Generators, die die Versuche mitzählte. Alte Liste: `words/mittel.txt` aus dem Stand vor diesem Ticket.

| Größe | Liste               | Wörter | Fehlschläge von 1000 | Versuche im Mittel | Versuche max. | Median je Rätsel | Max. je Rätsel |
| ----- | ------------------- | ------ | -------------------- | ------------------ | ------------- | ---------------- | -------------- |
| 13×13 | alte mittlere Liste | 36.549 | 0                    | 1,362              | 5             | 37 ms            | 84 ms          |
| 13×13 | neue mittlere Liste | 20.475 | 0                    | 1,340              | 6             | 20 ms            | 48 ms          |
| 9×9   | alte mittlere Liste | 36.549 | 0                    | 1,547              | 14            | 36 ms            | 77 ms          |
| 9×9   | neue mittlere Liste | 20.475 | 0                    | 1,577              | 8             | 20 ms            | 50 ms          |

Die Zeiten schwanken von Lauf zu Lauf. Ein früherer Lauf vor der Mehrdeutigkeitsprüfung (13×13, Seeds 1 bis 1000)
ergab für beide Listen 0 Fehlschläge und 1,151 Versuche im Mittel (höchstens 4).

### Schwarzfeld-Muster: Wortplätze über 7 Felder teilen

Die Messung gilt für `MAX_WORD_LENGTH = 7`.

Der Generator teilt jeden Wortplatz mit mehr als 7 Feldern, unabhängig vom längsten Wort der Liste. Schnitte, die
mehr als 5 Schwarzfelder zu einem Block verbinden, nimmt er nur, wo kein anderer möglich ist. Vorher schnitt er nur Plätze, die länger
waren als das längste Wort; mit einer Liste mit langen Wörtern blieb das 13×13-Gitter darum unfüllbar. Gemessen
mit `scripts/zahlen-messung.ts`, Seeds 1 bis 1000 (vorher mit der langen Liste bei 13×13 nur Seeds 1 bis 100).
„Lange Liste" ist die erste Spalte von `words/wiktionary-lemmata.tsv` (87.376 Wörter, auch über 13 Buchstaben).

| Größe | Liste              | Stand   | Fehlschläge | Versuche im Mittel | Versuche max. | Schwarzfelder im Mittel | Größter Block im Mittel | Größter Block max. |
| ----- | ------------------ | ------- | ----------- | ------------------ | ------------- | ----------------------- | ----------------------- | ------------------ |
| 13×13 | `words/mittel.txt` | vorher  | 0           | 1,28               | 5             | 61,4                    | 10,0                    | 39                 |
| 13×13 | `words/mittel.txt` | nachher | 0           | 1,33               | 6             | 61,4                    | 6,6                     | 17                 |
| 9×9   | `words/mittel.txt` | vorher  | 0           | 1,42               | 6             | 27,7                    | 6,7                     | 15                 |
| 9×9   | `words/mittel.txt` | nachher | 0           | 1,45               | 7             | 27,8                    | 5,2                     | 11                 |
| 13×13 | lange Liste        | vorher  | 100 von 100 | –                  | –             | –                       | –                       | –                  |
| 13×13 | lange Liste        | nachher | 0           | 1,41               | 6             | 61,3                    | 6,5                     | 15                 |
| 9×9   | lange Liste        | vorher  | 0           | 1,73               | 13            | 16,0                    | 1,0                     | 1                  |
| 9×9   | lange Liste        | nachher | 0           | 1,55               | 7             | 27,9                    | 5,2                     | 11                 |

Bei 9×9 füllte der alte Stand das Gitter aus der langen Liste mit zehn Wörtern zu 9 Buchstaben ohne weiteres
Schwarzfeld; jetzt haben die Wörter 3 bis 7 Buchstaben wie mit der mittleren Liste.

## Bewertung

- **enz** hat die meisten kurzen Wörter und keine Eigennamen, aber fast zwei Drittel Flexionsformen. Es ist das
  Gegenteil des Ziels.
- **nouns** ist sauber (97 % Grundformen ohne Namen), enthält aber nur Substantive und hat bei 3 bis 5 Buchstaben
  ein Viertel weniger Wörter als die alte Liste (4.834 statt 6.581). Mit allen Einträgen sind über ein Viertel
  Eigennamen.
- **frami** liefert viele Eigennamen (20 %), Flexionsformen (14 %) und bei Verben Wortstämme statt Infinitive.
- **Wiktionary-Grundformen** haben Substantive, Verben, Adjektive und Adverbien als Grundformen, kaum Namen und
  etwa so viele kurze Wörter wie die alte Liste. Die Wörter sind eher vollständig als geläufig: Fachwörter und
  seltene Wörter (zum Beispiel ADULAR, KHICHRI) bleiben drin.

## Grenzen

- Die Einstufung ist ein Urteil einer Person, kein Abgleich mit einem Wörterbuch; die Stichprobe hat nur 100 Wörter.
- Geläufigkeit ist nicht gemessen. Eine Häufigkeitsliste mit freier Lizenz wurde nicht gefunden (Leipzig nicht
  prüfbar, DeReWo CC BY-NC).
- Die neue mittlere Liste hat mit 7 Buchstaben nur noch rund 8.100 Wörter (alt: 20.534). Das 13×13-Zahlenkreuz-
  worträtsel entsteht trotzdem (siehe „Messung"). Kandidat 1 (CC0) wäre die Quelle mit mehr Wörtern, allerdings mit
  etwa zwei Dritteln Flexionsformen.
- Die Weitergabe der Wörter aus Kandidat 4 unterliegt CC BY-SA 4.0 (siehe `words/QUELLE.md`); der Code im Repo
  bleibt MIT.

## Dateien

- `scripts/wortlisten-befund.ts`: Zählung, Stichprobe, Auszählung der Einstufungen.
- `scripts/zahlen-messung.ts`: Messung des Zahlenkreuzworträtsels (Seeds, Fehlschläge, Zeit, Versuche,
  Schwarzfelder, Wortlängen).
- `scripts/dewiktionary-lemmata.py`: Auszug der Grundformen aus dem Wiktionary-Dump.
- `scripts/haeufigkeit-zuordnen.ts`: ordnet den Grundformen Korpus-Anzahlen zu (`words/wiktionary-lemmata.tsv`).
- `scripts/mittelliste.ts`: leitet `words/mittel.txt` aus `words/wiktionary-lemmata.tsv` ab (3 bis 7 Buchstaben, mindestens 50 im Korpus).
- `docs/wortlisten-stichproben/*.tsv`: die Stichproben mit Einstufung.
- `docs/wortlisten-stichproben/bekanntheit/*.tsv`: Stichproben mit Einstufung B, U, N.
- `words/wiktionary-lemmata.tsv`: die 88.778 Grundformen mit Korpus-Anzahl, `words/QUELLE.md`: Quelle und Lizenz.

Neu erzeugen:

    python -I scripts/dewiktionary-lemmata.py <dump.xml.bz2> <lemmata.txt>
    pnpm exec ts-node scripts/haeufigkeit-zuordnen.ts <lemmata.txt> <de_full.txt> words/wiktionary-lemmata.tsv
    pnpm mittelliste
    pnpm exec ts-node scripts/wortlisten-befund.ts schwellen words/wiktionary-lemmata.tsv
    pnpm exec ts-node scripts/wortlisten-befund.ts stichprobe words/mittel.txt <neue-stichprobe.tsv>
    pnpm exec ts-node scripts/wortlisten-befund.ts stats <downloadVerzeichnis> <ausgabeVerzeichnis>
    pnpm exec ts-node scripts/wortlisten-befund.ts labels docs/wortlisten-stichproben

`stats` schreibt die unbewerteten Stichproben in ein leeres Ausgabeverzeichnis (es überschreibt nie vorhandene
Dateien) und liest `words/word_list_german_uppercase_spell_checked.txt`. Es erwartet im Download-Verzeichnis `enz/words`, `nouns/nouns.csv`, `frami/de_DE_frami.dic` und
`dewikt/lemmata.txt`.
