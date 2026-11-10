import { cellsOf, type Wortsuche } from "./wortsuche";
import type { Zahlenkreuzwort } from "./zahlenkreuzwort";

/** A puzzle of the Heft, tagged with its type. */
export type Raetsel =
  ({ type: "wortsuche" } & Wortsuche) | ({ type: "zahlen" } & Zahlenkreuzwort);

const TYPE_NAMES: Record<Raetsel["type"], string> = {
  wortsuche: "Wortsuche",
  zahlen: "Zahlenkreuzworträtsel",
};

// Room for the word list under the grid of a Wortsuche. All sizes in mm.
const WORDS_WIDTH = 180;
const WORDS_HEIGHT = 63;
const WORDS_GAP = 2;
const LINE_PER_FONT = 1.5;
/** Width of the widest capitals (M, W) in Arial, as a share of the font size. */
const WIDTH_PER_FONT = 0.95;
/** Below this size the list is no longer legible in print. */
const MIN_FONT = 3;
const MAX_FONT = 6;
const COLUMN_CHOICES = [3, 4, 5];

/** The most words the list under a Wortsuche can show legibly. */
export const MAX_WORTSUCHE_WOERTER =
  Math.max(...COLUMN_CHOICES) *
  Math.floor(WORDS_HEIGHT / (MIN_FONT * LINE_PER_FONT));

const STYLE = `
@page { size: A4; margin: 0; }
* { box-sizing: border-box; }
body { margin: 0; font-family: Arial, Helvetica, sans-serif; }
.page {
  width: 210mm;
  height: 297mm;
  padding: 15mm;
  overflow: hidden;
  break-after: page;
}
.page:last-child { break-after: auto; }
h1 { margin: 0 0 6mm; font-size: 8mm; line-height: 10mm; text-align: center; }
.grid {
  --edge: 180mm;
  display: grid;
  grid-template-columns: repeat(var(--size), 1fr);
  width: var(--edge);
  height: var(--edge);
  border: 0.5mm solid #000;
}
.grid > div {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: calc(var(--edge) * 0.61 / var(--size));
}
.solutions {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  grid-auto-rows: 1fr;
  gap: 6mm;
}
.solution { margin: 0; }
.solution h2 {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  /* Room for two lines, so grids beside each other start level. */
  height: 10mm;
  margin: 0 0 2mm;
  font-size: 4mm;
  line-height: 5mm;
  text-align: center;
}
.solution .grid { --edge: 56mm; border-width: 0.3mm; }
.solution .grid > div[data-words] {
  background: #ffd23f;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
.words {
  margin: 6mm 0 0;
  padding: 0;
  list-style: none;
  column-gap: ${WORDS_GAP}mm;
  line-height: ${LINE_PER_FONT};
  white-space: nowrap;
}
.zahlen .grid > div, .code > li {
  position: relative;
  border: 0.2mm solid #000;
}
.zahlen .grid > [data-black] {
  background: #000;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
.code > li {
  display: flex;
  align-items: center;
  justify-content: center;
}
.solution .code {
  grid-template-columns: repeat(10, 1fr);
  grid-auto-rows: 4.8mm;
  width: 56mm;
  margin-top: 2mm;
}
.solution .code > li { flex-direction: column; }
.solution .number, .solution .letter { position: static; line-height: 1; }
.solution .number { font-size: 1.7mm; }
.solution .letter { font-size: 2.6mm; }
.number {
  position: absolute;
  top: 0.5mm;
  left: 0.7mm;
  font-size: 2.8mm;
  line-height: 1;
}
.letter {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}
.code {
  display: grid;
  grid-template-columns: repeat(12, 15mm);
  grid-auto-rows: 15mm;
  font-size: 9mm;
  margin: 8mm 0 0;
  padding: 0;
  list-style: none;
}
`;

const ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (char) => ESCAPES[char]);
}

function renderGrid({ grid, placements }: Wortsuche): string {
  const wordsByCell = new Map<string, string[]>();
  for (const placement of placements) {
    for (const [row, col] of cellsOf(placement)) {
      const cell = `${row},${col}`;
      wordsByCell.set(cell, [...(wordsByCell.get(cell) ?? []), placement.word]);
    }
  }
  const cells = grid.flatMap((letters, row) =>
    letters.map((letter, col) => {
      const words = wordsByCell.get(`${row},${col}`);
      const membership = words
        ? ` data-words="${escapeHtml(words.join(" "))}"`
        : "";
      const shown = escapeHtml(letter);
      return `<div data-row="${row}" data-col="${col}" data-letter="${shown}"${membership}>${shown}</div>`;
    })
  );
  return `<div class="grid" style="--size: ${grid.length}">
${cells.join("\n")}
</div>`;
}

/**
 * Columns and font size that show all words in the room under the grid: the
 * largest font at which the lines fit the height and the longest word its
 * column.
 */
function wordListLayout(words: readonly string[]): {
  columns: number;
  font: number;
} {
  const longest = Math.max(...words.map((word) => word.length));
  const layouts = COLUMN_CHOICES.map((columns) => {
    const rows = Math.ceil(words.length / columns);
    const columnWidth = (WORDS_WIDTH + WORDS_GAP) / columns - WORDS_GAP;
    return {
      columns,
      font: Math.min(
        MAX_FONT,
        WORDS_HEIGHT / rows / LINE_PER_FONT,
        columnWidth / (longest * WIDTH_PER_FONT)
      ),
    };
  });
  return layouts.reduce((best, layout) =>
    layout.font > best.font ? layout : best
  );
}

function renderWortsuche(puzzle: Wortsuche): string {
  const words = puzzle.placements
    .map((placement) => placement.word)
    .sort(new Intl.Collator("de").compare);
  const { columns, font } = wordListLayout(words);
  return `${renderGrid(puzzle)}
<ul class="words" style="columns: ${columns}; font-size: ${font.toFixed(2)}mm">
${words.map((word) => `<li>${escapeHtml(word)}</li>`).join("\n")}
</ul>`;
}

const letterSpan = (letter: string) =>
  `<span class="letter">${escapeHtml(letter)}</span>`;

/**
 * The puzzle page shows the Startwort only; the solution shows every letter in
 * grid and code strip.
 */
function renderZahlenkreuzwort(
  { grid, numbers, startwort }: Zahlenkreuzwort,
  loesung = false
): string {
  const startCells = new Set(
    cellsOf(startwort).map(([row, col]) => `${row},${col}`)
  );
  const startLetters = new Set(startwort.word);
  const cells = grid.flatMap((letters, row) =>
    letters.map((letter, col) => {
      const position = `data-row="${row}" data-col="${col}"`;
      if (letter === null) return `<div ${position} data-black></div>`;
      const number = numbers[letter];
      const isStart = startCells.has(`${row},${col}`);
      return `<div ${position} data-number="${number}" data-letter="${escapeHtml(letter)}"${isStart ? " data-start" : ""}>${loesung ? escapeHtml(letter) : `<span class="number">${number}</span>${isStart ? letterSpan(letter) : ""}`}</div>`;
    })
  );
  const code = Object.entries(numbers)
    .sort(([, a], [, b]) => a - b)
    .map(
      ([letter, number]) =>
        `<li data-number="${number}"><span class="number">${number}</span>${loesung || startLetters.has(letter) ? letterSpan(letter) : ""}</li>`
    );
  return `<div class="grid" style="--size: ${grid.length}">
${cells.join("\n")}
</div>
<ol class="code">
${code.join("\n")}
</ol>`;
}

const SOLUTIONS_PER_PAGE = 9;

/** Turns the puzzles into the Heft: one self-contained HTML document. */
export function renderHeft(raetsel: readonly Raetsel[]): string {
  const counts: Partial<Record<Raetsel["type"], number>> = {};
  const parts = raetsel.map((puzzle) => {
    const count = (counts[puzzle.type] = (counts[puzzle.type] ?? 0) + 1);
    const title = `${TYPE_NAMES[puzzle.type]} ${count}`;
    return puzzle.type === "zahlen"
      ? {
          type: puzzle.type,
          title: `${title} (${escapeHtml(puzzle.stufe)})`,
          page: renderZahlenkreuzwort(puzzle),
          solution: renderZahlenkreuzwort(puzzle, true),
        }
      : {
          type: puzzle.type,
          title,
          page: renderWortsuche(puzzle),
          solution: renderGrid(puzzle),
        };
  });
  const pages = parts.map(
    ({ type, title, page }) => `<section class="page puzzle ${type}">
<h1>${title}</h1>
${page}
</section>`
  );
  const solutions = parts.map(
    ({ type, title, solution }) => `<figure class="solution ${type}">
<h2>${title}</h2>
${solution}
</figure>`
  );
  for (let i = 0; i < solutions.length; i += SOLUTIONS_PER_PAGE) {
    pages.push(`<section class="page solutions">
${solutions.slice(i, i + SOLUTIONS_PER_PAGE).join("\n")}
</section>`);
  }
  return `<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<title>Rätselheft</title>
<style>${STYLE}</style>
</head>
<body>
${pages.join("\n")}
</body>
</html>
`;
}
