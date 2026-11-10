"""Extracts German base forms (lemmas) from a German Wiktionary dump.

Usage: python -I scripts/dewiktionary-lemmata.py <dewiktionary-pages-articles.xml.bz2> <out.txt>

A page counts when it has a German word-class heading whose classes are all lemma classes; headings
of other classes (inflected form, proper name, abbreviation, affix, phrase) do not count. A page is dropped when
any meaning carries a vulgar, offensive or insulting label, or when the first meaning carries a derogatory label
(a K template, an italic label or a link such as [[Schimpfwort]] or [[pejorativ]]). Writes one title per line.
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
MEANINGS = re.compile(r"\{\{Bedeutungen\}\}\n((?:[^\n]+\n)*)")
LABELS = re.compile(
    r"\{\{K\|([^}]*)\}\}|''([^']*)''|\[\[(Schimpfwort|pejorativ|vulgär|abwertend|derb|obszön)\]\]"
)
OFFENSIVE = re.compile(r"vulg|derb|diskriminier|beleidig|schimpf|rassist|obszön", re.I)
DEROGATORY = re.compile(r"abw|pej", re.I)


def is_lemma(text: str) -> bool:
    for heading in HEADING.findall(text):
        classes = WORTART.findall(heading)
        if classes and all(c in LEMMA for c in classes):
            return True
    return False


def is_derogatory(text: str) -> bool:
    meanings = MEANINGS.search(text)
    if not meanings:
        return False
    lines = [line for line in meanings.group(1).split("\n") if line]
    labels = [["".join(label) for label in LABELS.findall(line)] for line in lines]
    end = next((i for i, line in enumerate(lines) if line.startswith(":[1")), -1)
    first = [label for line in labels[: end + 1] for label in line]
    return any(OFFENSIVE.search(label) for line in labels for label in line) or any(
        DEROGATORY.search(label) for label in first
    )


def main(src: str, dest: str) -> None:
    pages = 0
    kept: list[str] = []
    dropped: set[str] = set()
    for _, el in ET.iterparse(bz2.open(src), events=("end",)):
        if not el.tag.endswith("}page"):
            continue
        pages += 1
        title = el.find("{*}title").text
        ns = el.find("{*}ns").text
        text = el.find("{*}revision/{*}text").text or ""
        if ns == "0" and WORD.match(title) and is_lemma(text):
            if is_derogatory(text):
                dropped.add(title.lower())
            else:
                kept.append(title)
        el.clear()
    # A noun made from a dropped verb (Ficken from ficken) goes with it.
    result = [title for title in kept if title.lower() not in dropped]
    with open(dest, "w", encoding="utf-8", newline="\n") as out:
        out.write("".join(title + "\n" for title in result))
    print(f"pages={pages} lemmas={len(result)} dropped_as_offensive={len(kept) - len(result) + len(dropped)}")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
