# Browser Bridge for bb

[![Chromium engine: 116+](https://img.shields.io/badge/Chromium_engine-116%2B-2563eb)](static/manifest.json)
[![License: MIT](https://img.shields.io/badge/license-MIT-15803d)](../LICENSE)

An optional Chromium extension for the **Desktop & Browser Agent** plugin in
this contributor-maintained fork. It lets bb agents read and act in background
tabs while you keep browsing. The extension is unofficial and is not
affiliated with or endorsed by bb or Cua AI.

[Plugin setup](../README.md#get-started) | [Detailed reference](../docs/REFERENCE.md#browser-extension-optional) | [Extraction tests](../tests/extraction/README.md)

| Component | Version in [v0.6.0](https://github.com/TeodorArg/bb-plugin-desktop-browser-agent/releases/tag/v0.6.0) | Get it |
| --- | --- | --- |
| Desktop & Browser Agent plugin | **0.6.0** | [Matching plugin install](../README.md#install-the-plugin) |
| Browser Bridge for bb extension | **0.3.0** | [Built unpacked ZIP](https://github.com/TeodorArg/bb-plugin-desktop-browser-agent/releases/download/v0.6.0/browser-bridge-for-bb-0.3.0-unpacked.zip) |

## How it works

```text
bb agent -> plugin -> host worker -> local messaging bridge -> extension -> tab
```

The plugin offers the `browser_*` agent tools, selects the thread's machine
and applies routing and approval settings. Its **Install bridge** action
registers a native messaging host with detected browsers. The extension
connects to that host and uses `chrome.debugger` to read and operate tabs.
Cua Driver is a separate runtime for desktop/window tools; these extension
calls do not require it.

- **Browser support:** Chrome, Brave, Edge and Chromium, using Chromium engine 116+.
  The bridge supports macOS and Linux; macOS is tested, Linux setup is
  untested, and there is no Windows bridge.
- **Page interaction:** `browser_read` returns a text outline with `[eN]`
  element refs, including same-origin frames and open shadow roots. Actions
  report outline changes, dialogs, new tabs and file pickers. Agents can fill
  forms, upload files and capture screenshots as well as click and type.
- **Visible controls:** agent-created tabs go into a purple **Agent** group.
  The browser shows a debugging bar while attached; closing it pauses agents.
  **Pause agents** in the popup blocks page reads and actions until resumed.
  Tab listings and connection status remain available while paused.
- **Page restrictions:** new URL targets are limited to HTTP, HTTPS and
  `about:blank`. Browser settings and other extensions' pages are inaccessible.

## Matching fork builds

This fork adds `browser_extract_page`, backed by the extension's fixed
`extract_page` method. Use the plugin and extension from the same fork source
ref. A plugin build or update does not rebuild or activate an unpacked
extension in your browser.

Do not assume a Chrome Web Store copy or an older build implements this
method. Upstream's optional metadata on `browser_read` is a separate interface.
If a call returns `unknown_method`, check which extension build is connected
and follow the release download or source activation steps below. A version
label or a connected popup alone does not establish extraction support.

## Release download

Get `browser-bridge-for-bb-0.3.0-unpacked.zip` and
[SHA256SUMS](https://github.com/TeodorArg/bb-plugin-desktop-browser-agent/releases/download/v0.6.0/SHA256SUMS)
from the [v0.6.0 release](https://github.com/TeodorArg/bb-plugin-desktop-browser-agent/releases/tag/v0.6.0),
the first GitHub release of this contributor-maintained fork. This asset
contains the built extension; no Node.js setup or build is required to use it.
GitHub's automatic **Source code (zip)** is the repository source and requires
a build before its extension can be loaded.

Extract the asset into a stable folder, with `manifest.json` directly inside.
Its retained manifest key preserves ID `apeidchlabamkkpmahikoiingkhdcagf`, which
the native bridge accepts. Do not change that key. See
[Chrome's extension ID documentation](https://developer.chrome.com/docs/extensions/reference/manifest/key).

For a first install, open `chrome://extensions`, enable **Developer mode**,
choose **Load unpacked**, and select that folder. Then follow the plugin/bridge
activation steps below. Keep any Web Store copy disabled while using this fork.

### Upgrade an existing unpacked installation

1. Open `chrome://extensions` and find **Browser Bridge for bb**, ID
   `apeidchlabamkkpmahikoiingkhdcagf`. Keep the folder originally selected with
   **Load unpacked** as the installation path.
2. Download the new `-unpacked.zip` asset from the release and extract it
   separately.
3. Replace the contents of the existing loaded folder with the extracted
   files. Keep `manifest.json` at that folder's root, not inside a nested
   version folder. Retain the supplied manifest key.
4. Click **Reload** on the existing extension card. Confirm the displayed
   extension version is **0.3.0**.
5. Open its popup and check **Connected to bb**. Use the matching plugin
   **0.6.0** and check `browser_extract_page` on an authorized public page.

Replacing files in the same folder and reloading is the normal upgrade path;
it keeps the existing extension entry. See
[Chrome's loading and reloading guide](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world#reload-the-extension).

**Changing paths intentionally:** remove the old unpacked entry before using
**Load unpacked** for a different folder. The supplied key keeps the ID the
same; do not try to maintain two loaded locations for it. Removing the entry
clears local extension preferences, including pause/cursor settings. See
[Chrome's local storage behavior](https://developer.chrome.com/docs/extensions/reference/api/storage#storage-areas).

## Build and activate

The release ZIP needs no build. For a source checkout, work from the repository
root with dependencies already installed and use the same
Node.js and pnpm requirements as the [plugin's local builds](../README.md#local-builds).
The repository declares npm workspaces; a clean pnpm dependency setup has not
been verified. This existing-dependencies recipe builds the extension without
pnpm workspace conversion or automatic dependency installation:

```sh
PATH="$PWD/node_modules/.bin:$PATH" \
  pnpm --ignore-workspace --config.verifyDepsBeforeRun=false \
  --dir browser-extension run build
```

The output is `browser-extension/dist`, including the compiled service worker,
page helpers, popup and copied manifest/icons.

1. Set up the matching fork plugin using the [root guide](../README.md#install-the-plugin).
   In **Settings > Plugins > Desktop & Browser Agent > Browser extension**,
   enable **Offer browser_* tools (extension)** and select **Install bridge**
   on the machine running the thread.
2. Open `chrome://extensions`, `brave://extensions` or `edge://extensions`.
   Enable **Developer mode**, select **Load unpacked**, and choose this
   checkout's `browser-extension/dist`, or the extracted release folder for a
   first release install. Existing installations should use the upgrade steps
   above. Disable any Web Store copy while using the fork build. Its pinned ID
   is `apeidchlabamkkpmahikoiingkhdcagf`.
3. Confirm that the extension popup reports **Connected to bb** and the bb
   Browser extension card lists the browser. Route the intended provider to
   **Cua Driver** under **Provider overrides**; providers routed to their own
   tools or **off** receive none of this plugin's tools. Start a new provider
   session to load the tool set.
4. On an authorized public page, use `browser_tabs` to find its tab ID and
   call `browser_extract_page` to check that the loaded build handles extraction.

After extension source changes, rerun the build and reload the unpacked
extension on its extensions page. For a Git-installed plugin, use
`bb plugin update desktop-browser-agent` after changes reach its tracked ref.
For a plugin installed from the actual local checkout with `bb plugin install .`,
rebuild the plugin and run `bb plugin reload desktop-browser-agent`.
Start a new provider session for tool or instruction changes. These steps are
manual activation guidance; a successful build alone does not confirm them.

## Structured public-page extraction

These are agent tool calls. Replace `123` with a tab ID returned by
`browser_tabs`; add `browser` if several browsers are connected.

```text
browser_tabs {}
browser_read {"tab_id":123}
browser_extract_page {"tab_id":123}
```

Use extraction only on public pages you are authorized to inspect. It reads
the top document and selects an article, main region or body for visible text,
ordered headings and image references. It also returns SEO/social metadata,
capture time, sanitized URL provenance and field coverage. It excludes frames
and shadow roots. It does not navigate, fetch resources, return raw HTML,
cookies or storage, or accept arbitrary scripts. Images are URL/alt-text
references, not downloads. Optional `requested_url` records caller provenance,
not a verified redirect chain.

| Limit | Maximum |
| --- | ---: |
| Serialized JSON | 60,000 characters |
| Visible text | 40,000 characters |
| Individual text value / URL | 2,000 / 4,000 characters |
| Head nodes / body nodes | 500 / 20,000 |
| Headings | 200 |
| Images / social entries / hreflang entries | 100 each |

Check `status`, `coverage`, `truncated`, `redactions` and `errors` before using
results. Each field reports `present`, `not_present` or `unknown`, plus
`complete` and reasons. An empty field alone does not prove absence. A capture
can be partial because of loading, exclusions or limits; an incomplete privacy
scan fails closed. See the [full extraction contract](../docs/REFERENCE.md#structured-public-page-facts)
for field definitions, exclusions and scan bounds.

## Permissions

| Permission | Purpose |
| --- | --- |
| `debugger` | Read page state, deliver input, capture screenshots and answer dialogs in background tabs |
| `nativeMessaging` | Connect to the plugin's bridge on the browser's machine |
| `tabs`, `tabGroups` | List/open tabs and group agent-created tabs |
| `storage` | Save pause and cursor preferences |
| `alarms` | Reconnect to the bridge |
| `file:///*` host access | Attach local files to a page's file input; uploads require **Allow access to file URLs** in the extension's details |

The extension does not open or read `file://` pages. Upload paths are checked
on the thread's machine before being passed to the browser. Files attached to
a website are available to that website.

**Privacy.** Page text, tab titles/URLs and screenshots return through bb to
the requesting agent and may be sent to its configured AI provider. The native
host is registered for configured extension IDs, and socket permissions limit
local access to the same operating-system user.

Extraction filters form values and regions recognized as private, and
sanitizes URL credentials, fragments and sensitive parameters. These heuristics
cannot establish that every page is public or guarantee removal of all
sensitive content. They apply to extraction; other browser tools can read or
operate the authorized signed-in pages you give them. See the
[plugin safety model](../docs/REFERENCE.md#permissions-and-safety) for routing,
optional approvals and their limits.

## Testing and packaging

The [test guide](../tests/extraction/README.md) explains behavior groups, run
commands and what unit/browser checks establish. The
[fixtures and demo data index](../tests/extraction/fixtures/README.md) maps the
saved example pages to tests.

Browser tests use a throwaway Chromium profile, local fixture pages and a
temporary bridge. Their results cover the checked fixture flows; they do not
confirm activation in a personal browser profile, compatibility with every
site or Chrome Web Store publication.

After building, run `node browser-extension/scripts/package.mjs --unpacked`
from the repository root to create
`browser-extension/browser-bridge-for-bb-0.3.0-unpacked.zip`. The script uses
`zip`, places `manifest.json` at the archive root and retains the pinned key.
Without `--unpacked`, it creates the separate Store-oriented
`browser-bridge-for-bb-0.3.0.zip` with the key removed. Neither mode uploads or
activates the extension. Store listing assets are in
[store/LISTING.md](store/LISTING.md); the
[publication workflow](../.github/workflows/publish-extension.yml) requires
publisher configuration and credentials.

[MIT license](../LICENSE). See [third-party notices](../NOTICE.md) for upstream
attribution, the separate Cua Driver runtime and branding.
