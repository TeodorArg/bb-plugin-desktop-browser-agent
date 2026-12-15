# Changelog

## Unreleased

## 0.6.0 - 2026-12-15

[![bb: 0.39+](https://img.shields.io/badge/bb-0.39%2B-2563eb)](https://getbb.app)
[![License: MIT](https://img.shields.io/badge/license-MIT-15803d)](https://github.com/TeodorArg/bb-plugin-desktop-browser-agent/blob/v0.6.0/LICENSE)

The first GitHub release of this contributor-maintained fork packages structured
public-page extraction, its text/privacy/coverage corrections, and a built
extension for manual Chrome installation. It builds on
[qwadrox/bb-plugin-desktop-browser-agent](https://github.com/qwadrox/bb-plugin-desktop-browser-agent)
and retains the original MIT copyright notices.

| Component | Version | Distribution |
| --- | --- | --- |
| Desktop & Browser Agent plugin | **0.6.0** | Install from the Git tag through bb |
| Browser Bridge for bb extension | **0.3.0** | [browser-bridge-for-bb-0.3.0-unpacked.zip](https://github.com/TeodorArg/bb-plugin-desktop-browser-agent/releases/download/v0.6.0/browser-bridge-for-bb-0.3.0-unpacked.zip) |

Download [SHA256SUMS](https://github.com/TeodorArg/bb-plugin-desktop-browser-agent/releases/download/v0.6.0/SHA256SUMS)
alongside the extension archive. The attached `-unpacked.zip` contains built
files with `manifest.json` at its root and the pinned key retained. GitHub's
automatic **Source code (zip)** is repository source and requires a build;
it is not the ready-to-load extension asset.

### Included in this fork release

- `browser_extract_page`: fixed, read-only public DOM facts as JSON, including
  SEO/social metadata, ordered headings, selected article/main/body text and
  image references, with provenance and per-field coverage.
- Corrections to text boundaries, marked-private metadata handling, URL-secret
  redaction and coverage for loading content. Ordinary public control values
  do not become global redaction terms merely because they are form values.
- [Grouped extraction tests and fixture guides](https://github.com/TeodorArg/bb-plugin-desktop-browser-agent/blob/v0.6.0/tests/extraction/README.md)
  distinguish unit, serialized-collector and disposable-browser checks.

### Install the matching plugin

For a new plugin install pinned to **0.6.0**:

```sh
bb plugin install git:https://github.com/TeodorArg/bb-plugin-desktop-browser-agent@v0.6.0
```

The tag is pinned. `@main` is a tracking alternative that can differ from this
release; `bb plugin update desktop-browser-agent` applies compatible tracking
updates. A plugin installed from a local checkout uses that checkout's rebuild
and reload flow. See the [plugin setup guide](https://github.com/TeodorArg/bb-plugin-desktop-browser-agent/blob/v0.6.0/README.md#get-started).

### Install or upgrade in Chrome

1. Download the attached `browser-bridge-for-bb-0.3.0-unpacked.zip` and extract
   it. No Node.js setup or build is needed for this asset.
2. For an existing unpacked installation, replace the contents of its **same
   loaded folder**, keeping `manifest.json` directly inside and the supplied
   key intact. Click **Reload** on the existing Chrome extension card.
   For a first install, enable **Developer mode** at `chrome://extensions`,
   choose **Load unpacked**, and select the extracted folder.
3. Confirm version **0.3.0** on the Chrome extension card and **Connected to bb**
   in its popup.
   Use matching plugin **0.6.0**, set up the bridge/routing and check extraction
   on an authorized public page using the [extension guide](https://github.com/TeodorArg/bb-plugin-desktop-browser-agent/blob/v0.6.0/browser-extension/README.md#release-download).

The ZIP preserves ID `apeidchlabamkkpmahikoiingkhdcagf`. Same-folder replacement
and Reload are the normal upgrade path. If intentionally changing folders,
follow the guide's [path-change instructions](https://github.com/TeodorArg/bb-plugin-desktop-browser-agent/blob/v0.6.0/browser-extension/README.md#upgrade-an-existing-unpacked-installation)
to avoid conflicting locations for that ID; removing an entry clears its local
preferences. Plugin and extension updates are separate. Keep a Web Store copy
disabled while using this fork; no custom-method availability is claimed for it.

### Scope and limits

- Requires bb **0.39+** and Chromium engine **116+**. The bridge supports macOS
  and Linux; macOS is tested, Linux setup remains untested, and there is no
  Windows bridge. Cua Driver is installed separately for desktop/window tools;
  extension calls do not require it.
- Extraction covers the top document, excluding frames and shadow roots, with
  at most **60,000 JSON characters** and **40,000 visible-text characters**.
  It does not navigate, fetch resources, return raw HTML or accept arbitrary
  scripts. Inspect `status`, `coverage`, `truncated`, `redactions` and `errors`:
  an empty field alone does not prove absence.
- Privacy filters exclude form values and recognized private regions and
  sanitize URL credentials, fragments and sensitive parameters. They cannot
  determine whether every page is public or guarantee removal of all sensitive
  content. Page data read by an agent may reach its configured AI provider.
- Extension access and **Ask before sensitive actions** are off by default.
  Source rebuild instructions require existing dependencies; clean pnpm setup
  remains unverified. Disposable-browser checks do not confirm activation in a
  personal browser profile or compatibility with every site.

See the [extraction contract](https://github.com/TeodorArg/bb-plugin-desktop-browser-agent/blob/v0.6.0/docs/REFERENCE.md#structured-public-page-facts)
for field definitions, limits and coverage semantics.

### Attribution and license

[MIT license](https://github.com/TeodorArg/bb-plugin-desktop-browser-agent/blob/v0.6.0/LICENSE).
Upstream plugin credit and third-party terms are retained in
[NOTICE.md](https://github.com/TeodorArg/bb-plugin-desktop-browser-agent/blob/v0.6.0/NOTICE.md).
Cua Driver is a separate runtime from Cua AI, Inc.; its binaries are not bundled.
This fork is not affiliated with or endorsed by the bb team or Cua AI.

## 0.5.9 - 2026-12-07

- **Tested with Cua Driver 0.73.3.** Installs and updates now target 0.73.3.
  Among its fixes: `list_windows` without a pid also lists macOS modal panels
  (alerts, open and save panels), `set_value` on a native text field reaches
  the app, a press that closes its own window is no longer reported as
  failed, web content that does not advertise AXPress can be clicked, apps
  launch with the user's environment, and `get_window_state` no longer hangs
  on the macOS capture consent read.
- **Brave attaches like Chrome and Edge.** With **Signed-in browser
  profiles** on, `cua_browser_prepare` attaches to a signed-in Brave window
  (Cua Driver 0.70.0 or later). Agents are no longer told that Brave refuses.
- New options on existing tools: `cua_get_browser_state` can return only a
  screenshot (`include_snapshot: false`), as JPEG, scaled down
  (`max_image_dimension`) or cropped (`screenshot_clip`);
  `cua_browser_download` takes `timeout_ms` for long downloads;
  `cua_type_text` takes `literal`; and `cua_type_text` and `cua_press_key`
  take `locked_input`, which sends keys while the screen is locked.
  `cua_get_window_state` with `query` now caps matching rows, not walked nodes.
- A desktop-coordinate `cua_scroll` refuses an explicit
  `delivery_mode: "background"`, since it always uses the real pointer.

## 0.5.8 - 2026-11-30

- **Tested with Cua Driver 0.69.0.** Installs and updates now target 0.69.0.
  Among its fixes: a background click on a macOS text field focuses it
  instead of pressing it, Windows sends background keys to the exact control,
  the browser's remote-debugging prompt keeps getting answered while a
  connection is pending, and the macOS fallback for `page` `query_dom`
  refuses selectors it cannot apply instead of returning every element.
- Window reads in the `elements` format now include a link's `url`.
- Its new `set_agent_cursor_badge`, which shows or hides the session label
  under the agent cursor, is reachable through `cua_call` like the other
  cursor settings. Through `set_config`, which stays off by default, the
  driver can also save default `get_window_state` `max_elements` and
  `max_depth` values.
- The agent skill no longer covers `ui_tree_revision`; the driver's own
  tool descriptions do, which keeps the skill to what everyday tasks need.

## 0.5.7 - 2026-11-24

- **Tested with Cua Driver 0.61.2.** Installs and updates now target 0.61.2.
  Among its fixes: background pixel clicks on macOS web content land at the
  given x,y, element scrolls aim at the part inside the window, and
  `type_text` refuses to send keys to a target that cannot hold keyboard
  focus (`target_focus_unconfirmed`) instead of typing elsewhere.
- Reads of a window now return a `ui_tree_revision`. The action tools
  (`click`, `double_click`, `right_click`, `drag`, `scroll`, `type_text`,
  `press_key`, `hotkey`, `set_value`) take it as an optional argument and
  refuse with `stale_revision`, before any input, when a later read saw the
  window change. The agent skill says when to pass it.

## 0.5.6 - 2026-11-23

- **Tested with Cua Driver 0.59.5.** Installs and updates now target 0.59.5.
  Among its fixes: Chrome page content reads on the first try on macOS,
  `browser_type` presses a real Enter for a trailing newline, macOS clicks on
  controls behind an attached sheet are refused instead of landing in the
  wrong place, and `list_windows` finds an app by its English name on any
  system language.
- `click` can now run an element's own custom accessibility actions (the
  names an element publishes as `custom_actions`) through `action`.
- Its new `agent_display` creates a virtual display that agents can move
  windows to, off your screen. It is off by default, because it changes this
  Mac's display arrangement and hides the windows it holds from you. When
  you expose it, it asks first while **Ask before sensitive actions** is on.

## 0.5.5 - 2026-11-19

- **Tested with Cua Driver 0.54.0.** Installs and updates now target 0.54.0.
  Among its fixes, the macOS driver service now exits when an update
  replaces its app instead of running on as the old version.
- Its new `browser_motion_policy` (reduced-motion emulation for a
  driver-owned tab) is reachable through `cua_call`.
- `page` is now read-only in the driver (page text and DOM queries; the
  JavaScript and page actions were removed), so it is reachable through
  `cua_call` instead of off. It is the only reader for Safari and Firefox
  pages.
- `escalate_session` and `get_session_state` are gone from the driver and
  from the plugin.

## 0.5.4 - 2026-10-26

- **Desktop tools work again when the driver service is stopped.** With
  the service stopped, Cua Driver cannot read its macOS permissions, and
  every desktop tool was refused as "setup is required" even when the
  permissions were granted. Unconfirmed permissions no longer block a call:
  the call starts the service, and a permission that is really missing still
  comes back with the setup link.

## 0.5.3 - 2026-10-20

- **Release notes on GitHub.** Each version's GitHub release shows its
  section of this changelog.
- **Driver updates are easy to spot.** After a plugin update, a machine
  whose Cua Driver is older than the tested one no longer reads Ready on the
  settings page: its row says **Update available**, opens by itself, and
  offers **Update to tested vX…**.

## 0.5.2 - 2026-10-20

- **Tested with Cua Driver 0.37.0.** Installs and updates now target 0.37.0.
  Its new `browser_select` is the dedicated tool `cua_browser_select`: it
  chooses an option of a native `<select>` by label or value without
  opening the popup. Its new `get_guide`, the driver's own guidance by topic,
  is reachable through `cua_call`.

## 0.5.1 - 2026-10-20

- **Honest platform support.** The README, the reference and the new
  `PLUGIN_OVERVIEW.md` say the plugin is tested on macOS 14+; Windows and
  Linux are supported by Cua Driver but not yet tested with it.
- **Sharper browser screenshots.** `browser_screenshot` shows the viewport
  at its CSS size instead of at most 1280 px wide, which on a Retina screen
  had shrunk text below its real size and blurred it. The browser scales the
  picture while drawing it, so it is no longer compressed twice. With `ref`
  it shows a single element at the screen's full resolution, for small
  print. Needs Browser Bridge for bb 0.2.1.

## 0.5.0 - 2026-10-19

- **A more careful skill.** Agents prefer a CLI, an API or a connector to
  the GUI, choose a window by title, wait with `wait_for` or `expect`
  instead of fixed delays, and treat a task as done only when the result
  shows in a fresh read. Multi-line text goes into chat composers with
  `set_value`, since a typed newline can send the message. They ask before
  installing software, changing system settings, granting account access,
  creating keys or typing personal data into a form, and hand CAPTCHAs,
  browser safety warnings and the last step of a password change to the
  user. Signing in on the site or app the user sent them to is now part of
  the task; other sign-ins still wait for the user. New app notes for
  Slack, Notion, Numbers, Music, Spotify, Clock and iPhone Mirroring.
- **No more flickering windows from foreground retries.** Agents are told,
  in their instructions and the skill, to stay in the background and to use
  `delivery_mode: "foreground"` only after the user agreed: it brings the
  window to the front on every action. The driver's "retry with foreground"
  hint no longer reads as the next step, a tree cut off by `timeout_ms` is
  read again with a longer budget, and the iOS Simulator is driven with
  `axe` and `xcrun simctl` rather than through its window.
- **Agents see the plugin's name.** Their instructions open with "Desktop &
  Browser Agent", the skill is now `desktop-browser-agent` (was
  `cua-computer-use`), and `bb cua` and the package description use the name
  too.
- **New plugin id `desktop-browser-agent`** (was `computer-use`), matching the
  name, and the repository is now
  `github.com/qwadrox/bb-plugin-desktop-browser-agent`. bb treats it as a new
  plugin: remove `computer-use`, install this one, and set its settings again.
  Settings live at `/settings/plugins/desktop-browser-agent`. The description
  now says "computer use" and mentions the Chrome extension, so marketplace
  searches find it.
- **Smoother browser extension for agents.** Every `browser_*` action now
  answers in plain text with the element it acted on, what it changed in the
  page outline (or the new page's outline after a navigation), and the page's
  URL, so agents read again much less. Refs stay with their element across
  reads and actions while it is unchanged, and are never reused for another
  element in the tab. Actions report alert, confirm and prompt dialogs, which
  the new `browser_dialog` answers (calls on a frozen tab no longer hang),
  tabs a link opened (kept in the background and in the Agent group), and a
  file picker a click opened, which is held back and filled by
  `browser_upload`. New `browser_hover` and `browser_fill` (a whole form in one
  call), and `wait_for` on reads and actions. `browser_read` reads same-site
  frames, takes `scope` (main region, open dialog, or a ref) and a ref as
  `query`, and explains an empty page. Screenshots are at most 1280 px wide. A
  tab showing another extension's popup answers `blocked_by_extension`, and
  browser pages `restricted_page`, pointing agents to the window tools.
- **Agent text from the driver is shorter and clearer.** Structured content
  that repeats a result's text is left out. Shortened parameter descriptions
  no longer stop at "e.g." or after a two-word sentence such as "Default
  false.". `cua_run_steps` shows an example call. A browser's own permission
  prompt (such as Chrome's "Allow remote debugging?") is no longer reported as
  a missing macOS permission. Agents are told that `cua_browser_*` cannot
  attach to Brave, and the skill opens with which tools fit which task.
- **Uploads through the browser extension.** A new `browser_upload` tool
  attaches files from this machine to a page's file input, in Brave, Chrome,
  Edge or Chromium and in background tabs, without a file picker or drag and
  drop. `browser_read` now lists file inputs, the hidden one behind a dropzone
  included, with what they accept and the files they hold. The extension
  (v0.2.0) asks for `file:///*` access so its **Allow access to file URLs**
  switch appears; a Web Store install needs that switch turned on once, and
  the agent's error links to it. With **Ask before sensitive actions** on,
  each upload asks with its paths. An extension too old for a tool now says
  to update it.
- **Clearer wording in agent messages, approval cards and `bb cua browser`.**
  Refusals name the **Agent tools** card and the **Offer `browser_*` tools
  (extension)** switch. Approval cards no longer repeat the tool name in their
  text, and an extension approval is titled "Allow agents in your browser?"
  and says it covers every `browser_*` tool in the thread. Activity rows read
  "the browser" throughout, and extension scrolling reads "Scrolling the page".
  `bb cua browser` says "set up" and "not supported on this system", prints the
  Web Store id and the unpacked build id on separate lines, and shows the
  extension version as `v0.1.1`. A missing bridge tells the agent to press
  **Install bridge** in the **Browser extension** card.
- **Settings page:** tools in a group that is off (browser window or clipboard
  tools) can't be changed in **Agent tools** until the group is on. **Provider's
  own** is disabled for providers without their own computer use. The
  **Browser extension** card shows setup steps only while setup is incomplete,
  and no longer repeats the connected browser.
- **New look, closer to bb's own.** The icon is the agent's cursor with a
  small "bb" name tag, the way shared apps label each person's cursor. The
  plugin icon draws it in one colour; the Browser Bridge for bb extension
  shows a muted violet cursor and a white tag on a dark graphite tile. The
  extension's popup uses bb's neutral greys, follows the system's light or
  dark mode, and shows **Show the agent's cursor** as a switch. The agent's
  cursor in the page is muted violet instead of bright purple. The store has
  two re-rendered screenshots, the second showing the cursor on a form.
- **The two browser tool sets are told apart.** The **Browser tools** setting
  is now **Browser window tools (Cua Driver)**: its `cua_browser_*` tools work
  in a Chrome, Edge, Brave or Electron window without an extension. The
  extension's switch reads **Offer `browser_*` tools (extension)**, and its
  card says why the extension is the better choice for web pages: agents use
  the browser you are signed in to, in any tab, without extra grants or
  bringing it to the front, and **Pause agents** in the toolbar stops them.
- **The Browser extension card comes third** in the settings page, right after
  the routing cards and before Agent tools.
- **Provider overrides say less twice.** The collapsed row names the providers
  with their own routing instead of repeating the card title, a row shows its
  result only while it follows the mode, and "Harness-native" is now
  "Provider's own", matching **Prefer provider tools**.
- **The settings page notices a closed driver connection.** It updates when a
  machine's driver connection closes on idle timeout, after a grant change or
  update, or on a disconnect request.
- **Session labels keep the thread part** when the session prefix is very long.
- **The browser extension shows where an agent works.** A purple cursor
  glides to each click, field and option in the tab, ripples on a click and
  fades when the agent goes idle. It stays out of the agent's page outlines
  and screenshots. **Show the agent's cursor** in the extension's popup turns
  it off.
- **Browser extension fixes.** It acts on elements inside shadow DOM, recovers
  after a pause instead of failing with "not attached", and accepts lowercase
  key names such as `arrowdown`. Its package no longer ships a `.DS_Store`.

## 0.4.1 - 2026-10-16

- **The plugin icon shows up.** bb draws plugin icons as a mask in the theme
  colour, so the 0.4.0 icon (a filled purple square) appeared as a blank
  tile. It is now a single-colour glyph.

## 0.4.0 - 2026-10-16

- **New name and icon: Desktop & Browser Agent.** The plugin is listed in
  the bb store apart from the older Computer Use plugin, so it needs its
  own name. The id stays `computer-use`, so installs, settings
  and the `/settings/plugins/computer-use` link keep working. The new icon is
  original artwork and replaces the one derived from Cua's logo.

- **Optional browser extension.** Browser Bridge for bb
  (`browser-extension/`, Chromium MV3) lets agents work in the tabs of your own browser
  in Brave, Chrome, Edge or Chromium, in background tabs, through the
  browser's debugger API, so Brave no longer needs Cua Driver's
  remote-debugging attach. Off by default: turn it on in the new **Browser
  extension** card (or `bb cua browser on`), install the native messaging
  bridge there (`bb cua browser install`), and add the extension from the
  [Chrome Web Store](https://chromewebstore.google.com/detail/aaidacbpcgjigclcoffjlcpnkmpnpgcc)
  (or load a local build unpacked; the bridge accepts both ids). New versions
  are published by the `publish-extension` workflow on an `extension-v*` tag.
  Adds the `browser_*` tools (tabs, open, read, click, type, select, key,
  scroll, navigate, screenshot, close). Agents may use any tab; tabs they
  open go into a purple **Agent** group. The toolbar popup pauses agents,
  and so does closing the debugging bar. With **Ask before sensitive actions** on, the first call in a
  thread asks.

- **Ask before sensitive actions** (setting, off by default). When on, reading
  clipboard text, writing the clipboard, whole-screen capture, file uploads
  and downloads, attaching to a signed-in browser, and the code, kill,
  recording, extension and configuration tools wait for the user's approval
  in the thread: allow once, allow for the thread, or don't allow. Built on
  `bb.ui.requestInput` with an `approve-tool` pending-interaction card; the
  Agent tools list marks these tools "asks first".
- **Routing mode appears once.** It was a declared setting, so bb's
  Configuration form showed a second `Routing mode` select above the plugin's
  own card. The mode now lives in plugin storage; set it in the Routing mode
  card or with `bb cua mode`. A mode saved by 0.3.0 carries over.
  `bb plugin config computer-use set mode …` no longer applies.
- **Browser refusals are no longer reported as missing permissions.** A
  refusal that mentioned the accessibility tree was turned into "blocked by a
  system permission" and cut short, hiding the driver's next step. Only
  macOS privacy failures (`permissions_pending`, `tcc_*`, "not granted") get
  the permission guidance now.
- **Work alongside the user in the browser.** The skill now attaches to a
  signed-in browser once with `delivery_mode: "foreground"` when a background
  attach is refused, then works in its own tab by `tab_id` while the user
  keeps using other tabs, instead of falling back to window tools that only
  see the tab that is showing.

## 0.3.0

Released as **Computer Use** (plugin id
`computer-use`). Tested against Cua Driver 0.36.0 on macOS, with live reads of
Outlook, Teams and a Brave window.

- **Each machine's own tools.** The plugin reads the driver's `tools/list` on
  every machine, caches it, and registers tools that a newer driver adds,
  without a plugin release. The tested 0.36.0 catalog (60 tools, including
  `run_steps`) is the fallback before a machine has been read.
- **Exposure policy.** Every driver tool is a dedicated `cua_*` tool,
  reachable only through `cua_call`, or off. Code execution, `kill_app`,
  recording, driver configuration and extension installs start off; an
  unreviewed tool is reachable through `cua_call` only if the driver marks it
  read-only. `cua_call` obeys the policy instead of bypassing it. New
  **Agent tools** settings card, `bb cua expose`, and `bb cua tools`. The
  **Passthrough tools** setting is gone.
- **Drift report.** `bb cua status`, `bb cua drift`, the machine checklist,
  and a line in agent instructions name the tools that differ from the tested
  driver.
- **Pinned, checksum-verified installs.** Install and update target the tested
  release by default. The host downloads that release's installer files from
  GitHub and runs them only if each matches a sha256 recorded in
  `src/driver-installer.json`. The newest release stays available as an
  explicit, untested choice (`--latest`).
- **CI.** `driver-drift` checks daily for a new Cua Driver release on Linux;
  for one, a macOS job verifies the binary's checksum and Sigstore signature,
  regenerates the snapshot and checksums, runs the tests, and opens a PR. `ci`
  pins actions by commit and checks the recorded installer checksums.
- **Skill.** Rewritten from the upstream 0.36 skill pack: narrow reads,
  `run_steps` with `observe`, `since: "latest"`, verification at checkpoints,
  what to do when a tool is off, and when to stop and ask.
- `bb cua call --json` replaces image data with its size so large screenshots
  fit bb's CLI output limit.

## 0.2.0 (never tagged)

Validated live against Cua Driver 0.28.2 on macOS.

- Tool schemas now come from Cua Driver itself (`npm run sync:schemas`), and
  arguments are forwarded untouched. The hand-written 0.1.0 schemas had
  drifted: they rejected the valid `scroll` `by: "line"` and `"page"`, and
  silently dropped newer parameters such as `click` `target` and `from_zoom`,
  `browser_prepare` `profile` and `strategy`, and `launch_app`
  `creates_new_application_instance`.
- A machine whose driver version differs from the bundled snapshot advertises
  its own `tools/list` to agents.
- New tools: `cua_browser_download`, `cua_browser_set_input_files`,
  `cua_get_accessibility_tree`.
- Sessions: a dropped driver connection ends every session it carried, and
  Cua Driver refuses a reused label ("session … has ended"). The plugin now
  forgets a machine's session labels when its connection drops and retries a
  refused call once with a fresh label.
- **Signed-in browser profiles** setting: restarts the driver service with
  `--grant existing-profile` on macOS when on; refuses existing-profile
  attaches when off. (`cua-driver mcp --grant` is refused while a daemon
  listens, so the grant belongs to the service.)
- Update awareness: status reports the newest release, the machine checklist
  offers **Update to vX…**, and `bb cua update --yes` stops the driver before
  running the installer so the new binary is the one that restarts.
- The skill covers 0.28 browser behavior: `input_route: "dom_event"` for
  background clicks on macOS, refusals returned as ordinary results, and
  approved download folders.
- `live.test.ts` (`npm run test:live`) drives Calculator and an attached Chrome
  through the plugin's own server and host code.

## 0.1.0 - 2026-09-04

- First release: 30 `cua_*` agent tools, `cua-computer-use` skill, per-provider
  routing (`prefer-native`, `cua-everywhere`, `off` plus overrides), driver
  readiness per machine, `bb cua` CLI, multi-machine execution through the bb
  host daemon and one persistent `cua-driver mcp` session per machine.
- Opt-in installer and macOS permission request from the settings page and
  the CLI (`bb cua install --yes`, `bb cua grant`); never runs without an
  explicit confirmation.
- Settings use separate cards for routing, provider overrides, machines, and
  Cua attribution. Secondary lists and commands are collapsible, and row
  details sit behind a hover `?` tooltip so every row stays on one line. The
  tool list is available from `bb cua tools`.
- The installer runs in a reopenable progress dialog with phase estimates,
  status animation, retry states, and expandable terminal output.
- Machine setup is now an expandable checklist with install, service, and
  macOS permission state, including direct-capture guidance. Tool calls preflight
  readiness and link permission failures directly back to the settings panel.
- Resuming an idle thread now starts a fresh Cua session label instead of
  reusing the ended label from the previous turn.
- The user-facing plugin name is **Computer Use**; Cua Driver and Cua AI remain
  credited and linked in the listing, settings, README, and notice.
