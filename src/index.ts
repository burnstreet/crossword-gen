#!/usr/bin/env node
import { Command } from 'commander';
import * as fs from 'fs';
import * as path from 'path';
import { generateCrosswords } from './generator';
import { GeneratorOptions } from './models/types';
import { loadWordlist, ensureDirectoryExists, writeFile, createOutputFilePath } from './utils/file-utils';
import { validateCrosswordGrid } from './utils/grid-validator';

const program = new Command();

program
  .name('zahlenkreuzwortraetsel')
  .description('Generator für Zahlenkreuzworträtsel aus einer Wortliste')
  .version('1.0.0')
  .requiredOption('-w, --wordlist <path>', 'Pfad zur Wortliste (eine Zeile pro Wort)')
  .option('-r, --rows <number>', 'Anzahl der Zeilen im Rätsel', '15')
  .option('-c, --columns <number>', 'Anzahl der Spalten im Rätsel', '15')
  .option('-n, --number <number>', 'Anzahl der zu erzeugenden Rätsel', '1')
  .option('-o, --output <directory>', 'Ausgabeverzeichnis', './output')
  .parse(process.argv);

const options = program.opts();

// Hauptfunktion
async function main() {
  try {
    // Parameter validieren
    const rows = parseInt(options.rows, 10);
    const columns = parseInt(options.columns, 10);
    const numberOfPuzzles = parseInt(options.number, 10);
    
    if (rows < 5 || columns < 5) {
      console.error('Fehler: Rätsel sollte mindestens 5x5 Zellen haben.');
      process.exit(1);
    }

    if (numberOfPuzzles < 1) {
      console.error('Fehler: Anzahl der Rätsel muss mindestens 1 sein.');
      process.exit(1);
    }

    // Wortliste laden
    console.log(`Lade Wortliste aus ${options.wordlist}...`);
    const wordlist = await loadWordlist(options.wordlist);
    console.log(`${wordlist.length} Wörter geladen.`);

    // Ausgabeverzeichnis erstellen, falls es nicht existiert
    ensureDirectoryExists(options.output);
    
    // Rätsel generieren
    console.log(`Erzeuge ${numberOfPuzzles} Rätsel mit Größe ${rows}x${columns}...`);
    const puzzles = await generateCrosswords(wordlist, rows, columns, numberOfPuzzles);

    // Validiere die generierten Rätsel
    console.log('Validiere generierte Rätsel...');
    let allValid = true;
    const invalidPuzzles: number[] = [];

    for (let i = 0; i < puzzles.length; i++) {
      const puzzle = puzzles[i];
      const validationResult = validateCrosswordGrid(puzzle.grid);
      
      if (!validationResult.isValid) {
        allValid = false;
        invalidPuzzles.push(i + 1);
        
        console.error(`❌ Rätsel ${i + 1} ist ungültig:`);
        for (const error of validationResult.errors) {
          console.error(`   - ${error.message}`);
        }
      } else {
        console.log(`✅ Rätsel ${i + 1} ist gültig.`);
      }
    }

    if (!allValid) {
      const warningMessage = `⚠️ WARNUNG: Die Rätsel ${invalidPuzzles.join(', ')} haben Validierungsprobleme!`;
      console.error('\n' + warningMessage);
      console.error('Die Dateien werden trotzdem erzeugt, könnten aber Probleme aufweisen.');
      console.error('Verwenden Sie den Validator (node dist/test-validator.js) für detaillierte Informationen.');
    }

    // Ausgabedateien erstellen
    for (let i = 0; i < puzzles.length; i++) {
      const puzzle = puzzles[i];
      const baseFilename = `raetsel_${i + 1}`;
      
      // UTF-8 Rasterausgabe
      writeFile(
        createOutputFilePath(options.output, `${baseFilename}_raster`, 'txt'),
        puzzle.grid.join('\n')
      );
      
      // Mapping Buchstaben -> Zahl
      const mappingContent = Object.entries(puzzle.letterMapping)
        .map(([letter, number]) => `${letter}: ${number}`)
        .join('\n');
      writeFile(
        createOutputFilePath(options.output, `${baseFilename}_mapping`, 'txt'),
        mappingContent
      );
      
      // Zahlenraster mit Linientrennern
      writeFile(
        createOutputFilePath(options.output, `${baseFilename}_zahlen`, 'txt'),
        puzzle.numberGrid.join('\n')
      );
      
      // HTML-Datei
      writeFile(
        createOutputFilePath(options.output, baseFilename, 'html'),
        puzzle.html
      );
    }

    // HTML-Ausgabe für Buch generieren
    const bookHtml = generateBookHtml(puzzles);
    writeFile(
      createOutputFilePath(options.output, 'buch', 'html'),
      bookHtml
    );

    console.log(`Fertig! Alle Rätsel wurden im Verzeichnis ${options.output} gespeichert.`);
  } catch (error) {
    console.error('Fehler bei der Generierung:', error);
    process.exit(1);
  }
}

// Erstellt ein HTML für ein Buch mit allen Rätseln
function generateBookHtml(puzzles: any[]): string {
  // Hier HTML für ein Druckbares A4-Buch generieren
  let html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Zahlenkreuzworträtsel Buch</title>
  <style>
    @page {
      size: A4;
      margin: 1cm;
    }
    body {
      font-family: Arial, sans-serif;
    }
    .puzzle-page {
      page-break-after: always;
      padding: 1cm;
    }
    .puzzle-title {
      font-size: 18pt;
      text-align: center;
      margin-bottom: 1cm;
    }
    table.crossword {
      border-collapse: collapse;
      margin: 0 auto;
    }
    table.crossword td {
      width: 25px;
      height: 25px;
      text-align: center;
      vertical-align: middle;
      border: 1px solid black;
      font-size: 12pt;
    }
    table.crossword td.blocked {
      background-color: black;
    }
    .letter-mapping {
      margin-top:.5cm;
      columns: 2;
    }
  </style>
</head>
<body>`;

  // Rätselseiten
  for (let i = 0; i < puzzles.length; i++) {
    html += `
  <div class="puzzle-page">
    <div class="puzzle-title">Zahlenkreuzworträtsel ${i + 1}</div>
    ${puzzles[i].htmlPuzzleOnly}
  </div>`;
  }
  
  // Lösungsseiten
  for (let i = 0; i < puzzles.length; i++) {
    html += `
  <div class="puzzle-page">
    <div class="puzzle-title">Lösung zu Rätsel ${i + 1}</div>
    ${puzzles[i].htmlSolutionOnly}
  </div>`;
  }

  html += `
</body>
</html>`;

  return html;
}

main().catch(console.error); 