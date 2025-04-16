/**
 * Utility-Funktionen zum Validieren von Kreuzworträtseln
 */

/**
 * Ergebnis der Rätselvalidierung
 */
export interface ValidationResult {
  /** Ist das Rätsel gültig? */
  isValid: boolean;
  
  /** Liste der gefundenen Fehler */
  errors: {
    type: 'missing_space' | 'isolated_word' | 'other';
    message: string;
    position?: { row: number; col: number };
  }[];
}

/**
 * Validiert ein Kreuzworträtsel auf Richtigkeit
 * @param grid Das zu überprüfende Raster (Buchstaben)
 * @returns Validierungsergebnis
 */
export function validateCrosswordGrid(grid: string[]): ValidationResult {
  if (!grid || grid.length === 0) {
    return {
      isValid: false,
      errors: [{ type: 'other', message: 'Leeres Raster übergeben' }]
    };
  }

  // Konvertiere String-Array zu 2D-Array für einfachere Verarbeitung
  const rows = grid.length;
  const cols = grid[0].length;
  const gridArray = grid.map(row => row.split(''));
  
  const errors: Array<{
    type: 'missing_space' | 'isolated_word' | 'other';
    message: string;
    position?: { row: number; col: number };
  }> = [
    ...validateSpacesBetweenWords(gridArray, rows, cols),
    ...validateConnectivity(gridArray, rows, cols)
  ];

  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Validiert, dass alle Wörter in horizontaler und vertikaler Richtung durch Leerzeichen getrennt sind
 */
function validateSpacesBetweenWords(gridArray: string[][], rows: number, cols: number): Array<{
  type: 'missing_space' | 'isolated_word' | 'other';
  message: string;
  position?: { row: number; col: number };
}> {
  const errors: Array<{
    type: 'missing_space' | 'isolated_word' | 'other';
    message: string;
    position?: { row: number; col: number };
  }> = [];

  // Prüfe auf fehlende Leerzeichen zwischen horizontalen Wörtern
  for (let r = 0; r < rows; r++) {
    let inWord = false;
    let wordStart = -1;
    
    for (let c = 0; c < cols; c++) {
      const cell = gridArray[r][c];
      
      if (cell !== '#') {
        // Wir haben einen Buchstaben gefunden
        if (!inWord) {
          // Beginn eines neuen Wortes
          inWord = true;
          wordStart = c;
        }
      } else {
        // Wir haben ein Leerzeichen gefunden
        if (inWord) {
          // Ende eines Wortes
          inWord = false;
          const wordLength = c - wordStart;
          
          // Wir prüfen, ob das nächste Zeichen auch ein Buchstabe ist (kein Leerzeichen dazwischen)
          if (c + 1 < cols && gridArray[r][c + 1] !== '#') {
            errors.push({
              type: 'missing_space',
              message: `Fehlender Zwischenraum zwischen horizontalen Wörtern in Zeile ${r + 1} bei Spalte ${c + 1}`,
              position: { row: r, col: c }
            });
          }
        }
      }
    }
  }
  
  // Prüfe auf fehlende Leerzeichen zwischen vertikalen Wörtern
  for (let c = 0; c < cols; c++) {
    let inWord = false;
    let wordStart = -1;
    
    for (let r = 0; r < rows; r++) {
      const cell = gridArray[r][c];
      
      if (cell !== '#') {
        // Wir haben einen Buchstaben gefunden
        if (!inWord) {
          // Beginn eines neuen Wortes
          inWord = true;
          wordStart = r;
        }
      } else {
        // Wir haben ein Leerzeichen gefunden
        if (inWord) {
          // Ende eines Wortes
          inWord = false;
          const wordLength = r - wordStart;
          
          // Wir prüfen, ob das nächste Zeichen auch ein Buchstabe ist (kein Leerzeichen dazwischen)
          if (r + 1 < rows && gridArray[r + 1][c] !== '#') {
            errors.push({
              type: 'missing_space',
              message: `Fehlender Zwischenraum zwischen vertikalen Wörtern in Spalte ${c + 1} bei Zeile ${r + 1}`,
              position: { row: r, col: c }
            });
          }
        }
      }
    }
  }
  
  return errors;
}

/**
 * Validiert, dass alle Wörter im Raster miteinander verbunden sind (keine isolierten Wörter)
 */
function validateConnectivity(gridArray: string[][], rows: number, cols: number): Array<{
  type: 'missing_space' | 'isolated_word' | 'other';
  message: string;
  position?: { row: number; col: number };
}> {
  const errors: Array<{
    type: 'missing_space' | 'isolated_word' | 'other';
    message: string;
    position?: { row: number; col: number };
  }> = [];
  
  // Identifiziere zuerst alle Wörter im Raster
  const words: Array<{
    direction: 'horizontal' | 'vertical';
    startRow: number;
    startCol: number;
    length: number;
    connected?: boolean;
  }> = [];
  
  // Finde horizontale Wörter
  for (let r = 0; r < rows; r++) {
    let wordStart = -1;
    
    for (let c = 0; c < cols; c++) {
      if (gridArray[r][c] !== '#') {
        if (wordStart === -1) {
          wordStart = c;
        }
      } else if (wordStart !== -1) {
        const length = c - wordStart;
        if (length > 1) { // Nur Wörter mit mindestens 2 Buchstaben betrachten
          words.push({
            direction: 'horizontal',
            startRow: r,
            startCol: wordStart,
            length
          });
        }
        wordStart = -1;
      }
    }
    
    // Wort am Ende der Zeile
    if (wordStart !== -1) {
      const length = cols - wordStart;
      if (length > 1) {
        words.push({
          direction: 'horizontal',
          startRow: r,
          startCol: wordStart,
          length
        });
      }
    }
  }
  
  // Finde vertikale Wörter
  for (let c = 0; c < cols; c++) {
    let wordStart = -1;
    
    for (let r = 0; r < rows; r++) {
      if (gridArray[r][c] !== '#') {
        if (wordStart === -1) {
          wordStart = r;
        }
      } else if (wordStart !== -1) {
        const length = r - wordStart;
        if (length > 1) {
          words.push({
            direction: 'vertical',
            startRow: wordStart,
            startCol: c,
            length
          });
        }
        wordStart = -1;
      }
    }
    
    // Wort am Ende der Spalte
    if (wordStart !== -1) {
      const length = rows - wordStart;
      if (length > 1) {
        words.push({
          direction: 'vertical',
          startRow: wordStart,
          startCol: c,
          length
        });
      }
    }
  }
  
  // Überprüfe Konnektivität zwischen Wörtern
  if (words.length === 0) {
    return [{ type: 'other' as const, message: 'Keine Wörter im Raster gefunden' }];
  }
  
  // Markiere das erste Wort als verbunden
  words[0].connected = true;
  
  // Finde alle verbundenen Wörter durch rekursives Traversieren
  let newConnectionFound = true;
  while (newConnectionFound) {
    newConnectionFound = false;
    
    for (let i = 0; i < words.length; i++) {
      const word1 = words[i];
      if (!word1.connected) continue;
      
      for (let j = 0; j < words.length; j++) {
        const word2 = words[j];
        if (word2.connected) continue;
        
        if (wordsIntersect(word1, word2)) {
          word2.connected = true;
          newConnectionFound = true;
        }
      }
    }
  }
  
  // Finde unverbundene Wörter
  const unconnectedWords = words.filter(w => !w.connected);
  
  if (unconnectedWords.length > 0) {
    for (const word of unconnectedWords) {
      errors.push({
        type: 'isolated_word',
        message: `Isoliertes Wort gefunden: ${word.direction === 'horizontal' ? 'Horizontal' : 'Vertikal'} bei Position (${word.startRow + 1}, ${word.startCol + 1}) mit Länge ${word.length}`,
        position: { row: word.startRow, col: word.startCol }
      });
    }
  }
  
  return errors;
}

/**
 * Überprüft, ob zwei Wörter sich überschneiden
 */
function wordsIntersect(
  word1: { startRow: number; startCol: number; length: number; direction: 'horizontal' | 'vertical' },
  word2: { startRow: number; startCol: number; length: number; direction: 'horizontal' | 'vertical' }
): boolean {
  // Gleichgerichtete Wörter überschneiden sich nicht
  if (word1.direction === word2.direction) return false;
  
  // Bestimme das horizontale und vertikale Wort
  const horizontal = word1.direction === 'horizontal' ? word1 : word2;
  const vertical = word1.direction === 'vertical' ? word1 : word2;
  
  // Prüfe, ob das vertikale Wort innerhalb der horizontalen Spanne liegt
  const verticalColInHorizontalRange = 
    vertical.startCol >= horizontal.startCol && 
    vertical.startCol < horizontal.startCol + horizontal.length;
  
  // Prüfe, ob das horizontale Wort innerhalb der vertikalen Spanne liegt
  const horizontalRowInVerticalRange = 
    horizontal.startRow >= vertical.startRow && 
    horizontal.startRow < vertical.startRow + vertical.length;
  
  // Die Wörter überschneiden sich, wenn beide Bedingungen erfüllt sind
  return verticalColInHorizontalRange && horizontalRowInVerticalRange;
} 