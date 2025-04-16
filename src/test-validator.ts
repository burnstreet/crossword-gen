#!/usr/bin/env node
import { Command } from 'commander';
import * as fs from 'fs';
import * as path from 'path';
import { validateCrosswordGrid } from './utils/grid-validator';

const program = new Command();

program
  .name('validator-test')
  .description('Testet generierte Kreuzworträtsel auf Validität')
  .version('1.0.0')
  .requiredOption('-i, --input <path>', 'Pfad zur Raster-Datei oder zum Ausgabeverzeichnis')
  .option('-v, --verbose', 'Ausführliche Ausgabe', false)
  .parse(process.argv);

const options = program.opts();

async function main() {
  try {
    // Prüfe, ob der Pfad existiert
    if (!fs.existsSync(options.input)) {
      console.error(`Fehler: Der Pfad '${options.input}' existiert nicht.`);
      process.exit(1);
    }

    // Bestimme, ob es sich um eine Datei oder ein Verzeichnis handelt
    const stats = fs.statSync(options.input);
    
    if (stats.isDirectory()) {
      // Es ist ein Verzeichnis - teste alle Rasterdateien
      const files = fs.readdirSync(options.input)
        .filter(file => file.includes('_raster') && file.endsWith('.txt'))
        .map(file => path.join(options.input, file));
      
      if (files.length === 0) {
        console.error(`Keine Raster-Dateien im Verzeichnis '${options.input}' gefunden.`);
        process.exit(1);
      }
      
      let allValid = true;
      
      for (const file of files) {
        const result = await testFile(file);
        if (!result) {
          allValid = false;
        }
      }
      
      if (allValid) {
        console.log('\n✅ Alle Tests bestanden!');
      } else {
        console.error('\n❌ Einige Tests sind fehlgeschlagen!');
        process.exit(1);
      }
    } else {
      // Es ist eine Datei - teste diese Datei
      const result = await testFile(options.input);
      if (!result) {
        process.exit(1);
      }
    }
  } catch (error) {
    console.error('Fehler beim Testen:', error);
    process.exit(1);
  }
}

async function testFile(filePath: string): Promise<boolean> {
  console.log(`\nTeste Datei: ${filePath}`);
  
  try {
    // Lese die Datei
    const content = await fs.promises.readFile(filePath, 'utf-8');
    const grid = content.split('\n').filter(line => line.trim().length > 0);
    
    // Validiere das Raster
    const validationResult = validateCrosswordGrid(grid);
    
    if (validationResult.isValid) {
      console.log(`✅ ${path.basename(filePath)}: Das Raster ist gültig.`);
      return true;
    } else {
      console.error(`❌ ${path.basename(filePath)}: Das Raster ist ungültig.`);
      
      // Zeige Fehler an
      for (const error of validationResult.errors) {
        let message = `   - ${error.message}`;
        if (error.position) {
          const row = error.position.row;
          const col = error.position.col;
          message += ` (${row + 1},${col + 1})`;
          
          // Zeige das Problem visuell an, wenn der verbose-Modus aktiv ist
          if (options.verbose) {
            message += '\n';
            const lines = [...grid];
            
            // Markiere die problematische Stelle
            const lineAbove = row > 0 ? lines[row - 1] : null;
            const line = lines[row];
            const lineBelow = row < lines.length - 1 ? lines[row + 1] : null;
            
            if (lineAbove) {
              message += `      ${lineAbove}\n`;
            }
            
            message += `      ${line}\n`;
            message += `      ${' '.repeat(col)}^`;
            
            if (lineBelow) {
              message += `\n      ${lineBelow}`;
            }
          }
        }
        console.error(message);
      }
      
      return false;
    }
  } catch (error) {
    console.error(`Fehler beim Lesen der Datei ${filePath}:`, error);
    return false;
  }
}

main().catch(console.error); 