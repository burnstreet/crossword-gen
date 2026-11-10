import { cellsOf, type Wortsuche } from "./wortsuche";
import type { Zahlenkreuzwort } from "./zahlenkreuzwort";

/** A puzzle of the Heft, tagged with its type. */
export type Raetsel =
  ({ type: "wortsuche" } & Wortsuche) | ({ type: "zahlen" } & Zahlenkreuzwort);

const TYPE_NAMES: Record<Raetsel["type"], string> = {
  wortsuche: "Wortsuche",
  zahlen: "Zahlenkreuzworträtsel",
};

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
  display: grid;
  grid-template-columns: repeat(var(--size), 1fr);
  width: 180mm;
  height: 180mm;
  border: 0.5mm solid #000;
}
.grid > div {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: calc(110mm / var(--size));
}
.words {
  margin: 8mm 0 0;
  padding: 0;
  list-style: none;
  columns: 4;
  font-size: 4.5mm;
  line-height: 7mm;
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
.number {
  position: absolute;
  top: 0.5mm;
  left: 0.7mm;
  font-size: 2.8mm;
  line-height: 1;
}
.code {
  display: grid;
  grid-template-columns: repeat(15, 12mm);
  grid-auto-rows: 12mm;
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

function renderWortsuche({ grid, placements }: Wortsuche): string {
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
  const words = placements
    .map((placement) => placement.word)
    .sort(new Intl.Collator("de").compare)
    .map((word) => `<li>${escapeHtml(word)}</li>`);
  return `<div class="grid" style="--size: ${grid.length}">
${cells.join("\n")}
</div>
<ul class="words">
${words.join("\n")}
</ul>`;
}

function renderZahlenkreuzwort({ grid, numbers }: Zahlenkreuzwort): string {
  const cells = grid.flatMap((letters, row) =>
    letters.map((letter, col) => {
      const position = `data-row="${row}" data-col="${col}"`;
      if (letter === null) return `<div ${position} data-black></div>`;
      const number = numbers[letter];
      return `<div ${position} data-number="${number}" data-letter="${escapeHtml(letter)}"><span class="number">${number}</span></div>`;
    })
  );
  const code = Object.values(numbers)
    .sort((a, b) => a - b)
    .map(
      (number) =>
        `<li data-number="${number}"><span class="number">${number}</span></li>`
    );
  return `<div class="grid" style="--size: ${grid.length}">
${cells.join("\n")}
</div>
<ol class="code">
${code.join("\n")}
</ol>`;
}

/** Turns the puzzles into the Heft: one self-contained HTML document. */
export function renderHeft(raetsel: readonly Raetsel[]): string {
  const numbers: Partial<Record<Raetsel["type"], number>> = {};
  const pages = raetsel.map((puzzle) => {
    const number = (numbers[puzzle.type] = (numbers[puzzle.type] ?? 0) + 1);
    return `<section class="page puzzle ${puzzle.type}">
<h1>${TYPE_NAMES[puzzle.type]} ${number}</h1>
${puzzle.type === "zahlen" ? renderZahlenkreuzwort(puzzle) : renderWortsuche(puzzle)}
</section>`;
  });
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
