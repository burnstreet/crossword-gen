/**
 * Erstellt ein HTML-Dokument mit dem Rätsel und der Lösung
 */
export function createHTML(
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
export function createPuzzleOnlyHTML(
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
export function createSolutionOnlyHTML(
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