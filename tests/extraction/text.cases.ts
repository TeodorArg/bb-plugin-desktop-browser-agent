import { describe, expect, it } from "vitest";
import { extractPage } from "../../browser-extension/src/page.js";
import { fixture } from "./helpers/dom.js";

describe("article and heading text", () => {
  it("preserves inline words and separates blocks and explicit line breaks", () => {
    fixture("", "<article><h1>inter<strong>national</strong> guide</h1><p>First <em>public</em> paragraph.</p><p>Second<br>line.</p></article>");
    const page = extractPage({ tab_id: 1 });
    expect(page.features.headings).toEqual([{ level: 1, text: "international guide" }]);
    expect(page.features.visible_text).toBe("international guide\nFirst public paragraph.\nSecond\nline.");
    expect(page.coverage.visible_text.complete).toBe(true);
  });

  it("separates horizontal rules and figure block text", () => {
    fixture("", "<article>First<hr>Second<figure>Third</figure>Fourth</article>");
    const page = extractPage({ tab_id: 1 });
    expect(page.features.visible_text).toBe("First\nSecond\nThird\nFourth");
    expect(page.status).toBe("complete");
    expect(page.coverage.visible_text.complete).toBe(true);
  });
});
