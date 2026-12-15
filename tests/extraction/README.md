# Page extraction tests

These tests exercise the fixed `extract_page` collector with public examples,
explicit private markers and adversarial DOM states. They check returned facts,
privacy exclusions, useful retained data and honest coverage. They do not prove
that an arbitrary signed-in page is public.

## Find a behavior

| Group | What it proves |
| --- | --- |
| [Privacy](privacy.cases.ts) | Private head records, controls, scripts and repeated URL secrets stay out of the whole result. Inline exclusions cannot hide a secret from earlier metadata. |
| [Metadata and provenance](metadata-provenance.cases.ts) | SEO/social/image facts and ordered headings survive extraction. Ordinary public controls do not corrupt text or requested/document/final URLs. |
| [Coverage, loading and limits](coverage.cases.ts) | Absent and unknown differ; loading and excluded scopes stay incomplete; a bounded scan fails closed. Text-cap and total-payload pressure have separate useful-data assertions. |
| [Text](text.cases.ts) | Inline markup preserves words; paragraphs, figures, horizontal rules and explicit line breaks keep text separate. |
| [Serialization](serialization.cases.ts) | The collector runs from its serialized source in a fresh DOM context, retaining facts, privacy and coverage without external helper bindings or DOM mutation. |

[DOM helpers](helpers/dom.ts) reset the document, load named HTML and make unit
lifecycle injection explicit. [Fixtures and demo data](fixtures/README.md) map
each saved HTML page to its tests and explain browser-only claims. The small
[public article](fixtures/public-article.html) is the reusable demo: it includes
metadata, headings, prose, an image reference and a form excluded from output.
Serve it from a temporary local server to inspect the same example in a browser.

## Run from the repository root

Use stable pnpm compatible with the project's Node.js runtime (CI uses Node 22).
The existing npm workspace does not need a lockfile migration for these commands.

```sh
pnpm --ignore-workspace --config.verifyDepsBeforeRun=false exec vitest run extract-page.test.ts
pnpm --ignore-workspace --config.verifyDepsBeforeRun=false exec vitest run extract-page.test.ts -t "privacy exclusions"
pnpm --ignore-workspace --config.verifyDepsBeforeRun=false exec tsc --noEmit
```

The root [extract-page.test.ts](../../extract-page.test.ts) keeps the jsdom
annotations and imports the five groups. Existing Vitest discovery runs that
entry once; `.cases.ts` files are not separate discovered suites. Run a group
with `-t` on the root entry. TypeScript follows its imports, including helpers;
no test configuration change is required.

The existing Bridge integration check remains opt-in after an extension build:

```sh
CUA_BROWSER_E2E=1 CHROMIUM=/path/to/chromium pnpm --ignore-workspace --config.verifyDepsBeforeRun=false exec vitest run browser.e2e.test.ts -t "extracts fixed public DOM facts"
```

That check uses a disposable profile and proves the fixed method works through
the built extension while excluded editable content remains on the page. It does
not run every saved fixture or prove whole-page immutability by itself.

## What the fast tests do and do not establish

- Ordinary HTML, controls, inline markup, same-origin frames and open shadow roots
  are real DOM structures. Frame/shadow tests first prove their marked content
  exists, then prove it is absent from the result while public text remains.
- Sentinels and `example.org` make accidental disclosure visible without using
  personal or production data. They are not evidence that a real website caused
  a particular failure.
- A URL stored in `lang`, malformed URL credentials and the SVG script fixture
  are intentionally adversarial or malformed inputs retained by a browser DOM.
  They are not presented as valid language tags or successful image requests.
- `setReadyState` injects a unit branch signal; it does not advance a browser's
  parser or network lifecycle. The responsive-image unit test explicitly stubs
  `currentSrc` to a candidate declared in its fixture. This is not native image
  selection proof, nor a claim that other historical DOM states are impossible.
- Natural `currentSrc`/`naturalWidth`, real parser namespaces, natural ready state
  and exact before/after page DOM need actual Chromium checks. Serve the named
  fixtures unchanged in an owned test profile and record that evidence separately
  from jsdom results; do not replace native properties during such checks.

The payload-heavy case preserves its original large image descriptions. The
accepted reducer may discard body text first; the test requires a partial result,
retained title/images and explicit `payload_limit` reasons. A separate long-text
case requires a retained public prose prefix under the text cap. Neither case can
pass merely because extraction returned an empty failed result.
