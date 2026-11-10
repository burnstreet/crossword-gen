# Quelle und Lizenz der Wortlisten

## wiktionary-lemmata.txt und mittel.txt

`wiktionary-lemmata.txt` enthält die deutschen Grundformen (Substantive, Verben, Adjektive, Adverbien und
verwandte Wortarten, ohne Flexionsformen, Namen, Abkürzungen) aus dem deutschen Wiktionary. `mittel.txt` ist
daraus abgeleitet (3 bis 7 Buchstaben, normalisiert, `npm run mittelliste`).

- Quelle: Wiktionary-Autorinnen und -Autoren, https://de.wiktionary.org, Dump
  https://dumps.wikimedia.org/dewiktionary/latest/dewiktionary-latest-pages-articles-multistream.xml.bz2
  vom 2026-11-01, abgerufen am 2026-11-10. Ausgezogen mit `scripts/dewiktionary-lemmata.py`.
- Lizenz: Creative Commons Attribution-ShareAlike 4.0 (und GFDL), laut https://dumps.wikimedia.org/legal.html.
  Beide Dateien sind Bearbeitungen und stehen deshalb unter CC BY-SA 4.0
  (https://creativecommons.org/licenses/by-sa/4.0/). Der Code im Repo steht unter MIT.
- Herleitung und Messung: `docs/wortlisten-befund.md`.

## word_list_german_uppercase_spell_checked.txt, small.txt

Die volle Liste ist die bisherige Quelle der mittleren Liste. Ihre Herkunft und Lizenz sind nicht dokumentiert.
