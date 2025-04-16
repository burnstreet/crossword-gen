/**
 * Repräsentiert ein generiertes Kreuzworträtsel
 */
export interface CrosswordPuzzle {
  /** Das ursprüngliche Buchstabenraster */
  grid: string[];
  
  /** Mapping von Buchstaben zu Zahlen */
  letterMapping: Record<string, number>;
  
  /** Das Zahlenraster mit Trennlinien */
  numberGrid: string[];
  
  /** HTML für das gesamte Rätsel (Rätsel + Lösung) */
  html: string;
  
  /** HTML nur für das Rätsel */
  htmlPuzzleOnly: string;
  
  /** HTML nur für die Lösung */
  htmlSolutionOnly: string;
}

/**
 * Konfigurationsoptionen für den Generator
 */
export interface GeneratorOptions {
  /** Pfad zur Wortliste */
  wordlist: string;
  
  /** Anzahl der Zeilen im Rätsel */
  rows: number;
  
  /** Anzahl der Spalten im Rätsel */
  columns: number;
  
  /** Anzahl der zu generierenden Rätsel */
  numberOfPuzzles: number;
  
  /** Ausgabeverzeichnis */
  output: string;
} 