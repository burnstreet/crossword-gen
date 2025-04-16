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
  
  // Tracking für platzierte Wörter und ihre Verbindungen
  const placedWords: {
    word: string;
    direction: 'horizontal' | 'vertical';
    startRow: number;
    startCol: number;
    length: number;
    connected: boolean;
  }[] = [];
  
  // Versucht, ein Wort an eine bestimmte Position zu setzen
  function tryPlaceWordAt(
    word: string, 
    startRow: number, 
    startCol: number, 
    direction: 'horizontal' | 'vertical',
    checkOnly: boolean = false
  ): boolean {
    let canPlace = true;
    let willConnect = false;
    
    // Prüfe, ob das Wort platziert werden kann
    for (let i = 0; i < word.length; i++) {
      const r = direction === 'horizontal' ? startRow : startRow + i;
      const c = direction === 'horizontal' ? startCol + i : startCol;
      
      // Außerhalb des Rasters
      if (r >= rows || c >= columns) {
        canPlace = false;
        break;
      }
      
      // Zelle ist bereits als Separator markiert
      if (separatorCells[r][c]) {
        canPlace = false;
        break;
      }
      
      // Zelle ist bereits mit einem anderen Buchstaben belegt
      if (gridArray[r][c] !== '#' && gridArray[r][c] !== word[i]) {
        canPlace = false;
        break;
      }
      
      // Prüfe, ob dieses Wort mit einem bestehenden verbunden sein wird
      if (gridArray[r][c] === word[i]) {
        willConnect = true;
      }
    }
    
    // Prüfe auch auf zusätzliche Regeln für die Platzierung
    if (canPlace) {
      // Wenn das Wort horizontal platziert wird
      if (direction === 'horizontal') {
        // Prüfe ob es direkt vor oder nach dem Wort vertikale Wörter gibt
        // Vor dem Wort
        if (startCol > 0) {
          const colBefore = startCol - 1;
          // Prüfe, ob in der Spalte links vom Wortanfang ein vertikales Wort existiert
          let hasVerticalWordBefore = false;
          for (let r = 0; r < rows; r++) {
            if (r !== startRow && gridArray[r][colBefore] !== '#') {
              hasVerticalWordBefore = true;
              break;
            }
          }
          if (hasVerticalWordBefore && gridArray[startRow][colBefore] === '#') {
            canPlace = false;
          }
        }
        
        // Nach dem Wort
        const endCol = startCol + word.length - 1;
        if (endCol < columns - 1) {
          const colAfter = endCol + 1;
          // Prüfe, ob in der Spalte rechts vom Wortende ein vertikales Wort existiert
          let hasVerticalWordAfter = false;
          for (let r = 0; r < rows; r++) {
            if (r !== startRow && gridArray[r][colAfter] !== '#') {
              hasVerticalWordAfter = true;
              break;
            }
          }
          if (hasVerticalWordAfter && gridArray[startRow][colAfter] === '#') {
            canPlace = false;
          }
        }
      }
      // Wenn das Wort vertikal platziert wird
      else {
        // Prüfe ob es direkt über oder unter dem Wort horizontale Wörter gibt
        // Über dem Wort
        if (startRow > 0) {
          const rowBefore = startRow - 1;
          // Prüfe, ob in der Zeile über dem Wortanfang ein horizontales Wort existiert
          let hasHorizontalWordBefore = false;
          for (let c = 0; c < columns; c++) {
            if (c !== startCol && gridArray[rowBefore][c] !== '#') {
              hasHorizontalWordBefore = true;
              break;
            }
          }
          if (hasHorizontalWordBefore && gridArray[rowBefore][startCol] === '#') {
            canPlace = false;
          }
        }
        
        // Unter dem Wort
        const endRow = startRow + word.length - 1;
        if (endRow < rows - 1) {
          const rowAfter = endRow + 1;
          // Prüfe, ob in der Zeile unter dem Wortende ein horizontales Wort existiert
          let hasHorizontalWordAfter = false;
          for (let c = 0; c < columns; c++) {
            if (c !== startCol && gridArray[rowAfter][c] !== '#') {
              hasHorizontalWordAfter = true;
              break;
            }
          }
          if (hasHorizontalWordAfter && gridArray[rowAfter][startCol] === '#') {
            canPlace = false;
          }
        }
      }
    }
    
    // Wenn das Wort platziert werden kann und wir nicht nur prüfen
    if (canPlace && !checkOnly) {
      // Füge das Wort ins Raster ein
      for (let i = 0; i < word.length; i++) {
        const r = direction === 'horizontal' ? startRow : startRow + i;
        const c = direction === 'horizontal' ? startCol + i : startCol;
        gridArray[r][c] = word[i];
      }
      
      // Markiere Trennzellen nach dem Wort, falls nicht am Rand
      if (direction === 'horizontal' && startCol + word.length < columns) {
        separatorCells[startRow][startCol + word.length] = true;
      } else if (direction === 'vertical' && startRow + word.length < rows) {
        separatorCells[startRow + word.length][startCol] = true;
      }
      
      // Füge das Wort zur Liste der platzierten Wörter hinzu
      placedWords.push({
        word,
        direction,
        startRow,
        startCol,
        length: word.length,
        connected: willConnect || placedWords.length === 0 // Das erste Wort gilt als verbunden
      });
      
      // Wenn dieses Wort mit einem existierenden verbunden ist, markiere alle
      // bisher platzierten unverbundenen Wörter, die sich mit diesem Wort überschneiden, als verbunden
      if (willConnect) {
        for (const placedWord of placedWords) {
          if (!placedWord.connected) {
            // Prüfe, ob das neu platzierte Wort dieses unverbundene Wort schneidet
            if (wordsIntersect(
              { startRow, startCol, length: word.length, direction },
              { startRow: placedWord.startRow, startCol: placedWord.startCol, length: placedWord.length, direction: placedWord.direction }
            )) {
              placedWord.connected = true;
            }
          }
        }
      }
    }
    
    return canPlace;
  }
  
  // Prüft, ob zwei Wörter sich überschneiden
  function wordsIntersect(
    word1: { startRow: number; startCol: number; length: number; direction: 'horizontal' | 'vertical' },
    word2: { startRow: number; startCol: number; length: number; direction: 'horizontal' | 'vertical' }
  ): boolean {
    // Zwei Wörter in gleicher Richtung überschneiden sich nicht
    if (word1.direction === word2.direction) {
      return false;
    }
    
    // Bestimme das horizontale und vertikale Wort
    const horizontal = word1.direction === 'horizontal' ? word1 : word2;
    const vertical = word1.direction === 'vertical' ? word1 : word2;
    
    // Prüfe, ob das vertikale Wort innerhalb des horizontalen Bereichs liegt
    const isVerticalInHorizontalRange = 
      vertical.startCol >= horizontal.startCol && 
      vertical.startCol < horizontal.startCol + horizontal.length;
    
    // Prüfe, ob das horizontale Wort innerhalb des vertikalen Bereichs liegt
    const isHorizontalInVerticalRange = 
      horizontal.startRow >= vertical.startRow && 
      horizontal.startRow < vertical.startRow + vertical.length;
    
    // Wenn beide Bedingungen erfüllt sind, überschneiden sich die Wörter
    return isVerticalInHorizontalRange && isHorizontalInVerticalRange;
  }
  
  // Erste Phase: Platziere das erste Wort in der Mitte des Rasters
  if (shuffledWords.length > 0) {
    // Finde ein geeignetes Wort für die Mitte (nicht zu lang, nicht zu kurz)
    const idealLength = Math.min(Math.floor(columns * 0.7), 8); // 70% der Spaltenbreite, maximal 8
    let firstWordIndex = 0;
    let closestLengthDiff = Number.MAX_SAFE_INTEGER;
    
    for (let i = 0; i < Math.min(shuffledWords.length, 20); i++) {
      const lengthDiff = Math.abs(shuffledWords[i].length - idealLength);
      if (lengthDiff < closestLengthDiff) {
        closestLengthDiff = lengthDiff;
        firstWordIndex = i;
      }
    }
    
    const firstWord = shuffledWords[firstWordIndex];
    shuffledWords.splice(firstWordIndex, 1);
    
    // Platziere das erste Wort horizontal in der Mitte
    const middleRow = Math.floor(rows / 2);
    const startCol = Math.max(0, Math.floor((columns - firstWord.length) / 2));
    tryPlaceWordAt(firstWord, middleRow, startCol, 'horizontal');
  }
  
  // Zweite Phase: Platziere vertikale Wörter, die das erste Wort kreuzen
  const verticalCandidates = [...shuffledWords];
  for (let c = 0; c < columns; c++) {
    if (gridArray[Math.floor(rows / 2)][c] !== '#') {
      const letter = gridArray[Math.floor(rows / 2)][c];
      
      // Finde Wörter, die diesen Buchstaben enthalten
      for (let wordIndex = 0; wordIndex < verticalCandidates.length; wordIndex++) {
        const word = verticalCandidates[wordIndex];
        
        // Position des Buchstabens im Wort finden
        const letterPos = word.indexOf(letter);
        if (letterPos !== -1) {
          // Versuche, das Wort vertikal zu platzieren
          const startRow = Math.floor(rows / 2) - letterPos;
          if (startRow >= 0 && startRow + word.length <= rows) {
            if (tryPlaceWordAt(word, startRow, c, 'vertical')) {
              // Wort wurde platziert
              verticalCandidates.splice(wordIndex, 1);
              // Entferne es auch aus der Hauptliste
              const originalIndex = shuffledWords.indexOf(word);
              if (originalIndex !== -1) {
                shuffledWords.splice(originalIndex, 1);
              }
              break;
            }
          }
        }
      }
    }
  }
  
  // Dritte Phase: Fülle das Raster mit horizontalen und vertikalen Wörtern
  // Wechsle zwischen horizontalen und vertikalen Wörtern
  let direction: 'horizontal' | 'vertical' = 'horizontal';
  let noMoreFits = false;
  let attemptsWithoutSuccess = 0;
  const MAX_ATTEMPTS_WITHOUT_SUCCESS = 100;
  
  while (shuffledWords.length > 0 && !noMoreFits && attemptsWithoutSuccess < MAX_ATTEMPTS_WITHOUT_SUCCESS) {
    let placedWordInThisIteration = false;
    
    // Wenn horizontal...
    if (direction === 'horizontal') {
      // Durchlaufe jede zweite Zeile
      for (let r = 0; r < rows; r += 2) {
        let c = 0;
        while (c < columns) {
          // Überspringe bereits belegte Zellen
          while (c < columns && gridArray[r][c] !== '#') {
            c++;
          }
          
          if (c >= columns) break;
          
          // Berechne, wie viel Platz bis zum nächsten belegten Feld oder Rand ist
          let availableSpace = 0;
          let tempC = c;
          while (tempC < columns && gridArray[r][tempC] === '#' && !separatorCells[r][tempC]) {
            availableSpace++;
            tempC++;
          }
          
          if (availableSpace >= 2) {
            // Finde ein Wort, das in diesen Platz passt
            let bestWord = '';
            let bestWordIndex = -1;
            let bestWordScore = -1;
            
            // Prüfe, ob wir an angrenzende Wörter anschließen können
            let canConnectAbove = false;
            let canConnectBelow = false;
            for (let i = 0; i < availableSpace; i++) {
              if (r > 0 && gridArray[r-1][c+i] !== '#') {
                canConnectAbove = true;
              }
              if (r < rows-1 && gridArray[r+1][c+i] !== '#') {
                canConnectBelow = true;
              }
            }
            
            // Bewerte Wörter nach Länge und Verbindungsmöglichkeiten
            for (let i = 0; i < shuffledWords.length; i++) {
              const word = shuffledWords[i];
              if (word.length <= availableSpace) {
                // Basiswert ist die Wortlänge
                let score = word.length;
                
                // Bonus für Wörter, die den Platz besser ausfüllen
                score += (word.length / availableSpace) * 3;
                
                // Prüfe potenzielle Verbindungen zu vertikalen Wörtern
                if (canConnectAbove || canConnectBelow) {
                  for (let j = 0; j < word.length; j++) {
                    const letter = word[j];
                    // Prüfe, ob dieser Buchstabe zu einem potenziellen vertikalen Wort beitragen kann
                    if ((canConnectAbove && r > 0 && gridArray[r-1][c+j] !== '#') ||
                        (canConnectBelow && r < rows-1 && gridArray[r+1][c+j] !== '#')) {
                      score += 2;
                    }
                  }
                }
                
                // Bei gleicher Bewertung bevorzuge das längere Wort
                if (score > bestWordScore || (score === bestWordScore && word.length > bestWord.length)) {
                  // Prüfe, ob das Wort tatsächlich platziert werden kann
                  if (tryPlaceWordAt(word, r, c, 'horizontal', true)) {
                    bestWord = word;
                    bestWordIndex = i;
                    bestWordScore = score;
                  }
                }
              }
            }
            
            // Platziere das beste Wort, falls gefunden
            if (bestWordIndex !== -1) {
              const word = shuffledWords[bestWordIndex];
              if (tryPlaceWordAt(word, r, c, 'horizontal')) {
                shuffledWords.splice(bestWordIndex, 1);
                placedWordInThisIteration = true;
                attemptsWithoutSuccess = 0;
              }
            }
          }
          
          c++;
        }
      }
    } else { // Wenn vertikal...
      // Durchlaufe jede zweite Spalte
      for (let c = 0; c < columns; c += 2) {
        let r = 0;
        while (r < rows) {
          // Überspringe bereits belegte Zellen
          while (r < rows && gridArray[r][c] !== '#') {
            r++;
          }
          
          if (r >= rows) break;
          
          // Berechne, wie viel Platz bis zum nächsten belegten Feld oder Rand ist
          let availableSpace = 0;
          let tempR = r;
          while (tempR < rows && gridArray[tempR][c] === '#' && !separatorCells[tempR][c]) {
            availableSpace++;
            tempR++;
          }
          
          if (availableSpace >= 2) {
            // Finde ein Wort, das in diesen Platz passt
            let bestWord = '';
            let bestWordIndex = -1;
            let bestWordScore = -1;
            
            // Prüfe, ob wir an angrenzende Wörter anschließen können
            let canConnectLeft = false;
            let canConnectRight = false;
            for (let i = 0; i < availableSpace; i++) {
              if (c > 0 && gridArray[r+i][c-1] !== '#') {
                canConnectLeft = true;
              }
              if (c < columns-1 && gridArray[r+i][c+1] !== '#') {
                canConnectRight = true;
              }
            }
            
            // Bewerte Wörter nach Länge und Verbindungsmöglichkeiten
            for (let i = 0; i < shuffledWords.length; i++) {
              const word = shuffledWords[i];
              if (word.length <= availableSpace) {
                // Basiswert ist die Wortlänge
                let score = word.length;
                
                // Bonus für Wörter, die den Platz besser ausfüllen
                score += (word.length / availableSpace) * 3;
                
                // Prüfe potenzielle Verbindungen zu horizontalen Wörtern
                if (canConnectLeft || canConnectRight) {
                  for (let j = 0; j < word.length; j++) {
                    const letter = word[j];
                    // Prüfe, ob dieser Buchstabe zu einem potenziellen horizontalen Wort beitragen kann
                    if ((canConnectLeft && c > 0 && gridArray[r+j][c-1] !== '#') ||
                        (canConnectRight && c < columns-1 && gridArray[r+j][c+1] !== '#')) {
                      score += 2;
                    }
                  }
                }
                
                // Bei gleicher Bewertung bevorzuge das längere Wort
                if (score > bestWordScore || (score === bestWordScore && word.length > bestWord.length)) {
                  // Prüfe, ob das Wort tatsächlich platziert werden kann
                  if (tryPlaceWordAt(word, r, c, 'vertical', true)) {
                    bestWord = word;
                    bestWordIndex = i;
                    bestWordScore = score;
                  }
                }
              }
            }
            
            // Platziere das beste Wort, falls gefunden
            if (bestWordIndex !== -1) {
              const word = shuffledWords[bestWordIndex];
              if (tryPlaceWordAt(word, r, c, 'vertical')) {
                shuffledWords.splice(bestWordIndex, 1);
                placedWordInThisIteration = true;
                attemptsWithoutSuccess = 0;
              }
            }
          }
          
          r++;
        }
      }
    }
    
    // Wechsel die Richtung für die nächste Iteration
    direction = direction === 'horizontal' ? 'vertical' : 'horizontal';
    
    // Wenn in dieser Iteration kein Wort platziert wurde, erhöhe den Zähler
    if (!placedWordInThisIteration) {
      attemptsWithoutSuccess++;
    }
    
    // Wenn zu viele Versuche ohne Erfolg, beende die Schleife
    if (attemptsWithoutSuccess >= MAX_ATTEMPTS_WITHOUT_SUCCESS) {
      noMoreFits = true;
    }
  }
  
  // Prüfe, ob alle Wörter verbunden sind
  const allConnected = placedWords.every(word => word.connected);
  
  // Falls nicht alle verbunden sind, versuche sie zu verbinden
  if (!allConnected && placedWords.length > 1) {
    connectUnconnectedWords(gridArray, placedWords, separatorCells, rows, columns);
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

/**
 * Versucht, unverbundene Wörter zu verbinden
 */
function connectUnconnectedWords(
  gridArray: string[][],
  placedWords: Array<{
    word: string;
    direction: 'horizontal' | 'vertical';
    startRow: number;
    startCol: number;
    length: number;
    connected: boolean;
  }>,
  separatorCells: boolean[][],
  rows: number,
  columns: number
): void {
  // Finde alle unverbundenen Wörter
  const unconnectedWords = placedWords.filter(word => !word.connected);
  const connectedWords = placedWords.filter(word => word.connected);
  
  if (unconnectedWords.length === 0 || connectedWords.length === 0) {
    return;
  }
  
  // Versuche, jedes unverbundene Wort mit einem verbundenen zu verbinden
  for (const unconnected of unconnectedWords) {
    let connected = false;
    
    // Generiere mögliche Verbindungspunkte für dieses unverbundene Wort
    const possibleConnections = [];
    
    if (unconnected.direction === 'horizontal') {
      // Versuche, eine vertikale Verbindung zu erstellen
      for (let i = 0; i < unconnected.length; i++) {
        const col = unconnected.startCol + i;
        const letter = gridArray[unconnected.startRow][col];
        
        // Suche nach möglichen vertikalen Verbindungen nach oben
        for (let r = 0; r < unconnected.startRow; r++) {
          if (gridArray[r][col] === '#' && !separatorCells[r][col]) {
            possibleConnections.push({
              row: r,
              col,
              letter,
              unconnectedPoint: { row: unconnected.startRow, col },
              direction: 'vertical' as const
            });
          }
        }
        
        // Suche nach möglichen vertikalen Verbindungen nach unten
        for (let r = unconnected.startRow + 1; r < rows; r++) {
          if (gridArray[r][col] === '#' && !separatorCells[r][col]) {
            possibleConnections.push({
              row: r,
              col,
              letter,
              unconnectedPoint: { row: unconnected.startRow, col },
              direction: 'vertical' as const
            });
          }
        }
      }
    } else { // unconnected.direction === 'vertical'
      // Versuche, eine horizontale Verbindung zu erstellen
      for (let i = 0; i < unconnected.length; i++) {
        const row = unconnected.startRow + i;
        const letter = gridArray[row][unconnected.startCol];
        
        // Suche nach möglichen horizontalen Verbindungen nach links
        for (let c = 0; c < unconnected.startCol; c++) {
          if (gridArray[row][c] === '#' && !separatorCells[row][c]) {
            possibleConnections.push({
              row,
              col: c,
              letter,
              unconnectedPoint: { row, col: unconnected.startCol },
              direction: 'horizontal' as const
            });
          }
        }
        
        // Suche nach möglichen horizontalen Verbindungen nach rechts
        for (let c = unconnected.startCol + 1; c < columns; c++) {
          if (gridArray[row][c] === '#' && !separatorCells[row][c]) {
            possibleConnections.push({
              row,
              col: c,
              letter,
              unconnectedPoint: { row, col: unconnected.startCol },
              direction: 'horizontal' as const
            });
          }
        }
      }
    }
    
    // Sortiere die möglichen Verbindungen nach Abstand zu verbundenen Wörtern
    possibleConnections.sort((a, b) => {
      const aMinDist = getMinDistanceToWords(a, connectedWords);
      const bMinDist = getMinDistanceToWords(b, connectedWords);
      return aMinDist - bMinDist;
    });
    
    // Versuche, die beste Verbindung herzustellen
    for (const connection of possibleConnections) {
      // Versuche, eine Brücke zwischen dem unverbundenen Wort und einem verbundenen Wort zu bauen
      if (tryBuildBridge(
        gridArray,
        separatorCells,
        connection,
        connectedWords,
        rows,
        columns
      )) {
        // Bridge erfolgreich gebaut
        unconnected.connected = true;
        connected = true;
        break;
      }
    }
  }
}

/**
 * Berechnet den Mindestabstand eines Punktes zu allen verbundenen Wörtern
 */
function getMinDistanceToWords(
  point: { row: number; col: number },
  connectedWords: Array<{
    startRow: number;
    startCol: number;
    length: number;
    direction: 'horizontal' | 'vertical';
  }>
): number {
  let minDistance = Number.MAX_SAFE_INTEGER;
  
  for (const word of connectedWords) {
    let distance = Number.MAX_SAFE_INTEGER;
    
    if (word.direction === 'horizontal') {
      for (let i = 0; i < word.length; i++) {
        const d = Math.abs(point.row - word.startRow) + Math.abs(point.col - (word.startCol + i));
        distance = Math.min(distance, d);
      }
    } else { // word.direction === 'vertical'
      for (let i = 0; i < word.length; i++) {
        const d = Math.abs(point.row - (word.startRow + i)) + Math.abs(point.col - word.startCol);
        distance = Math.min(distance, d);
      }
    }
    
    minDistance = Math.min(minDistance, distance);
  }
  
  return minDistance;
}

/**
 * Versucht, eine Brücke zwischen einem unverbundenen Wort und verbundenen Wörtern zu bauen
 */
function tryBuildBridge(
  gridArray: string[][],
  separatorCells: boolean[][],
  connection: {
    row: number;
    col: number;
    letter: string;
    unconnectedPoint: { row: number; col: number };
    direction: 'horizontal' | 'vertical';
  },
  connectedWords: Array<{
    startRow: number;
    startCol: number;
    length: number;
    direction: 'horizontal' | 'vertical';
  }>,
  rows: number,
  columns: number
): boolean {
  // Berechne Start- und Endpunkte für die Brücke
  const start = { row: connection.unconnectedPoint.row, col: connection.unconnectedPoint.col };
  const end = { row: connection.row, col: connection.col };
  
  // Bestimme die Richtung der Brücke
  const isHorizontal = start.row === end.row;
  
  // Bestimme die Länge der Brücke
  const bridgeLength = isHorizontal
    ? Math.abs(end.col - start.col)
    : Math.abs(end.row - start.row);
  
  // Wenn die Brücke zu lang ist, abbrechen
  if (bridgeLength > 3) {
    return false;
  }
  
  // Prüfe, ob der Pfad frei ist
  let pathIsClear = true;
  
  if (isHorizontal) {
    // Horizontale Brücke
    const startCol = Math.min(start.col, end.col);
    const endCol = Math.max(start.col, end.col);
    
    for (let c = startCol + 1; c < endCol; c++) {
      if (gridArray[start.row][c] !== '#' || separatorCells[start.row][c]) {
        pathIsClear = false;
        break;
      }
    }
  } else {
    // Vertikale Brücke
    const startRow = Math.min(start.row, end.row);
    const endRow = Math.max(start.row, end.row);
    
    for (let r = startRow + 1; r < endRow; r++) {
      if (gridArray[r][start.col] !== '#' || separatorCells[r][start.col]) {
        pathIsClear = false;
        break;
      }
    }
  }
  
  // Wenn der Pfad frei ist, baue die Brücke
  if (pathIsClear) {
    // Finde das nächste verbundene Wort zu diesem Punkt
    let closestConnectedWord = connectedWords[0];
    let minDistance = getDistanceToWord(end, closestConnectedWord);
    
    for (let i = 1; i < connectedWords.length; i++) {
      const distance = getDistanceToWord(end, connectedWords[i]);
      if (distance < minDistance) {
        minDistance = distance;
        closestConnectedWord = connectedWords[i];
      }
    }
    
    // Baue die Brücke - fülle den Weg mit dem gleichen Buchstaben
    if (isHorizontal) {
      const startCol = Math.min(start.col, end.col) + 1;
      const endCol = Math.max(start.col, end.col);
      
      for (let c = startCol; c < endCol; c++) {
        gridArray[start.row][c] = connection.letter;
      }
    } else {
      const startRow = Math.min(start.row, end.row) + 1;
      const endRow = Math.max(start.row, end.row);
      
      for (let r = startRow; r < endRow; r++) {
        gridArray[r][start.col] = connection.letter;
      }
    }
    
    return true;
  }
  
  return false;
}

/**
 * Berechnet den Abstand eines Punktes zu einem Wort
 */
function getDistanceToWord(
  point: { row: number; col: number },
  word: {
    startRow: number;
    startCol: number;
    length: number;
    direction: 'horizontal' | 'vertical';
  }
): number {
  let minDistance = Number.MAX_SAFE_INTEGER;
  
  if (word.direction === 'horizontal') {
    for (let i = 0; i < word.length; i++) {
      const d = Math.abs(point.row - word.startRow) + Math.abs(point.col - (word.startCol + i));
      minDistance = Math.min(minDistance, d);
    }
  } else { // word.direction === 'vertical'
    for (let i = 0; i < word.length; i++) {
      const d = Math.abs(point.row - (word.startRow + i)) + Math.abs(point.col - word.startCol);
      minDistance = Math.min(minDistance, d);
    }
  }
  
  return minDistance;
} 