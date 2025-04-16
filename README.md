# Zahlenkreuzworträtsel-Generator

Ein TypeScript-basierter Generator für Zahlenkreuzworträtsel.

## Beschreibung

Dieses Tool erzeugt Zahlenkreuzworträtsel aus einer gegebenen Wortliste. Bei einem Zahlenkreuzworträtsel werden keine Definitionen gedruckt, sondern jedes Ratefeld ist mit einer Zahl gekennzeichnet, die einem Buchstaben entspricht.

Der Generator erstellt:
- Das Rätselraster
- Ein Mapping von Buchstaben zu Zahlen
- Ein Zahlenraster mit Linientrennern zwischen den Zeilen
- HTML-Dateien für die Rätsel und ihre Lösungen

## Installation

```bash
# Repository klonen
git clone https://github.com/username/zahlenkreuzwortraetsel-generator.git
cd zahlenkreuzwortraetsel-generator

# Abhängigkeiten installieren
npm install

# Projekt bauen
npm run build
```

## Verwendung

```bash
# Einfache Verwendung mit Standardeinstellungen
npm start -- -w words/small.txt

# Mit benutzerdefinierten Optionen
npm start -- -w words/small.txt -r 10 -c 10 -n 5 -o ./meine-raetsel
```

### Optionen

- `-w, --wordlist <path>`: Pfad zur Wortliste (eine Zeile pro Wort) [erforderlich]
- `-r, --rows <number>`: Anzahl der Zeilen im Rätsel [Standard: 15]
- `-c, --columns <number>`: Anzahl der Spalten im Rätsel [Standard: 15]
- `-n, --number <number>`: Anzahl der zu erzeugenden Rätsel [Standard: 1]
- `-o, --output <directory>`: Ausgabeverzeichnis [Standard: ./output]

## Funktionsweise

Der Generator arbeitet in folgenden Schritten:
1. Parameter parsen - Zeilen, Spalten, Wortliste, Anzahl Rätsel
2. Wortliste laden
3. Raster erstellen
4. Raster mit Wörtern aus der Liste befüllen
   - Dabei bleibt zwischen Wörtern einer Zeile / einer Spalte eine Zelle frei
5. Raster in eine UTF-8-Datei schreiben
6. Datei mit zufälligem Mapping Buchstaben -> Zahl erstellen
7. Datei mit Zahlenraster erstellen, dabei Linien zwischen den Zeilen mittels '+' ziehen
8. HTML-Dateien für die Zahlenrätsel und die Lösungen erstellen

## Lizenz

MIT 