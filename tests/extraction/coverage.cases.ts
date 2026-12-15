import { describe, expect, it } from "vitest";
import { extractPage } from "../../browser-extension/src/page.js";
import { fixture, fixtureFile, setReadyState } from "./helpers/dom.js";

describe("field coverage, loading and limits", () => {
  it("reports loading ancestors of the selected article", () => {
    fixtureFile("loading-article.html");
    const page = extractPage({ tab_id: 1 });
    expect(page.scope.body).toBe("article");
    expect(page.status).toBe("partial");
    expect(page.coverage.visible_text.reasons).toContain("loading_indicator");
    expect(page.coverage.images.status).toBe("unknown");
    expect(page.coverage.title.complete).toBe(true);
  });

  it("fails closed when combined inline text exceeds the privacy scan bound", () => {
    fixture("<title>COMBINED_BOUND_SENTINEL</title>", `<article><p>${"a".repeat(20_001)}<strong>${"b".repeat(20_001)}</strong> https://example.org/pic?token=COMBINED_BOUND_SENTINEL</p></article>`);
    const page = extractPage({ tab_id: 1 });
    expect(page.status).toBe("failed");
    expect(page.errors).toContain("privacy_scan_limit");
    expect(JSON.stringify(page)).not.toContain("COMBINED_BOUND_SENTINEL");
    expect(Object.values(page.coverage).every((entry) => entry.status === "unknown")).toBe(true);
  });

  it("fails closed when text exceeds the privacy scan bound before a secret URL", () => {
    fixture("<title>BEYOND_TEXT_BOUND_SENTINEL</title>", `<article><p>${"a".repeat(40_001)} https://example.org/image?token=BEYOND_TEXT_BOUND_SENTINEL</p></article>`);
    const page = extractPage({ tab_id: 1 });
    expect(page.status).toBe("failed");
    expect(JSON.stringify(page)).not.toContain("BEYOND_TEXT_BOUND_SENTINEL");
    expect(page.errors).toContain("privacy_scan_limit");
    expect(Object.values(page.coverage).every((entry) => entry.status === "unknown")).toBe(true);
  });

  it("reports explicit application loading state after the document finishes", () => {
    fixture("<title>Article</title>", `<main aria-busy="true"><h1>Article</h1><div role="progressbar">Loading...</div></main>`);
    const page = extractPage({ tab_id: 1 });
    expect(page.status).toBe("partial");
    expect(page.coverage.visible_text.reasons).toContain("loading_indicator");
    expect(page.coverage.images.status).toBe("unknown");
  });

  it("does not claim absent fields when private regions were excluded", () => {
    fixture("<title>Public article</title>", `<article><p>Public facts.</p><form><h1>Private heading</h1><img src="/private.png"></form></article>`);
    const page = extractPage({ tab_id: 1 });
    expect(page.features.headings).toEqual([]);
    expect(page.coverage.headings).toEqual({ status: "unknown", complete: false, reasons: ["private_regions_excluded"] });
    expect(page.coverage.images.status).toBe("unknown");
    expect(page.coverage.visible_text.complete).toBe(false);
    expect(page.status).toBe("partial");
  });

  it("distinguishes complete absent metadata from loading and empty body", () => {
    fixture("<title>Article</title>", "<main><p>Ordinary article facts.</p></main>");
    const complete = extractPage({ tab_id: 1 });
    expect(complete.coverage.description).toEqual({ status: "not_present", complete: true, reasons: [] });
    expect(complete.coverage.requested_url.status).toBe("unknown");
    expect(complete.status).toBe("complete");
    setReadyState("loading");
    const loading = extractPage({ tab_id: 1 });
    expect(loading.coverage.description.status).toBe("unknown");
    expect(loading.coverage.visible_text.complete).toBe(false);
    fixture("", "<p>Loading...</p>");
    expect(extractPage({ tab_id: 1 }).status).toBe("partial");
    fixture("", "");
    const empty = extractPage({ tab_id: 1 });
    expect(empty.coverage.visible_text.status).toBe("unknown");
    expect(empty.coverage.visible_text.reasons).toContain("empty_or_loading_body");
  });

  it("bounds article text and payload while keeping valid structured output", () => {
    fixture("<title>Long guide</title>", `<article><h1>Guide</h1>${Array.from({ length: 80 }, (_, index) => `<p>Paragraph ${index}: ${"public text ".repeat(100)}</p>`).join("")}${Array.from({ length: 120 }, (_, index) => `<img src="/image-${index}.png" alt="${"coast ".repeat(300)}">`).join("")}</article>`);
    const page = extractPage({ tab_id: 1 });
    expect(page.status).toBe("partial");
    expect(page.features.title).toBe("Long guide");
    expect(page.images.length).toBeGreaterThan(0);
    expect(page.images.every((image) => /^https:\/\/example\.org\/image-\d+\.png$/.test(image.url) && image.alt.startsWith("coast "))).toBe(true);
    expect(page.truncated).toBe(true);
    expect(page.features.visible_text.length).toBeLessThanOrEqual(40_000);
    expect(JSON.stringify(page).length).toBeLessThanOrEqual(60_000);
    expect(page.images.length).toBeLessThanOrEqual(100);
    expect(page.coverage.visible_text.complete).toBe(false);
    expect(page.coverage.images.complete).toBe(false);
    expect(page.coverage.visible_text.reasons).toContain("payload_limit");
    expect(page.coverage.images.reasons).toContain("payload_limit");
  });

  it("retains useful public prose when the text cap is reached", () => {
    fixture("<title>Long guide</title>", `<article><h1>Guide</h1>${Array.from({ length: 80 }, (_, index) => `<p>Paragraph ${index}: ${"public text ".repeat(100)}</p>`).join("")}<img src="/cover.png" alt="The coast"></article>`);
    const page = extractPage({ tab_id: 1 });
    expect(page.status).toBe("partial");
    expect(page.features.title).toBe("Long guide");
    expect(page.features.visible_text).toMatch(/^Guide\nParagraph 0: public text /);
    expect(page.features.visible_text.length).toBeLessThanOrEqual(40_000);
    expect(page.images).toEqual([{ url: "https://example.org/cover.png", alt: "The coast", source: "img" }]);
    expect(page.coverage.visible_text.reasons).toContain("text_limit");
    expect(JSON.stringify(page).length).toBeLessThanOrEqual(60_000);
  });

  it("fails closed when the node scan cannot reach a late private value", () => {
    fixture("<title>Do not emit LATE_SENTINEL</title>", `<article><p>Public facts LATE_SENTINEL.</p>${"<i>x</i>".repeat(10_100)}<input data-private name="token" value="LATE_SENTINEL"></article>`);
    const page = extractPage({ tab_id: 1 });
    expect(page.status).toBe("failed");
    expect(page.features.title).toBeNull();
    expect(page.features.visible_text).toBe("");
    expect(page.errors).toContain("privacy_scan_limit");
    expect(Object.values(page.coverage).every((entry) => entry.status === "unknown")).toBe(true);
    expect(JSON.stringify(page)).not.toContain("LATE_SENTINEL");
  });

  it("excludes populated same-origin frames and shadow roots while keeping public text", () => {
    fixture("", "<main><p>Public facts.</p><iframe></iframe><div id=shadow></div></main>");
    const frame = document.querySelector("iframe")!.contentDocument;
    expect(frame).not.toBeNull();
    frame!.body.innerHTML = "<p>FRAME_CONTENT_SENTINEL</p>";
    const shadow = document.getElementById("shadow")!.attachShadow({ mode: "open" });
    shadow.innerHTML = "<p>SHADOW_CONTENT_SENTINEL</p>";
    expect(frame!.body.textContent).toContain("FRAME_CONTENT_SENTINEL");
    expect(shadow.textContent).toContain("SHADOW_CONTENT_SENTINEL");
    const page = extractPage({ tab_id: 1 });
    expect(page.coverage.visible_text.reasons).toContain("frames_excluded");
    expect(page.coverage.visible_text.reasons).toContain("shadow_roots_excluded");
    expect(page.features.visible_text).toBe("Public facts.");
    expect(JSON.stringify(page)).not.toContain("FRAME_CONTENT_SENTINEL");
    expect(JSON.stringify(page)).not.toContain("SHADOW_CONTENT_SENTINEL");
  });

  it("rejects private page paths without returning page facts", () => {
    fixture("<title>Private page</title>", "<main><p>Private page facts.</p></main>");
    window.history.replaceState(null, "", "/account");
    const page = extractPage({ tab_id: 1 });
    expect(page.status).toBe("failed");
    expect(page.errors).toContain("private_page_excluded");
    expect(page.features.title).toBeNull();
    expect(page.features.visible_text).toBe("");
    expect(Object.values(page.coverage).every((entry) => entry.status === "unknown" && entry.reasons.includes("private_page_excluded"))).toBe(true);
  });
});
