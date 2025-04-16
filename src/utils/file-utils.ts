import * as fs from 'fs';
import * as path from 'path';

/**
 * Lädt die Wortliste aus einer Datei
 */
export async function loadWordlist(filePath: string): Promise<string[]> {
  try {
    const content = await fs.promises.readFile(filePath, 'utf-8');
    return content
      .split('\n')
      .map((line: string) => line.trim())
      .filter((word: string) => word.length > 0);
  } catch (error) {
    console.error(`Fehler beim Laden der Wortliste: ${error}`);
    process.exit(1);
  }
  return [];
}

/**
 * Erstellt ein Verzeichnis, falls es nicht existiert
 */
export function ensureDirectoryExists(directory: string): void {
  if (!fs.existsSync(directory)) {
    fs.mkdirSync(directory, { recursive: true });
  }
}

/**
 * Schreibt Daten in eine Datei
 */
export function writeFile(filePath: string, content: string): void {
  try {
    fs.writeFileSync(filePath, content, 'utf-8');
  } catch (error) {
    console.error(`Fehler beim Schreiben in Datei ${filePath}: ${error}`);
  }
}

/**
 * Erzeugt einen Dateipfad im Ausgabeverzeichnis
 */
export function createOutputFilePath(outputDir: string, baseName: string, extension: string): string {
  return path.join(outputDir, `${baseName}.${extension}`);
} 