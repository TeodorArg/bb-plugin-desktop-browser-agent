# Desktop & Browser Agent for bb

A contributor-maintained fork of
[qwadrox/bb-plugin-desktop-browser-agent](https://github.com/qwadrox/bb-plugin-desktop-browser-agent)
for [bb](https://getbb.app) agents. It includes two components:

| Component | What it does |
| --- | --- |
| **Desktop & Browser Agent** plugin | Connects bb agents to Cua Driver for desktop apps and browser windows, with per-provider routing and tool controls. |
| **Browser Bridge for bb** extension | Connects Chrome, Brave, Edge or Chromium tabs to the plugin through a local messaging bridge. Offers `browser_*` tools for background tab work. |

This independent fork is not affiliated with or endorsed by the bb team or
Cua AI. Use the unpacked build below for this fork's extension changes.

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

Install this fork from `main`:

```sh
bb plugin install git:https://github.com/TeodorArg/bb-plugin-desktop-browser-agent@main
```

For this Git installation, apply compatible changes published to `main` with
`bb plugin update desktop-browser-agent`.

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
   Enable **Developer mode**, select **Load unpacked**, and choose this
   checkout's `browser-extension/dist`. Disable any Web Store copy while using
   the unpacked build.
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
