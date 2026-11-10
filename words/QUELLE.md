# Quelle und Lizenz der Wortlisten

## wiktionary-lemmata.tsv und mittel.txt

`wiktionary-lemmata.tsv` enthält deutsche Grundformen (Substantive, Verben, Adjektive, Adverbien und verwandte
Wortarten; ohne Flexionsformen, Namen, Abkürzungen und Einträge mit vulgärer oder beleidigender Kennzeichnung) aus dem
deutschen Wiktionary, je mit der Anzahl ihres Vorkommens in einem Untertitel-Korpus (eine Zeile `Wort<TAB>Anzahl`).
`mittel.txt` ist daraus abgeleitet: 3 bis 7 Buchstaben, normalisiert, Anzahl mindestens 50 (`npm run mittelliste`).

- Wörter: Wiktionary-Autorinnen und -Autoren, https://de.wiktionary.org, Dump
  https://dumps.wikimedia.org/dewiktionary/latest/dewiktionary-latest-pages-articles-multistream.xml.bz2
  vom 2026-11-01, abgerufen am 2026-11-10. Ausgezogen mit `scripts/dewiktionary-lemmata.py`.
  Lizenz: Creative Commons Attribution-ShareAlike 4.0 und GFDL, laut https://dumps.wikimedia.org/legal.html.
- Häufigkeiten: FrequencyWords von Hermit Dave, https://github.com/hermitdave/FrequencyWords, Liste
  `content/2018/de/de_full.txt` (OpenSubtitles 2018), abgerufen am 2026-11-10. Lizenz laut README
  (https://github.com/hermitdave/FrequencyWords/blob/master/README.md): „MIT License for code. CC-by-sa-4.0 for
  content." Zugeordnet mit `scripts/haeufigkeit-zuordnen.ts`.
- Beide Dateien sind Bearbeitungen und stehen deshalb unter CC BY-SA 4.0
  (https://creativecommons.org/licenses/by-sa/4.0/). Der Code im Repo steht unter MIT.
- Herleitung, Schnitt und Messung: `docs/wortlisten-befund.md`.

## word_list_german_uppercase_spell_checked.txt, small.txt

Die volle Liste war die frühere Quelle der mittleren Liste. Ihre Herkunft und Lizenz sind nicht dokumentiert.
