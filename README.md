# Rätselheft-Generator

Erzeugt ein Rätselheft als eigenständige HTML-Datei, mit Wortsuchen und Zahlenkreuzworträtseln samt Lösungsseiten. Gleicher Seed, gleiches Heft.

## Voraussetzungen

Node.js 22 oder neuer.

```
pnpm install
pnpm build
```

## Benutzung

```
pnpm start --wortsuche 2 --zahlen 2 --out heft.html
```

Ohne `--seed` wird einer gewürfelt und ausgegeben. Mit demselben Seed und denselben Optionen entsteht dasselbe Heft.

| Option                    | Bedeutung                              | Standard           |
| ------------------------- | -------------------------------------- | ------------------ |
| `--wortsuche <n>`         | Anzahl Wortsuchen                      | 0                  |
| `--zahlen <n>`            | Anzahl Zahlenkreuzworträtsel           | 0                  |
| `--zahlen-groesse <n>`    | Kantenlänge Zahlenkreuzwort (ungerade) | 13                 |
| `--versuche <n>`          | Muster-Versuche je Zahlenkreuzwort     | 250                |
| `--schwierigkeit <stufe>` | `leicht`, `mittel` oder `schwer`       | `mittel`           |
| `--wortsuche-groesse <n>` | Kantenlänge der Wortsuche              | 20                 |
| `--wortsuche-woerter <n>` | Wörter pro Wortsuche                   | 12                 |
| `--seed <n>`              | Seed                                   | zufällig           |
| `--words <pfad>`          | Wortliste                              | `words/mittel.txt` |
| `--out <pfad>`            | Ausgabedatei                           | `heft.html`        |

## Entwicklung

```
pnpm dev --wortsuche 1         # ohne Build starten
pnpm test:unit                 # Vitest
pnpm test:e2e                  # Build, Playwright-BDD gegen features/
pnpm test                      # beides
pnpm typecheck
```

Die Anforderungen stehen als Gherkin-Szenarien in [features/](features/). Spezifikation und Tickets liegen unter [.scratch/raetselheft-generator/](.scratch/raetselheft-generator/), Begriffe in `GLOSSARY.md`, Entscheidungen in `docs/adr/`.

## Wortlisten

`words/mittel.txt` ist aus Wiktionary-Lemmata und Häufigkeiten abgeleitet und wird mit `pnpm mittelliste` neu erzeugt. Herkunft und Messung: [words/QUELLE.md](words/QUELLE.md), [docs/wortlisten-befund.md](docs/wortlisten-befund.md).

## Lizenz

Code: MIT. Die aus Wiktionary und FrequencyWords abgeleiteten Wortlisten in `words/` stehen unter CC BY-SA 4.0. Die Pokémon-Listen sind davon ausgenommen, siehe [words/QUELLE.md](words/QUELLE.md).
