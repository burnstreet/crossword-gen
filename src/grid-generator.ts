/**
 * Erstellt ein leeres Kreuzworträtselraster
 */
export function createEmptyGrid(rows: number, columns: number): string[] {
  return Array(rows).fill('').map(() => Array(columns).fill('#').join(''));
}

/**
 * Füllt das Raster mit Wörtern aus der Wortliste
 */
export function fillGridWithWords(grid: string[], wordlist: string[]): string[] {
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