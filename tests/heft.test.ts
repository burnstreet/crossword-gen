import { describe, expect, it } from "vitest";
import { renderHeft } from "../src/heft";

describe("renderHeft", () => {
  it("escapes markup in words and letters", () => {
    const html = renderHeft([
      {
        type: "wortsuche",
        grid: [['<"', "&'"]],
        placements: [{ word: "<script>&", row: 0, col: 0, direction: [0, 1] }],
      },
    ]);
    expect(html).not.toContain("<script>");
    expect(html).toContain("<li>&lt;script&gt;&amp;</li>");
    expect(html).toContain('data-letter="&lt;&quot;"');
  });
});
