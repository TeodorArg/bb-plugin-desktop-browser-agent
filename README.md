# Desktop & Browser Agent for bb

[![bb: 0.39+](https://img.shields.io/badge/bb-0.39%2B-2563eb)](https://getbb.app)
[![License: MIT](https://img.shields.io/badge/license-MIT-15803d)](LICENSE)

A contributor-maintained fork of
[qwadrox/bb-plugin-desktop-browser-agent](https://github.com/qwadrox/bb-plugin-desktop-browser-agent)
for [bb](https://getbb.app) agents. It includes two components:

| Component | Version | Purpose and installation |
| --- | --- | --- |
| **Desktop & Browser Agent** plugin | **0.6.0** | Desktop/window tools through Cua Driver, routing and tool controls. [Install through bb](#install-the-plugin). |
| **Browser Bridge for bb** extension | **0.3.0** | Background-tab `browser_*` tools through a local bridge. [Download the unpacked ZIP](https://github.com/TeodorArg/bb-plugin-desktop-browser-agent/releases/download/v0.6.0/browser-bridge-for-bb-0.3.0-unpacked.zip). |

This independent fork is not affiliated with or endorsed by the bb team or
Cua AI. [v0.6.0](https://github.com/TeodorArg/bb-plugin-desktop-browser-agent/releases/tag/v0.6.0)
is the first GitHub release of this contributor-maintained fork.

> **Release downloads:** use the attached `browser-bridge-for-bb-0.3.0-unpacked.zip`
> and [SHA256SUMS](https://github.com/TeodorArg/bb-plugin-desktop-browser-agent/releases/download/v0.6.0/SHA256SUMS).
> The ZIP is ready to extract and load in Chrome. GitHub's automatic **Source code (zip)**
> contains repository source and requires a build.

## Features

- **Work in browser tabs.** Read outlines with element refs, click, type, fill
  forms, upload files, answer dialogs and take screenshots. Agent-created tabs
  go in a purple **Agent** group; **Pause agents** in the extension popup pauses
  page reads and actions.
- **Extract structured public page facts.** `browser_extract_page` returns
  SEO/social metadata, ordered headings, selected article/main/body text and
  image references, with provenance, field coverage and truncation details.
- **Choose tool access.** Configure routing per provider and enable individual
  Cua Driver tools. The extension and **Ask before sensitive actions** are off
  by default; code execution, app termination and recording tools also start off.

## Get started

Needs bb **0.39+**. The extension requires Chromium **116+**; its local bridge
supports **macOS and Linux**, with macOS tested and Linux setup untested. There
is no Windows bridge. Cua Driver setup and platform limits are in the
[reference](docs/REFERENCE.md#requirements).

### Install the plugin

For a new install matching this release, pin plugin **0.6.0**:

```sh
bb plugin install git:https://github.com/TeodorArg/bb-plugin-desktop-browser-agent@v0.6.0
```

Alternatively, choose the tracking `main` branch:

```sh
bb plugin install git:https://github.com/TeodorArg/bb-plugin-desktop-browser-agent@main
```

Choose one install source. The tag is pinned; the `main` installation tracks
compatible updates through `bb plugin update desktop-browser-agent`.

### Get or upgrade the extension

Download the [release ZIP](https://github.com/TeodorArg/bb-plugin-desktop-browser-agent/releases/download/v0.6.0/browser-bridge-for-bb-0.3.0-unpacked.zip)
and extract it to a stable folder with `manifest.json` directly inside. No
build is needed for this asset. For an existing unpacked installation, replace
the contents of its current loaded folder and click **Reload** on its Chrome
extension card. See the [step-by-step Chrome upgrade](browser-extension/README.md#upgrade-an-existing-unpacked-installation)
before changing the installation path.

### Local builds

Use a checkout of the same source ref with dependencies already installed,
Node.js 22.13+ on the 22.x line, and a compatible stable pnpm release.
The repository declares npm workspaces; a clean pnpm dependency setup has not
been verified. These rebuild commands use existing dependencies and suppress
pnpm's workspace conversion and automatic dependency installation:

```sh
pnpm --ignore-workspace --config.verifyDepsBeforeRun=false run build
PATH="$PWD/node_modules/.bin:$PATH" \
  pnpm --ignore-workspace --config.verifyDepsBeforeRun=false \
  --dir browser-extension run build
```

### Activate Browser Bridge

1. In bb, open **Settings > Plugins > Desktop & Browser Agent > Browser
   extension**. Enable **Offer browser_* tools (extension)** and select
   **Install bridge** for the machine running your thread.
2. Open `chrome://extensions`, `brave://extensions` or `edge://extensions`.
   For a first install, enable **Developer mode**, select **Load unpacked**,
   and choose the extracted release folder or a source build's
   `browser-extension/dist`. For an existing unpacked install, use the upgrade
   steps above. Disable any Web Store copy while using the fork build.
3. Check that bb's Browser extension card shows a connected browser. Under
   **Provider overrides**, route your intended provider to **Cua Driver**.
   Providers routed to their own tools or to **off** receive none of this
   plugin's tools, including `browser_*`.
4. Start a new provider session so the tools load, then ask the agent to read a
   page you authorize it to access.

For desktop automation, separately select **Install Cua Driver** in the
machine's settings panel. On macOS, grant Accessibility and Screen Recording
when prompted. Browser Bridge calls do not require Cua Driver.

For local plugin development, install the actual checkout with
`bb plugin install .` from its root. After local plugin changes, rebuild it
and run `bb plugin reload desktop-browser-agent`.

After extension changes, rebuild and reload the unpacked extension. Start a
new provider session for tool or instruction changes. Building alone does not
activate the extension.

### Read or extract a page

These are agent tool calls, not shell commands. Replace `123` with a tab ID
returned by `browser_tabs`; add `browser` when several browsers are connected.

```text
browser_tabs {}
browser_read {"tab_id":123}
browser_extract_page {"tab_id":123}
```

`browser_read` provides an interactive outline with `[eN]` refs and includes
same-origin frames. Use its `query`, `scope` and `offset` parameters to narrow or
continue a read. Browser tools cannot access browser settings pages or other
extensions' pages.

Use `browser_extract_page` only on authorized public pages. It reads the top
document, excludes frames and shadow roots, and returns at most **60,000 JSON
characters**, including at most **40,000 text characters**. It does not fetch
resources, navigate, return raw HTML or offer arbitrary script execution.
The extractor filters form values and regions it recognizes as private. These
heuristics cannot determine whether every page is public or guarantee removal
of all sensitive content. Check `status`, `coverage`, `truncated` and `errors`
before using results: an empty field alone does not prove absence. Optional
`requested_url` records caller provenance, not a verified redirect chain.
See the [extraction contract and limits](docs/REFERENCE.md#structured-public-page-facts).

Page content read by an agent may be sent to the AI provider configured in bb.
See [extension permissions and privacy](browser-extension/README.md#permissions)
and the [plugin safety model](docs/REFERENCE.md#permissions-and-safety).

For matching builds and activation, see the [extension guide](browser-extension/README.md).
The [extraction test guide](tests/extraction/README.md) covers behavior groups,
fixtures, run commands and evidence boundaries.

## License and attribution

[MIT](LICENSE). Based on the upstream plugin by Juan Bermudez,
Boros Máté and contributors; the original copyright notices are retained.
Cua Driver is a separate MIT-licensed runtime from Cua AI, Inc., installed
separately. See [third-party notices](NOTICE.md).
