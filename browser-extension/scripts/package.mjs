// Zips dist/ for the Chrome Web Store by default. --unpacked retains the
// pinned key for a downloadable archive loaded through Chrome's Load unpacked.
import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
let unpacked = false;
let output;
const args = process.argv.slice(2);
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--unpacked") unpacked = true;
  else if (args[i] === "--output" && args[i + 1] && !args[i + 1].startsWith("--")) output = resolve(args[++i]);
  else throw new Error("Usage: node scripts/package.mjs [--unpacked] [--output <zip-path>]");
}
const manifest = JSON.parse(readFileSync(join(root, "dist", "manifest.json"), "utf8"));
if (unpacked) {
  if (typeof manifest.key !== "string" || !manifest.key) throw new Error("Unpacked archives require the pinned manifest key");
} else delete manifest.key;
// The store rejects a longer description at upload.
if (manifest.description.length > 132) {
  console.error(`manifest description is ${manifest.description.length} characters; the Chrome Web Store allows 132`);
  process.exit(1);
}
const work = mkdtempSync(join(tmpdir(), "extension-"));
try {
  cpSync(join(root, "dist"), work, { recursive: true });
  writeFileSync(join(work, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);
  const out = output ?? join(root, `browser-bridge-for-bb-${manifest.version}${unpacked ? "-unpacked" : ""}.zip`);
  rmSync(out, { force: true });
  execFileSync("zip", ["-qr", out, "."], { cwd: work });
  console.log(out);
} finally {
  rmSync(work, { recursive: true, force: true });
}
