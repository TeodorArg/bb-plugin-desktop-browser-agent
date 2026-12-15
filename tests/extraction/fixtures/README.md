# Extraction fixtures and demo data

These small HTML pages are used by the extraction tests. The public article is
also the browser demo; the responsive, loading and adversarial pages provide
stable inputs for real-browser comparisons. No page contains real account data.

## Fixture-to-test map

All group paths below are relative to [the test index](../README.md).

| Fixture | Used by | Required observable result |
| --- | --- | --- |
| [public-article.html](public-article.html) | `metadata-provenance.cases.ts`, “collects SEO…” | Public title/language/description/keywords, headings, prose and image metadata survive; navigation/form content is excluded; the unit DOM is unchanged. This is the reusable article demo. |
| [private-head.html](private-head.html) | `privacy.cases.ts`, “excludes explicitly private head…” | Private META/LINK records and repeated private image alt values are absent throughout JSON; excluded fields are unknown/incomplete. |
| [serialized-article.html](serialized-article.html) | `serialization.cases.ts` | Serialized source returns public facts and sanitized image references, excludes private head/token values, and leaves its fresh DOM unchanged. |
| [responsive-images.html](responsive-images.html) | `privacy.cases.ts`, “redacts declared responsive candidates…” | A declared picture SOURCE candidate and the IMG fallback srcset cannot leak URL secrets into title or prose. The unit stub models selection; native selection needs Chromium. |
| [adversarial-language.html](adversarial-language.html) | `privacy.cases.ts`, “learns URL secrets…” | A token URL reflected in malformed `lang` metadata and a prose URL followed by punctuation cannot leak through another selected field. |
| [excluded-inline-hidden.html](excluded-inline-hidden.html) | `privacy.cases.ts`, excluded-inline table | Hiding an inline node cannot conceal a URL token key from secret harvesting; whole JSON excludes the token and title coverage is incomplete. |
| [excluded-inline-private.html](excluded-inline-private.html) | Same table | The same assertion with an explicitly private inline node. |
| [excluded-inline-textarea.html](excluded-inline-textarea.html) | Same table | The same assertion with ordinary textarea content excluded from output. |
| [svg-script.html](svg-script.html) | `privacy.cases.ts`, “excludes lowercase SVG…” | SVG script text and HTML inside foreignObject are excluded; ordinary public prose remains. |
| [loading-article.html](loading-article.html) | `coverage.cases.ts`, “reports loading ancestors…” | An article under `main[aria-busy=true]` retains its scope while body coverage reports loading, even after document load. |

## Realism and controlled boundaries

The public/private-marked articles, picture/SOURCE, textarea, hidden nodes and
loading indicator are ordinary parseable HTML states. `data-private` is an
application marker recognized by the collector, not a browser permission.

The malformed language value and SVG/script page deliberately exercise an
adversarial but reachable DOM. A URL-valued `lang` is invalid language metadata;
browsers still retain the attribute string. SVG foreignObject can contain HTML,
so namespace-sensitive exclusions must be tested rather than assumed.

The responsive page declares `/selected.png?auth=SELECTED_SENTINEL` on SOURCE.
The IMG also has its own fallback candidates. jsdom does not perform native
responsive selection, so the unit test names this declared candidate explicitly
in its getter stub. For browser proof, serve these relative image paths from the
same temporary local server with a real tiny PNG and inspect natural `currentSrc`
and `naturalWidth`; do not override them. A different currentSrc after a changed
or historical DOM is not declared globally impossible by this fixture.

Small one-off fragments and large limit inputs stay beside their assertions in
the group modules. The latter use explicit counts and string repetition rather
than huge saved HTML files or a fixture-generation framework. Unit ready-state
injection is documented in [helpers/dom.ts](../helpers/dom.ts); it is separate
from actual parser/loading proof. These pages contain no image binaries.
