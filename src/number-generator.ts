/**
 * Erstellt ein zufälliges Mapping von Buchstaben zu Zahlen
 */
export function createLetterToNumberMapping(grid: string[]): Record<string, number> {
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
export function createNumberGrid(grid: string[], letterMapping: Record<string, number>): string[] {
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