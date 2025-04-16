import { CrosswordPuzzle } from './models/types';

/**
 * Generiert mehrere Zahlenkreuzworträtsel
 * 
 * @param wordlist Liste aller verfügbaren Wörter
 * @param rows Anzahl der Zeilen im Rätsel
 * @param columns Anzahl der Spalten im Rätsel
 * @param count Anzahl der zu generierenden Rätsel
 * @returns Array mit den generierten Rätseln
 */
export async function generateCrosswords(
  wordlist: string[],
  rows: number,
  columns: number,
  count: number
): Promise<CrosswordPuzzle[]> {
  const results: CrosswordPuzzle[] = [];
  
  // Filtere Wörter, die zu lang für das Raster sind
  const filteredWordlist = wordlist.filter(word => word.length <= columns && word.length > 1);
  
  if (filteredWordlist.length < 5) {
    throw new Error('Nicht genügend Wörter in der Wortliste für das gegebene Rasterformat');
  }
  
  // Generiere die gewünschte Anzahl an Rätseln
  for (let i = 0; i < count; i++) {
    // Erstelle ein neues Rätsel
    const puzzle = await createCrosswordPuzzle(filteredWordlist, rows, columns);
    results.push(puzzle);
  }
  
  return results;
}

/**
 * Erstellt ein einzelnes Zahlenkreuzworträtsel
 */
async function createCrosswordPuzzle(
  wordlist: string[],
  rows: number,
  columns: number
): Promise<CrosswordPuzzle> {
  // 1. Erstelle ein leeres Raster
  const grid = createEmptyGrid(rows, columns);
  
  // 2. Fülle das Raster mit Wörtern
  const filledGrid = fillGridWithWords(grid, wordlist);
  
  // 3. Erzeuge das Mapping Buchstabe -> Zahl
  const letterMapping = createLetterToNumberMapping(filledGrid);
  
  // 4. Erzeuge das Zahlenraster
  const numberGrid = createNumberGrid(filledGrid, letterMapping);
  
  // 5. Erzeuge HTML für das Rätsel
  const html = createHTML(filledGrid, letterMapping, numberGrid);
  
  // 6. Erzeuge HTML nur für das Rätsel
  const htmlPuzzleOnly = createPuzzleOnlyHTML(numberGrid, letterMapping);
  
  // 7. Erzeuge HTML nur für die Lösung
  const htmlSolutionOnly = createSolutionOnlyHTML(filledGrid, letterMapping, numberGrid);
  
  return {
    grid: filledGrid,
    letterMapping,
    numberGrid,
    html,
    htmlPuzzleOnly,
    htmlSolutionOnly
  };
}

/**
 * Erstellt ein leeres Kreuzworträtselraster
 */
function createEmptyGrid(rows: number, columns: number): string[] {
  return Array(rows).fill('').map(() => Array(columns).fill('#').join(''));
}

/**
 * Füllt das Raster mit Wörtern aus der Wortliste
 */
function fillGridWithWords(grid: string[], wordlist: string[]): string[] {
  // Erstelle eine tiefe Kopie des Gitters
  const newGrid = [...grid].map(row => row);
  const rows = newGrid.length;
  const columns = newGrid[0].length;
  
  // Mische die Wortliste
  const shuffledWords = [...wordlist].sort(() => Math.random() - 0.5);
  
  // Lösungsraster als 2D-Array
  const gridArray = newGrid.map(row => row.split(''));
  
  // Markiere alle Zellen, die als Trenner dienen sollen
  const separatorCells: boolean[][] = Array(rows).fill(null).map(() => Array(columns).fill(false));
  
  // Beginnend bei jeder zweiten Zeile (Zeile 0, 2, 4, ...), fülle horizontal Wörter ein
  for (let r = 0; r < rows; r += 2) {
    let c = 0;
    while (c < columns) {
      // Finde ein Wort, das noch in diese Zeile passt
      const remainingSpace = columns - c;
      if (remainingSpace <= 1) break;
      
      const wordCandidates = shuffledWords.filter(word => word.length <= remainingSpace);
      if (wordCandidates.length === 0) break;
      
      // Wähle ein zufälliges Wort aus den Kandidaten
      const wordIndex = Math.floor(Math.random() * wordCandidates.length);
      const word = wordCandidates[wordIndex];
      
      // Entferne das Wort aus der Liste
      const originalIndex = shuffledWords.indexOf(word);
      if (originalIndex !== -1) {
        shuffledWords.splice(originalIndex, 1);
      }
      
      // Füge das Wort ins Raster ein
      for (let i = 0; i < word.length; i++) {
        gridArray[r][c + i] = word[i];
      }
      
      // Markiere die Zelle nach dem Wort als Separator, falls nicht am Rand
      if (c + word.length < columns) {
        separatorCells[r][c + word.length] = true;
      }
      
      // Springe zur nächsten Position (nach dem Wort + 1 Zelle als Trenner)
      c += word.length + 1;
    }
  }
  
  // Beginnend bei jeder zweiten Spalte (Spalte 0, 2, 4, ...), fülle vertikal Wörter ein
  for (let c = 0; c < columns; c += 2) {
    let r = 0;
    while (r < rows) {
      // Finde ein Wort, das noch in diese Spalte passt
      const remainingSpace = rows - r;
      if (remainingSpace <= 1) break;
      
      const wordCandidates = shuffledWords.filter(word => word.length <= remainingSpace);
      if (wordCandidates.length === 0) break;
      
      // Prüfe, ob diese Positionen mit horizontalen Wörtern oder Separatoren kollidieren
      const validCandidates = wordCandidates.filter(word => {
        for (let i = 0; i < word.length; i++) {
          // Wenn die Zelle bereits belegt ist...
          if (r + i < rows) {
            // Prüfe, ob es sich um einen Separator handelt
            if (separatorCells[r + i][c]) {
              return false;
            }
            
            // Prüfe, ob bereits ein Buchstabe vorhanden ist
            if (gridArray[r + i][c] !== '#' && gridArray[r + i][c] !== word[i]) {
              return false;
            }
          }
        }
        return true;
      });
      
      if (validCandidates.length === 0) {
        // Keine passenden Wörter mehr - gehe zur nächsten Position
        r++;
        continue;
      }
      
      // Wähle ein zufälliges Wort aus den validieren Kandidaten
      const wordIndex = Math.floor(Math.random() * validCandidates.length);
      const word = validCandidates[wordIndex];
      
      // Entferne das Wort aus der Liste
      const originalIndex = shuffledWords.indexOf(word);
      if (originalIndex !== -1) {
        shuffledWords.splice(originalIndex, 1);
      }
      
      // Füge das Wort ins Raster ein
      for (let i = 0; i < word.length; i++) {
        gridArray[r + i][c] = word[i];
      }
      
      // Markiere die Zelle nach dem Wort als Separator, falls nicht am Rand
      if (r + word.length < rows) {
        separatorCells[r + word.length][c] = true;
      }
      
      // Springe zur nächsten Position (nach dem Wort + 1 Zelle als Trenner)
      r += word.length + 1;
    }
  }
  
  // Konvertiere das 2D-Array zurück zu Strings
  return gridArray.map(row => row.join(''));
}

/**
 * Erstellt ein zufälliges Mapping von Buchstaben zu Zahlen
 */
function createLetterToNumberMapping(grid: string[]): Record<string, number> {
  // Sammle alle einzigartigen Buchstaben im Raster
  const uniqueLetters = new Set<string>();
  for (const row of grid) {
    for (const char of row) {
      if (char !== '#') {
        uniqueLetters.add(char);
      }
    }
  }
  
  // Erstelle ein Array mit den Buchstaben und mische es
  const letters = Array.from(uniqueLetters);
  const shuffledLetters = [...letters].sort(() => Math.random() - 0.5);
  
  // Weise jedem Buchstaben eine Zahl zu
  const mapping: Record<string, number> = {};
  shuffledLetters.forEach((letter, index) => {
    mapping[letter] = index + 1; // Zahlen beginnen bei 1
  });
  
  return mapping;
}

/**
 * Erstellt ein Zahlenraster basierend auf dem Buchstabenraster und dem Mapping
 */
function createNumberGrid(grid: string[], letterMapping: Record<string, number>): string[] {
  const numberGrid: string[] = [];
  
  // Erstelle die erste Zeile mit '+' und '-'
  const headerRow = '+' + '-'.repeat(grid[0].length * 2 - 1) + '+';
  numberGrid.push(headerRow);
  
  for (const row of grid) {
    let numberRow = '|';
    for (const char of row) {
      if (char === '#') {
        numberRow += ' ';
      } else {
        const number = letterMapping[char];
        numberRow += number;
      }
      numberRow += '|';
    }
    numberGrid.push(numberRow);
    numberGrid.push(headerRow);
  }
  
  return numberGrid;
}

/**
 * Erstellt ein HTML-Dokument mit dem Rätsel und der Lösung
 */
function createHTML(
  grid: string[],
  letterMapping: Record<string, number>,
  numberGrid: string[]
): string {
  const puzzleTable = createHTMLTable(numberGrid, false);
  const solutionTable = createHTMLTable(grid, true);
  
  // Mapping als HTML formatieren
  let mappingHTML = '<div class="letter-mapping">';
  const sortedMapping = Object.entries(letterMapping)
    .sort((a, b) => a[1] - b[1])
    .map(([letter, number]) => `${number} = ${letter}`);
  
  for (const entry of sortedMapping) {
    mappingHTML += `<div>${entry}</div>`;
  }
  mappingHTML += '</div>';
  
  // HTML-Dokument erstellen
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Zahlenkreuzworträtsel</title>
  <style>
    body {
      font-family: Arial, sans-serif;
      max-width: 800px;
      margin: 0 auto;
      padding: 20px;
    }
    h1, h2 {
      text-align: center;
    }
    .puzzle-container, .solution-container {
      margin-bottom: 40px;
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
      font-size: 16px;
    }
    table.crossword td.blocked {
      background-color: black;
    }
    .letter-mapping {
      margin-top: 20px;
      columns: 3;
    }
  </style>
</head>
<body>
  <h1>Zahlenkreuzworträtsel</h1>
  
  <div class="puzzle-container">
    <h2>Rätsel</h2>
    ${puzzleTable}
    ${mappingHTML}
  </div>
  
  <div class="solution-container">
    <h2>Lösung</h2>
    ${solutionTable}
  </div>
</body>
</html>`;
}

/**
 * Erstellt ein HTML-Fragment nur für das Rätsel
 */
function createPuzzleOnlyHTML(
  numberGrid: string[],
  letterMapping: Record<string, number>
): string {
  const puzzleTable = createHTMLTable(numberGrid, false);
  
  // Mapping als HTML formatieren
  let mappingHTML = '<div class="letter-mapping">';
  const sortedMapping = Object.entries(letterMapping)
    .sort((a, b) => a[1] - b[1])
    .map(([letter, number]) => `${number} = ?`);
  
  for (const entry of sortedMapping) {
    mappingHTML += `<div>${entry}</div>`;
  }
  mappingHTML += '</div>';
  
  return puzzleTable + mappingHTML;
}

/**
 * Erstellt ein HTML-Fragment nur für die Lösung
 */
function createSolutionOnlyHTML(
  grid: string[],
  letterMapping: Record<string, number>,
  numberGrid: string[]
): string {
  const solutionTable = createHTMLTable(grid, true);
  
  // Mapping als HTML formatieren
  let mappingHTML = '<div class="letter-mapping">';
  const sortedMapping = Object.entries(letterMapping)
    .sort((a, b) => a[1] - b[1])
    .map(([letter, number]) => `${number} = ${letter}`);
  
  for (const entry of sortedMapping) {
    mappingHTML += `<div>${entry}</div>`;
  }
  mappingHTML += '</div>';
  
  return solutionTable + mappingHTML;
}

/**
 * Hilfsfunktion zum Erstellen einer HTML-Tabelle aus einem Grid
 */
function createHTMLTable(grid: string[], isSolution: boolean): string {
  let table = '<table class="crossword">';
  
  // Bei Zahlenraster müssen wir die speziellen Formatierungszeilen überspringen
  if (!isSolution && grid[0].startsWith('+')) {
    const processedGrid = [];
    
    for (let i = 1; i < grid.length; i += 2) {
      const row = grid[i];
      // Entferne die '|' am Anfang und Ende und teile den Rest in Zellen auf
      const cells = row.substring(1, row.length - 1).split('|');
      processedGrid.push(cells);
    }
    
    for (const row of processedGrid) {
      table += '<tr>';
      for (const cell of row) {
        if (cell.trim() === '') {
          table += '<td class="blocked"></td>';
        } else {
          table += `<td>${cell}</td>`;
        }
      }
      table += '</tr>';
    }
  } else {
    // Normales Buchstabenraster
    for (const row of grid) {
      table += '<tr>';
      for (const cell of row) {
        if (cell === '#') {
          table += '<td class="blocked"></td>';
        } else {
          table += `<td>${cell}</td>`;
        }
      }
      table += '</tr>';
    }
  }
  
  table += '</table>';
  return table;
} 