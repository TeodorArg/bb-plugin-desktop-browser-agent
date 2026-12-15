import { describe, expect, it } from "vitest";
import { extractPage } from "../../browser-extension/src/page.js";
import { fixture, fixtureFile } from "./helpers/dom.js";

describe("page facts and public provenance", () => {
  it.each([
    { kind: "anchor", head: "", control: '<a href="#on">Section</a>', path: "/information" },
    { kind: "textarea default", head: "", control: "<textarea>on</textarea>", path: "/information" },
    { kind: "author metadata", head: '<meta name="author" content="PublicWriter">', control: "", path: "/PublicWriter" },
  ])("preserves public URLs and facts with ordinary $kind", ({ head, control, path }) => {
    fixture(`<title>International PublicWriter facts</title>${head}`, `<article><p>International PublicWriter facts.</p>${control}<img src="/photo.jpg" alt="International"></article>`);
    window.history.replaceState(null, "", path);
    const url = `https://example.org${path}`;
    const page = extractPage({ tab_id: 1, requested_url: url });
    expect(page.provenance).toMatchObject({ requested_url: url, document_url: url, final_url: url });
    expect(page.features.title).toBe("International PublicWriter facts");
    expect(page.features.visible_text).toContain("International PublicWriter facts.");
    expect(page.features.visible_text).not.toContain("[redacted]");
    expect(page.redactions.count).toBe(0);
  });

  it("collects SEO, social, ordered headings and ordinary article text without changing DOM", () => {
    fixtureFile("public-article.html");
    const before = document.documentElement.outerHTML;
    const page = extractPage({ tab_id: 7, requested_url: "https://example.org/start" });
    expect(page.features).toMatchObject({ title: "Public guide", description: "A public guide", keywords: "guide, travel", lang: "en", headings: [{ level: 1, text: "Guide" }, { level: 2, text: "Details" }] });
    expect(page.features.visible_text).toContain("A useful public paragraph with facts.");
    expect(page.features.visible_text).not.toContain("Navigation");
    expect(page.social).toContainEqual({ name: "og:title", content: "Guide" });
    expect(page.images[0]).toMatchObject({ alt: "The coast", source: "img" });
    expect(page.scope.body).toBe("article");
    expect(page.provenance).toMatchObject({ tab_id: 7, requested_url_source: "caller", requested_url: "https://example.org/start", final_url_source: "document.location" });
    expect(page.coverage.description).toEqual({ status: "present", complete: true, reasons: [] });
    expect(document.documentElement.outerHTML).toBe(before);
  });

  it("preserves public URLs and International text with ordinary checkbox and radio defaults", () => {
    fixture("<title>International information</title>", `<article><h1>International information</h1><p>International public travel facts.</p><form><label>CONTROL_LABEL_SENTINEL<input type="checkbox" name="boarding"></label><input type="radio" name="seat"></form></article>`);
    window.history.replaceState(null, "", "/information");
    const page = extractPage({ tab_id: 1, requested_url: "https://example.org/information" });
    expect(page.provenance).toMatchObject({ requested_url: "https://example.org/information", document_url: "https://example.org/information", final_url: "https://example.org/information" });
    expect(page.features.title).toBe("International information");
    expect(page.features.visible_text).toBe("International information\nInternational public travel facts.");
    expect(JSON.stringify(page)).not.toContain("CONTROL_LABEL_SENTINEL");
    expect(page.redactions.count).toBe(0);
  });

  it.each([
    { source: "select value", value: "PublicCountry", label: "COUNTRY_OPTION_SENTINEL" },
    { source: "option text", value: "SELECT_VALUE_SENTINEL", label: "PublicCountry" },
  ])("does not learn public $source as a URL secret", ({ value, label }) => {
    fixture("<title>International country guide</title>", `<article><p>International public facts.</p><form><label>FILTER_LABEL_SENTINEL<select name="country-code"><option value="${value}" selected>${label}</option><option value="OtherCountry">OTHER_OPTION_SENTINEL</option></select></label></form></article>`);
    window.history.replaceState(null, "", "/country/PublicCountry");
    const page = extractPage({ tab_id: 1, requested_url: "https://example.org/country/PublicCountry" });
    expect(page.provenance).toMatchObject({ requested_url: "https://example.org/country/PublicCountry", document_url: "https://example.org/country/PublicCountry", final_url: "https://example.org/country/PublicCountry" });
    expect(page.features.title).toBe("International country guide");
    expect(page.features.visible_text).toBe("International public facts.");
    for (const marker of ["FILTER_LABEL_SENTINEL", "COUNTRY_OPTION_SENTINEL", "OTHER_OPTION_SENTINEL", "SELECT_VALUE_SENTINEL"]) expect(JSON.stringify(page)).not.toContain(marker);
    expect(page.redactions.count).toBe(0);
  });

  it.each([
    { type: "search", name: "q" },
    { type: "hidden", name: "country" },
  ])("preserves ordinary public $type filter values in URLs and prose", ({ type, name }) => {
    fixture("<title>International information about PublicCountry</title>", `<article><p>International information about PublicCountry.</p><form><label>FILTER_LABEL_SENTINEL<input type="${type}" name="${name}" value="PublicCountry"></label><input type="${type}" name="filter" value="CONTROL_VALUE_SENTINEL"></form></article>`);
    window.history.replaceState(null, "", "/country/PublicCountry");
    const page = extractPage({ tab_id: 1, requested_url: "https://example.org/country/PublicCountry" });
    expect(page.provenance).toMatchObject({ requested_url: "https://example.org/country/PublicCountry", document_url: "https://example.org/country/PublicCountry", final_url: "https://example.org/country/PublicCountry" });
    expect(page.features.title).toBe("International information about PublicCountry");
    expect(page.features.visible_text).toBe("International information about PublicCountry.");
    expect(JSON.stringify(page)).not.toContain("FILTER_LABEL_SENTINEL");
    expect(JSON.stringify(page)).not.toContain("CONTROL_VALUE_SENTINEL");
    expect(page.redactions.count).toBe(0);
  });

  it("keeps public navigation words and chooses an eligible article", () => {
    fixture("<title>Travel</title>", `<nav>Travel</nav><form><article><h1>Private form</h1></article></form><div hidden><article>Hidden article</article></div><article><h1>Travel</h1><p>Public travel facts.</p></article>`);
    const page = extractPage({ tab_id: 1 });
    expect(page.features.title).toBe("Travel");
    expect(page.features.visible_text).toContain("Public travel facts.");
    expect(page.features.visible_text).not.toContain("Private form");
    expect(page.features.visible_text).not.toContain("Hidden article");
  });
});
