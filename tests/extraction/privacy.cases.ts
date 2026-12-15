import { describe, expect, it } from "vitest";
import { extractPage } from "../../browser-extension/src/page.js";
import { fixture, fixtureFile } from "./helpers/dom.js";

describe("privacy exclusions and secret handling", () => {
  it("excludes explicitly private head records and repeated private attributes", () => {
    fixtureFile("private-head.html");
    const before = document.documentElement.outerHTML;
    const page = extractPage({ tab_id: 1 });
    const json = JSON.stringify(page);
    for (const value of ["PRIVATE_META_SENTINEL", "PRIVATE_ALT_SENTINEL", "PRIVATE_SOCIAL_SENTINEL", "https://example.org/private-canonical", "https://example.org/private-es"]) expect(json).not.toContain(value);
    expect(page.features.description).toBeNull();
    expect(page.features.canonical).toBeNull();
    for (const name of ["description", "canonical", "social", "hreflang"]) {
      expect(page.coverage[name]).toEqual({ status: "unknown", complete: false, reasons: ["private_regions_excluded"] });
    }
    expect(page.status).toBe("partial");
    expect(document.documentElement.outerHTML).toBe(before);
  });

  it("learns URL secrets before output from prose punctuation and root language", () => {
    // Reflected malformed metadata, not a valid language tag.
    fixtureFile("adversarial-language.html");
    const page = extractPage({ tab_id: 1 });
    expect(JSON.stringify(page)).not.toContain("PROSE_SENTINEL");
    expect(JSON.stringify(page)).not.toContain("ROOT_LANG_SENTINEL");
    expect(page.features.visible_text).toContain("https://example.org/pic");
    expect(page.redactions.count).toBeGreaterThan(0);
    expect(page.coverage.title.complete).toBe(false);
  });

  it("reports an explicitly private title as excluded rather than absent", () => {
    fixture('<title data-private>PRIVATE_TITLE_SENTINEL</title><meta name="description" content="Public description">', "<article><p>Public facts.</p></article>");
    const page = extractPage({ tab_id: 1 });
    expect(page.features.title).toBeNull();
    expect(page.coverage.title).toEqual({ status: "unknown", complete: false, reasons: ["private_regions_excluded"] });
    expect(page.features.description).toBe("Public description");
    expect(JSON.stringify(page)).not.toContain("PRIVATE_TITLE_SENTINEL");
  });

  it("still protects explicit private textarea, auth metadata and token fragments", () => {
    fixture('<meta property="csrf-token" content="PRIVATE_META_TOKEN_SENTINEL">', `<article><p>Public facts PRIVATE_TEXTAREA_SENTINEL PRIVATE_META_TOKEN_SENTINEL PRIVATE_FRAGMENT_SENTINEL.</p><textarea data-private>PRIVATE_TEXTAREA_SENTINEL</textarea><a href="#token=PRIVATE_FRAGMENT_SENTINEL">Section</a></article>`);
    const page = extractPage({ tab_id: 1 });
    for (const value of ["PRIVATE_TEXTAREA_SENTINEL", "PRIVATE_META_TOKEN_SENTINEL", "PRIVATE_FRAGMENT_SENTINEL"]) expect(JSON.stringify(page)).not.toContain(value);
    expect(page.features.visible_text).toContain("Public facts");
    expect(page.coverage.visible_text.complete).toBe(false);
  });

  it.each([
    { part: "key", link: "https://example.org/pic?to<strong>ken=INLINE_URL_SENTINEL</strong>" },
    { part: "value", link: "https://example.org/pic?token=INLINE_<strong>URL_SENTINEL</strong>" },
  ])("protects a URL secret with an inline-split $part before other fields", ({ link }) => {
    fixture("<title>INLINE_URL_SENTINEL</title>", `<article><p>${link} and repeated INLINE_URL_SENTINEL.</p></article>`);
    const page = extractPage({ tab_id: 1 });
    expect(JSON.stringify(page)).not.toContain("INLINE_URL_SENTINEL");
    expect(page.features.visible_text).toContain("https://example.org/pic");
    expect(page.coverage.title.complete).toBe(false);
  });

  it.each(["hidden", "private", "textarea"])("harvests the eligible URL across excluded %s content before metadata", (kind) => {
    fixtureFile(`excluded-inline-${kind}.html`);
    const page = extractPage({ tab_id: 1 });
    expect(JSON.stringify(page)).not.toContain("HIDDEN_INLINE_SENTINEL");
    expect(page.coverage.title).toMatchObject({ status: "present", complete: false });
    expect(page.coverage.title.reasons).toContain("redacted");
    expect(page.features.visible_text).toContain("https://example.org/pic");
    expect(page.features.visible_text).not.toContain("IGNORE");
  });

  it("removes private values and repeated URL secrets from every emitted field", () => {
    fixture(`<title>Guide FORM_SENTINEL URL_SENTINEL META_SENTINEL ACCOUNT_SENTINEL</title><meta name="csrf-token" content="META_SENTINEL"><meta property="og:image" content="https://reader:PASS_SENTINEL@example.org/cover?token=URL_SENTINEL#secret=HASH_SENTINEL"><meta name="arbitrary" content="ARBITRARY_SENTINEL"><script>const secret = 'SCRIPT_SENTINEL';</script>`, `<article><h1>Public guide</h1><p>FORM_SENTINEL URL_SENTINEL META_SENTINEL ACCOUNT_SENTINEL PASS_SENTINEL HASH_SENTINEL</p><img src="/image?access_token=IMAGE_SENTINEL" alt="FORM_SENTINEL IMAGE_SENTINEL"><form><input data-private value="FORM_SENTINEL"></form><div class="account"><p>ACCOUNT_SENTINEL</p></div><div contenteditable>EDITABLE_SENTINEL</div><p hidden>HIDDEN_SENTINEL</p></article>`);
    const page = extractPage({ tab_id: 1, requested_url: "https://example.org/start?auth=REQUEST_SENTINEL#token=REQUEST_HASH" });
    const json = JSON.stringify(page);
    for (const secret of ["FORM_SENTINEL", "URL_SENTINEL", "META_SENTINEL", "ACCOUNT_SENTINEL", "PASS_SENTINEL", "HASH_SENTINEL", "IMAGE_SENTINEL", "EDITABLE_SENTINEL", "HIDDEN_SENTINEL", "ARBITRARY_SENTINEL", "SCRIPT_SENTINEL", "REQUEST_SENTINEL", "REQUEST_HASH"]) expect(json).not.toContain(secret);
    expect(page.redactions.count).toBeGreaterThan(0);
    expect(page.provenance.requested_url).toBe("https://example.org/start");
    expect(page.social).toContainEqual({ name: "og:image", content: "https://example.org/cover" });
    expect(page.coverage.title.complete).toBe(false);
    expect(page.status).toBe("partial");
  });

  it("still learns explicit auth, password and token controls including private selects", () => {
    const sentinels = ["PASSWORD_CONTROL_SENTINEL", "CSRF_CONTROL_SENTINEL", "AUTH_CONTROL_SENTINEL", "TOKEN_SELECT_SENTINEL", "TOKEN_OPTION_SENTINEL", "PRIVATE_SELECT_SENTINEL", "PRIVATE_OPTION_SENTINEL", "ACCOUNT_SELECT_SENTINEL", "ACCOUNT_OPTION_SENTINEL", "PRIVATE_SEARCH_SENTINEL", "PRIVATE_HIDDEN_SENTINEL"];
    fixture(`<title>${sentinels.join(" ")}</title>`, `<article><p>Public facts ${sentinels.join(" ")}.</p><form><input type="search" data-private value="PRIVATE_SEARCH_SENTINEL"><input type="hidden" name="token" value="PRIVATE_HIDDEN_SENTINEL"><input type="password" value="PASSWORD_CONTROL_SENTINEL"><input name="csrf-token" value="CSRF_CONTROL_SENTINEL"><input type="checkbox" name="auth" value="AUTH_CONTROL_SENTINEL"><select name="token"><option value="TOKEN_SELECT_SENTINEL">TOKEN_OPTION_SENTINEL</option></select><select data-private><option value="PRIVATE_SELECT_SENTINEL">PRIVATE_OPTION_SENTINEL</option></select><div class="account"><select name="countries"><option value="ACCOUNT_SELECT_SENTINEL">ACCOUNT_OPTION_SENTINEL</option></select></div></form></article>`);
    const page = extractPage({ tab_id: 1, requested_url: "https://example.org/private/TOKEN_SELECT_SENTINEL" });
    expect(page.provenance.requested_url).toBeNull();
    expect(page.coverage.requested_url.reasons).toContain("excluded_sensitive_url");
    for (const sentinel of sentinels) expect(JSON.stringify(page)).not.toContain(sentinel);
    expect(page.features.visible_text).toContain("Public facts");
    expect(page.redactions.count).toBeGreaterThan(0);
    expect(page.coverage.title.reasons).toContain("redacted");
  });

  it("redacts repeated secrets discovered in prose and collected text metadata", () => {
    fixture(`<title>Metadata META_TEXT_SENTINEL and body TEXT_ONLY_SENTINEL</title><meta name="description" content="Public reference https://example.org/image?token=META_TEXT_SENTINEL">`, `<article><p>Public link https://example.org/image?token=TEXT_ONLY_SENTINEL and repeated value TEXT_ONLY_SENTINEL.</p></article>`);
    const page = extractPage({ tab_id: 1 });
    const json = JSON.stringify(page);
    expect(json).not.toContain("TEXT_ONLY_SENTINEL");
    expect(json).not.toContain("META_TEXT_SENTINEL");
    expect(page.features.visible_text).toContain("Public link https://example.org/image");
    expect(page.redactions.count).toBeGreaterThan(0);
    expect(page.redactions.reasons).toContain("sensitive_value");
    expect(page.coverage.title.complete).toBe(false);
  });

  it("excludes lowercase SVG and inline scripts across namespaces", () => {
    fixtureFile("svg-script.html");
    const page = extractPage({ tab_id: 1 });
    const json = JSON.stringify(page);
    expect(json).not.toContain("INLINE_SVG_SENTINEL");
    expect(json).not.toContain("SVG_ARTICLE_SENTINEL");
    expect(page.features.visible_text).toBe("Public facts.");
    expect(page.coverage.visible_text).toEqual({ status: "present", complete: true, reasons: [] });
  });

  it("redacts declared responsive candidates with a unit currentSrc stub", () => {
    fixtureFile("responsive-images.html");
    expect(document.querySelector("source")!.getAttribute("srcset")).toBe("/selected.png?auth=SELECTED_SENTINEL");
    // jsdom does not select responsive images. This unit stub names a declared SOURCE candidate.
    // Native currentSrc/naturalWidth selection is a separate real-browser check.
    Object.defineProperty(document.getElementById("selected"), "currentSrc", { value: "https://example.org/selected.png?auth=SELECTED_SENTINEL" });
    const page = extractPage({ tab_id: 1 });
    expect(JSON.stringify(page)).not.toContain("SELECTED_SENTINEL");
    expect(JSON.stringify(page)).not.toContain("SRCSET_SENTINEL");
    expect(page.images[0]!.url).toBe("https://example.org/selected.png");
  });

  it("does not fabricate missing image URLs and still redacts URLs with malformed credentials", () => {
    fixture(`<title>ENCODED_SENTINEL</title><meta property="og:image" content="">`, `<article><p>Public facts ENCODED_SENTINEL.</p><img><img src="https://bad%ZZ:password@example.org/image?token=ENCODED_SENTINEL"></article>`);
    const page = extractPage({ tab_id: 1 });
    expect(JSON.stringify(page)).not.toContain("ENCODED_SENTINEL");
    expect(page.images).toHaveLength(1);
    expect(page.images[0]!.url).toBe("https://example.org/image");
    expect(page.social).toEqual([]);
    expect(page.coverage.social.status).toBe("unknown");
    expect(page.coverage.images.complete).toBe(false);
  });
});
