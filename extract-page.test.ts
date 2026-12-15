// @vitest-environment jsdom
// @vitest-environment-options { "url": "https://example.org/" }
import { afterEach } from "vitest";
import { cleanupDocument } from "./tests/extraction/helpers/dom.js";
import "./tests/extraction/privacy.cases.js";
import "./tests/extraction/metadata-provenance.cases.js";
import "./tests/extraction/coverage.cases.js";
import "./tests/extraction/text.cases.js";
import "./tests/extraction/serialization.cases.js";

afterEach(cleanupDocument);
