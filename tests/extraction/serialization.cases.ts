import { describe, expect, it } from "vitest";
import { createRequire } from "node:module";
import { extractPage } from "../../browser-extension/src/page.js";
import { readFixture, setReadyState } from "./helpers/dom.js";

describe("serialized collector", () => {
  it("runs the serialized collector in a fresh DOM with facts and privacy coverage", () => {
    const { JSDOM } = createRequire(import.meta.url)("jsdom");
    const dom = new JSDOM(readFixture("serialized-article.html"), { url: "https://example.org/article", runScripts: "outside-only" });
    try {
      setReadyState("complete", dom.window.document);
      const before = dom.window.document.documentElement.outerHTML;
      const page = dom.window.eval(`(${extractPage.toString()})({tab_id:7,requested_url:"https://example.org/article"})`) as ReturnType<typeof extractPage>;
      expect(page.features).toMatchObject({ title: "Public guide", lang: "en", headings: [{ level: 1, text: "Public guide" }] });
      expect(page.images).toEqual([{ url: "https://example.org/photo.jpg", alt: "Landscape", source: "img" }]);
      expect(page.coverage.description).toMatchObject({ status: "unknown", complete: false });
      expect(page.status).toBe("partial");
      expect(JSON.stringify(page)).not.toContain("SERIAL_PRIVATE_SENTINEL");
      expect(JSON.stringify(page)).not.toContain("SERIAL_URL_SENTINEL");
      expect(dom.window.document.documentElement.outerHTML).toBe(before);
    } finally {
      dom.window.close();
    }
  });
});
