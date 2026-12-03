<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/hero-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="../assets/hero-light.svg">
  <img alt="dsh-beautify — Visual &amp; Interaction Polish for DeepSeek Harness" src="../assets/hero-dark.svg" width="100%">
</picture>

<br>

[简体中文](../../README.md) &nbsp;·&nbsp; **English** &nbsp;·&nbsp; [繁體中文](./README.zh-TW.md) &nbsp;·&nbsp; [日本語](./README.ja.md)

<br>

[![Version](https://img.shields.io/badge/version-0.12.0-4f8dff?style=flat-square&labelColor=18181b)](../../CHANGELOG.md)
[![CI](https://github.com/basic049/dsh-beautify-prism/actions/workflows/ci.yml/badge.svg)](https://github.com/basic049/dsh-beautify-prism/actions/workflows/ci.yml)
[![Dependencies](https://img.shields.io/badge/dependencies-0-4ade80?style=flat-square&labelColor=18181b)](../../package.json)
[![License](https://img.shields.io/badge/license-MIT-a1a1aa?style=flat-square&labelColor=18181b)](../../LICENSE)

<p>
  Zero-dependency visual and interaction polish plugin for the <strong>DeepSeek Harness (dsh) Web GUI</strong>.<br>
  All 29 modules support independent toggling, hot-reload, and zero-residue teardown (<code>env.teardown()</code>) without breaking host routing or semantics.
</p>

<p>
  <a href="#quick-start">Quick Start</a> &nbsp;·&nbsp;
  <a href="#highlights">Highlights</a> &nbsp;·&nbsp;
  <a href="#module-reference">Module Reference</a> &nbsp;·&nbsp;
  <a href="#architecture">Architecture</a> &nbsp;·&nbsp;
  <a href="#local-development">Local Development</a>
</p>

</div>

---

## Highlights

<table>
  <tr>
    <td width="50%" valign="top">
      <strong>Dual Surface System &amp; Native Settings</strong><br>
      <sub>Ships with <strong>Obsidian</strong> (<code>#0E0E11</code>), <strong>Porcelain</strong>, and <strong>Host</strong> themes plus a dedicated sidebar <strong>Beautify</strong> panel (<code>Ctrl + Alt + B</code>) that unifies host General Settings for appearance, typography, workflow steps, and performance.</sub>
    </td>
    <td width="50%" valign="top">
      <strong>Composer Workbench &amp; Smooth Caret</strong><br>
      <sub>Prism-lit composer surface, zero-flicker bottom toolbar layout, unified model and permission capsule, IME-safe smooth caret, soft text fade-in, and a continuous drag reasoning slider (<code>effort-slider</code>).</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>Interruptible Continuity Motion</strong><br>
      <sub>GPU-only transforms and opacity across real-height workflow accordions, trigger-anchored menus with ghost exit, session and view transitions, scroll edge masks, and full <code>prefers-reduced-motion</code> support.</sub>
    </td>
    <td width="50%" valign="top">
      <strong>IDE-Grade File &amp; Diff Navigation</strong><br>
      <sub>Inline file chips with 25+ language SVG icons, inline-preview-first clicks, clickable path breadcrumbs with keyboard-searchable directory picker, diff polish, and clipboard-safe code line numbers.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>Command Palette &amp; Selection Bar</strong><br>
      <sub>Press <code>Ctrl + K</code> to open Omni for fast feature toggles, motion tiers, and 6 accent palettes. Text selection surfaces a lightweight Quote / Copy / Explain bar or Markdown formatting bar in the composer.</sub>
    </td>
    <td width="50%" valign="top">
      <strong>Long-Chat Performance &amp; Isolated Quota</strong><br>
      <sub>Uses <code>content-visibility: auto</code> for off-screen rendering skips and incremental DOM observation. Host-side routes keep API keys on disk while serving DeepSeek and OpenAI-compatible balance plus UTC+8 off-peak windows.</sub>
    </td>
  </tr>
</table>

---

## Quick Start

Open **Plugins → Add Plugin** in DeepSeek Harness and enter any of the following targets:

| Channel | Target | Best For |
| --- | --- | --- |
| **GitHub Direct** (Recommended) | `github:basic049/dsh-beautify-prism` | Install directly without cloning |
| **Pinned Tag** | `https://github.com/basic049/dsh-beautify-prism.git#v0.12.0` | Pin to a specific release |
| **npm Registry** (Once published) | `dsh-beautify-prism` | One-click install & version updates |

<details>
<summary>CLI / Local Development Install &amp; Uninstall</summary>

```powershell
# Install from GitHub (non-desktop profiles)
dsh plugin --profile web add github:basic049/dsh-beautify-prism

# Or link a local clone for development
git clone https://github.com/basic049/dsh-beautify-prism.git
plugin_manager install_bundle target: link:<path-to-dsh-beautify>

# Uninstall
plugin_manager remove_bundle target: dsh-beautify-prism
```

</details>

### Shortcuts & Console API

| Shortcut / API | Action |
| --- | --- |
| `Ctrl + Alt + B` (macOS: `Cmd + Alt + B`) | Open or toggle the **Beautify** settings panel |
| `Ctrl + K` (macOS: `Cmd + K`) | Open the **Omni** command palette |
| `__dshBeautify.features()` | List all 29 modules and their current enabled state |
| `__dshBeautify.setFeature('caret-trail', true)` | Toggle a single module at runtime |
| `__dshBeautify.set('motion', 'balanced')` | Set motion tier: `off` \| `subtle` \| `balanced` \| `ultra` |
| `__dshBeautify.set('colorScheme', 'obsidian')` | Set color scheme: `obsidian` \| `porcelain` \| `host` |
| `__dshBeautify.reset()` | Restore all default settings |

---

## Module Reference

Every module can be toggled independently in **Beautify** settings or from the browser console, releasing all injected styles and DOM nodes on teardown.

<details open>
<summary><strong>1. Theme &amp; Host General Settings Takeover</strong></summary>

| Module | Description | Default |
| --- | --- | --- |
| `theme-scheme` | **Obsidian** (`#0E0E11` / `#09090B`), **Porcelain**, and **Host** color schemes | On |
| General Settings Takeover | Unifies host appearance, body/code/terminal font sizing, workflow step display, collapse behavior, code workspace view, link handling, and performance metrics | On |
| `hud` | Dedicated sidebar **Beautify** panel (`Ctrl + Alt + B`) with 6 accent palettes, 4 motion tiers, and glass surface sliders | On |

</details>

<details>
<summary><strong>2. Shell, Lighting &amp; Studio Home</strong></summary>

| Module | Description | Default |
| --- | --- | --- |
| `agy-shell` | Refactored composer surface, frame-0 CSS toolbar ordering, unified model/permission capsule, and compact telemetry strip | On |
| `prism-lighting` | `1px` top composer specular highlight, subtle hover halo, and card edge sheen | On |
| `home-hero` | Clean new-session Studio backdrop with restrained ambient lighting and entrance motion | On |
| `sidebar-compact` | Compact session list rhythm, damped hover feedback, and subtle active indicator bar | On |

</details>

<details>
<summary><strong>3. Input, Smooth Caret &amp; Global Interaction</strong></summary>

| Module | Description | Default |
| --- | --- | --- |
| `smooth-caret` | Interpolated input caret compatible with CJK IME composition | On |
| `smooth-text` | Soft fade-in entrance for typed characters | On |
| `caret-trail` | Subtle light trail following caret movement | Off |
| `effort-slider` | Upgrades reasoning effort picker into a continuous stepped drag slider | On |
| `add-rotator` / `menu-motion` | Spring `+` to `×` toggle rotation; trigger-anchored menu entrance and ghost exit | On |
| `send-ripple` / `voice-pill` | Radial send feedback ripple and compact voice capture pill | On |
| `omni` | `Ctrl + K` global command palette for toggling features, motion, and accent palettes | On |
| `selection-bar` | Contextual selection toolbar: Quote / Copy / Explain in chat &amp; files, Markdown shortcuts in composer (preserves native context menu) | On |

</details>

<details>
<summary><strong>4. Conversation Stream, Workflows &amp; Code</strong></summary>

| Module | Description | Default |
| --- | --- | --- |
| `workflow-polish` | Real-height + crossfade interruptible accordions covering tool calls, thoughts, step groups, and turn summaries | On |
| `thought-veil` | Neutral thought block backdrop with a quiet left hairline rule | On |
| `message-enter` | Smooth settling animation for new messages (skipped when switching existing sessions) | On |
| `scroll-fade` / `scroll-nav` | Top/bottom viewport fade masks, smooth scroll-to-bottom, and right-edge message rail | On |
| `view-transition` | Sliding tab indicator and GPU transitions across sessions and Chat / Trace / Context views | On |
| `diff-polish` / `code-lineno` | Code review diff styling; clipboard-safe line numbers and line-count header for code blocks | On |

</details>

<details>
<summary><strong>5. File Experience &amp; Right-Sidebar IDE Navigation</strong></summary>

| Module | Description | Default |
| --- | --- | --- |
| `file-chips` | Inline file cards with 25+ color-coded language SVG icons, visually distinct from inline code | On |
| `file-preview-first` | Clicking a filename in a tool row expands inline preview first, with a dedicated Sidebar button on the right | On |
| `sidebar-no-guide` | Automatically dismisses the default "Get Started" pane when opening files or diffs | On |
| `sidebar-file-nav` | Replaces native tree toggle with clickable path breadcrumbs and a keyboard-searchable directory popover | On |
| `fileNavStrip` | Horizontal file switcher strip (with subdir prefixes) and scrub bar with pin-active / keep-order modes | Off |

</details>

<details>
<summary><strong>6. Performance &amp; Quota</strong></summary>

| Module | Description | Default |
| --- | --- | --- |
| `perf-boost` | `content-visibility: auto` off-screen skipping for long chats/files, session-switch load shedding, and incremental DOM observers | On |
| Host Balance / Quota | Server-side `src/host/` reads API keys strictly on disk and queries DeepSeek / OpenAI-compatible balances with UTC+8 off-peak windows | On |

</details>

---

## Architecture

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/arch-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="../assets/arch-light.svg">
  <img alt="dsh-beautify Dual-Half Architecture" src="../assets/arch-dark.svg" width="100%">
</picture>

<details>
<summary>Project Structure</summary>

```text
dsh-beautify/
├── index.js                # Host entry (registers quota & config HTTP routes)
├── client.js               # Built browser bundle (generated by scripts/build.mjs)
├── package.json
├── cordis.patch.yml
├── icon.svg
├── CHANGELOG.md
├── LICENSE
├── .github/workflows/
│   └── ci.yml              # Build, syntax check, and bundle sync verification
├── scripts/
│   └── build.mjs           # Concatenates src/client/ modules into client.js
├── src/
│   ├── host/               # Host-side key-isolated config & balance resolver
│   └── client/             # Browser modules (core / settings / features / bootstrap)
├── tests/
│   └── preview/            # Headless Chrome motion regression tests
└── docs/
    ├── ROADMAP.md          # Iteration roadmap & quality gates
    ├── assets/             # Adaptive light/dark hero & architecture SVGs
    └── i18n/               # Localized READMEs
```

</details>

---

## Local Development

```powershell
# Build client.js
npm run build

# Watch src/client/ and rebuild automatically
npm run watch

# Syntax check
npm run check

# Headless Chrome motion regression tests
npm run test:rotator
npm run test:menu
```

---

## Acknowledgments

This project draws inspiration and architectural references from:

- **obsidian-prism** — Surface hierarchy, smooth caret, Omni palette, and interaction craft
- [dsh-codex-effort-slider](https://github.com/Microqian2th/dsh-codex-effort-slider) (Microqian2th, MIT) — Continuous Codex-style reasoning slider and particle engine
- [dsh-plugin-balance](https://github.com/Andrew111888/dsh-plugin-balance) (Andrew111888) — Multi-provider balance querying and peak/off-peak windows
- [dsh-plugin-deepseek-balance](https://github.com/wzy816/dsh-plugin-deepseek-balance) (wzy816) — Host-side key-isolated snapshot architecture
- [dsh-balance-widget](https://github.com/LL-cmyk-so/dsh-balance-widget) (LL-cmyk-so) — Tiered balance alerts and breakdown presentation
- **dsh-our-free-model** (DeepSeek Harness community) — `webServer` route mounting and Cordis child Fiber integration
- [Lucide Icons](https://lucide.dev) (ISC) — Stroke geometry conventions

## License

[MIT](../../LICENSE)
