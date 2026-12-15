import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const fixtureDirectory = join(dirname(fileURLToPath(import.meta.url)), "..", "fixtures");

/** Unit lifecycle injection. This does not simulate a browser parser or network load. */
export function setReadyState(state: DocumentReadyState, target: Document = document): void {
  Object.defineProperty(target, "readyState", { value: state, configurable: true });
}

export function fixture(head: string, body: string): void {
  document.documentElement.removeAttribute("lang");
  document.head.innerHTML = head;
  document.body.innerHTML = body;
  setReadyState("complete");
  window.history.replaceState(null, "", "/article");
}

export function readFixture(name: string): string {
  return readFileSync(join(fixtureDirectory, name), "utf8");
}

/** Load named full HTML through the same head/body insertion used by the small cases. */
export function fixtureFile(name: string): void {
  const parsed = new DOMParser().parseFromString(readFixture(name), "text/html");
  fixture(parsed.head.innerHTML, parsed.body.innerHTML);
  if (parsed.documentElement.hasAttribute("lang")) document.documentElement.lang = parsed.documentElement.lang;
}

export function cleanupDocument(): void {
  document.head.innerHTML = "";
  document.body.innerHTML = "";
  document.documentElement.removeAttribute("lang");
  setReadyState("complete");
}
