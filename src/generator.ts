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
  
  // Lösungsraster als 2D-Array
  const gridArray = newGrid.map(row => row.split(''));
  
  // Markiere alle Zellen als Platzhalter ('#')
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < columns; c++) {
      gridArray[r][c] = '#';
    }
  }
  
  // Sortiere Wörter nach Länge und möglichen Kreuzungen
  const sortedWords = [...wordlist].sort((a, b) => {
    // Längere Wörter zuerst
    if (b.length !== a.length) {
      return b.length - a.length;
    }
    // Wörter mit mehr möglichen Kreuzungen zuerst
    const aCrossings = countPossibleCrossings(a, wordlist);
    const bCrossings = countPossibleCrossings(b, wordlist);
    return bCrossings - aCrossings;
  });
  
  // Fortschrittsanzeige
  let placedWords = 0;
  const totalWords = sortedWords.length;
  let currentWordIndex = 0;
  const usedWords = new Set<string>();
  
  // Versuche das Raster zu füllen
  if (!backtrack(gridArray, sortedWords, 0, rows, columns, (success, wordIndex) => {
    if (wordIndex !== currentWordIndex) {
      currentWordIndex = wordIndex;
      process.stdout.write(`\rTeste Wort: "${sortedWords[wordIndex]}" - `);
    }
    if (success) {
      placedWords++;
      process.stdout.write(`\rWort "${sortedWords[wordIndex]}" platziert - Fortschritt: ${Math.round((placedWords / totalWords) * 100)}% (${placedWords}/${totalWords} Wörter platziert)`);
    }
  }, usedWords)) {
    console.warn('\nKonnte kein gültiges Kreuzworträtsel generieren');
  } else {
    process.stdout.write('\n');
  }
  
  return gridArray.map(row => row.join(''));
}

/**
 * Zählt die möglichen Kreuzungen für ein Wort
 */
function countPossibleCrossings(word: string, wordlist: string[]): number {
  let crossings = 0;
  for (const otherWord of wordlist) {
    for (let i = 0; i < word.length; i++) {
      for (let j = 0; j < otherWord.length; j++) {
        if (word[i] === otherWord[j]) {
          crossings++;
        }
      }
    }
  }
  return crossings;
}

/**
 * Findet mögliche Kreuzungspunkte für ein Wort
 */
function findCrossingPoints(
  grid: string[][],
  word: string,
  rows: number,
  columns: number
): Array<{row: number, col: number, direction: 'horizontal' | 'vertical', priority: number}> {
  const points: Array<{row: number, col: number, direction: 'horizontal' | 'vertical', priority: number}> = [];
  
  // Suche nach horizontalen Positionen
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c <= columns - word.length; c++) {
      let crossings = 0;
      let blocked = false;
      
      for (let i = 0; i < word.length; i++) {
        if (grid[r][c + i] !== '#') {
          if (grid[r][c + i] === word[i]) {
            crossings++;
          } else {
            blocked = true;
            break;
          }
        }
      }
      
      if (!blocked) {
        points.push({
          row: r,
          col: c,
          direction: 'horizontal',
          priority: crossings
        });
      }
    }
  }
  
  // Suche nach vertikalen Positionen
  for (let r = 0; r <= rows - word.length; r++) {
    for (let c = 0; c < columns; c++) {
      let crossings = 0;
      let blocked = false;
      
      for (let i = 0; i < word.length; i++) {
        if (grid[r + i][c] !== '#') {
          if (grid[r + i][c] === word[i]) {
            crossings++;
          } else {
            blocked = true;
            break;
          }
        }
      }
      
      if (!blocked) {
        points.push({
          row: r,
          col: c,
          direction: 'vertical',
          priority: crossings
        });
      }
    }
  }
  
  // Sortiere nach Priorität (Anzahl der Kreuzungen)
  return points.sort((a, b) => b.priority - a.priority);
}

/**
 * Backtracking-Algorithmus zum Füllen des Rasters
 */
function backtrack(
  grid: string[][],
  words: string[],
  wordIndex: number,
  rows: number,
  columns: number,
  onProgress?: (success: boolean, wordIndex: number) => void,
  usedWords: Set<string> = new Set()
): boolean {
  // Wenn alle Wörter platziert wurden, sind wir fertig
  if (wordIndex >= words.length) {
    return true;
  }
  
  const word = words[wordIndex];
  
  // Überspringe bereits verwendete Wörter
  if (usedWords.has(word)) {
    return backtrack(grid, words, wordIndex + 1, rows, columns, onProgress, usedWords);
  }
  
  if (onProgress) {
    onProgress(false, wordIndex);
  }
  
  // Finde mögliche Platzierungspunkte
  const points = findCrossingPoints(grid, word, rows, columns);
  
  // Versuche das Wort an den gefundenen Punkten zu platzieren
  for (const {row, col, direction} of points) {
    if (canPlaceWord(grid, word, row, col, direction, rows, columns)) {
      // Platziere das Wort
      placeWord(grid, word, row, col, direction);
      usedWords.add(word);
      
      // Rekursiver Aufruf für das nächste Wort
      if (backtrack(grid, words, wordIndex + 1, rows, columns, onProgress, usedWords)) {
        if (onProgress) {
          onProgress(true, wordIndex);
        }
        return true;
      }
      
      // Backtrack: Entferne das Wort
      removeWord(grid, word, row, col, direction);
      usedWords.delete(word);
    }
  }
  
  return false;
}

/**
 * Prüft, ob ein Wort an einer bestimmten Position platziert werden kann
 */
function canPlaceWord(
  grid: string[][],
  word: string,
  row: number,
  col: number,
  direction: 'horizontal' | 'vertical',
  rows: number,
  columns: number
): boolean {
  // Prüfe, ob das Wort ins Raster passt
  if (direction === 'horizontal' && col + word.length > columns) return false;
  if (direction === 'vertical' && row + word.length > rows) return false;
  
  // Prüfe jede Position des Wortes
  for (let i = 0; i < word.length; i++) {
    const r = direction === 'horizontal' ? row : row + i;
    const c = direction === 'horizontal' ? col + i : col;
    
    // Prüfe, ob die Zelle leer oder mit dem passenden Buchstaben gefüllt ist
    if (grid[r][c] !== '#' && grid[r][c] !== word[i]) {
      return false;
    }
    
    // Prüfe benachbarte Zellen
    if (direction === 'horizontal') {
      // Prüfe Zellen oben und unten
      if (r > 0 && grid[r-1][c] !== '#' && !isIntersection(grid, r-1, c)) return false;
      if (r < rows-1 && grid[r+1][c] !== '#' && !isIntersection(grid, r+1, c)) return false;
    } else {
      // Prüfe Zellen links und rechts
      if (c > 0 && grid[r][c-1] !== '#' && !isIntersection(grid, r, c-1)) return false;
      if (c < columns-1 && grid[r][c+1] !== '#' && !isIntersection(grid, r, c+1)) return false;
    }
  }
  
  // Prüfe Platz vor dem Wort
  if (direction === 'horizontal' && col > 0) {
    if (grid[row][col-1] !== '#') return false;
  }
  if (direction === 'vertical' && row > 0) {
    if (grid[row-1][col] !== '#') return false;
  }
  
  // Prüfe Platz nach dem Wort
  if (direction === 'horizontal' && col + word.length < columns) {
    if (grid[row][col + word.length] !== '#') return false;
  }
  if (direction === 'vertical' && row + word.length < rows) {
    if (grid[row + word.length][col] !== '#') return false;
  }
  
  return true;
}

/**
 * Platziert ein Wort an der angegebenen Position
 */
function placeWord(
  grid: string[][],
  word: string,
  row: number,
  col: number,
  direction: 'horizontal' | 'vertical'
): void {
  for (let i = 0; i < word.length; i++) {
    const r = direction === 'horizontal' ? row : row + i;
    const c = direction === 'horizontal' ? col + i : col;
    grid[r][c] = word[i];
  }
}

/**
 * Entfernt ein Wort von der angegebenen Position
 */
function removeWord(
  grid: string[][],
  word: string,
  row: number,
  col: number,
  direction: 'horizontal' | 'vertical'
): void {
  for (let i = 0; i < word.length; i++) {
    const r = direction === 'horizontal' ? row : row + i;
    const c = direction === 'horizontal' ? col + i : col;
    grid[r][c] = '#';
  }
}

/**
 * Prüft, ob eine Position eine Kreuzung ist
 */
function isIntersection(grid: string[][], row: number, col: number): boolean {
  const rows = grid.length;
  const columns = grid[0].length;
  
  // Prüfe, ob es sich um eine Kreuzung handelt
  const hasHorizontalNeighbor = (col > 0 && grid[row][col-1] !== '#') || 
                               (col < columns-1 && grid[row][col+1] !== '#');
  const hasVerticalNeighbor = (row > 0 && grid[row-1][col] !== '#') || 
                             (row < rows-1 && grid[row+1][col] !== '#');
  
  return hasHorizontalNeighbor && hasVerticalNeighbor;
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