"""Extracts German base forms (lemmas) from a German Wiktionary dump.

Usage: python -I scripts/dewiktionary-lemmata.py <dewiktionary-pages-articles.xml.bz2> <out.txt>

A page counts when it has a German word-class heading whose classes are all lemma classes; headings
of other classes (inflected form, proper name, abbreviation, affix, phrase) do not count. Writes one title per line.
"""
import bz2
import re
import sys
import xml.etree.ElementTree as ET

LEMMA = {
    "Substantiv", "Verb", "Adjektiv", "Adverb", "Konjunktion", "Subjunktion", "Präposition",
    "Postposition", "Pronomen", "Interjektion", "Partikel", "Artikel", "Numerale", "Pronominaladverb",
    "Gradpartikel", "Modalpartikel", "Antwortpartikel", "Negationspartikel", "Possessivpronomen",
    "Demonstrativpronomen", "Indefinitpronomen", "Interrogativpronomen", "Personalpronomen",
    "Reflexivpronomen", "Relativpronomen", "Interrogativadverb", "Konjunktionaladverb",
    "Kardinalzahl", "Ordinalzahl", "Zahlwort", "Vergleichspartikel", "Abtönungspartikel",
    "Intensitätspartikel", "Fokuspartikel", "Reziprokpronomen", "Relativadverb", "Lokaladverb",
    "Temporaladverb", "Kausaladverb", "Modaladverb", "Zirkumposition",
}
HEADING = re.compile(r"^===\s*\{\{Wortart\|[^}]*\|Deutsch\}\}.*$", re.M)
WORTART = re.compile(r"\{\{Wortart\|([^|}]*)\|Deutsch\}\}")
WORD = re.compile(r"^[A-Za-zÄÖÜäöüß]+$")


def is_lemma(text: str) -> bool:
    for heading in HEADING.findall(text):
        classes = WORTART.findall(heading)
        if classes and all(c in LEMMA for c in classes):
            return True
    return False


def main(src: str, dest: str) -> None:
    pages = kept = 0
    with open(dest, "w", encoding="utf-8", newline="\n") as out:
        for _, el in ET.iterparse(bz2.open(src), events=("end",)):
            if not el.tag.endswith("}page"):
                continue
            pages += 1
            title = el.find("{*}title").text
            ns = el.find("{*}ns").text
            text = el.find("{*}revision/{*}text").text or ""
            if ns == "0" and WORD.match(title) and is_lemma(text):
                out.write(title + "\n")
                kept += 1
            el.clear()
    print(f"pages={pages} lemmas={kept}")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
