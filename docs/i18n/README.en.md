# dsh-beautify-prism

![dsh-beautify-prism](https://raw.githubusercontent.com/basic049/dsh-beautify-prism/main/docs/assets/hero-dark.svg)

[简体中文](https://github.com/basic049/dsh-beautify-prism/blob/main/README.md) · **English** · [繁體中文](https://github.com/basic049/dsh-beautify-prism/blob/main/docs/i18n/README.zh-TW.md) · [日本語](https://github.com/basic049/dsh-beautify-prism/blob/main/docs/i18n/README.ja.md)

[![npm](https://img.shields.io/npm/v/dsh-beautify-prism?style=flat-square&color=4f8dff&labelColor=18181b)](https://www.npmjs.com/package/dsh-beautify-prism) [![CI](https://github.com/basic049/dsh-beautify-prism/actions/workflows/ci.yml/badge.svg)](https://github.com/basic049/dsh-beautify-prism/actions/workflows/ci.yml) [![Dependencies](https://img.shields.io/badge/dependencies-0-4ade80?style=flat-square&labelColor=18181b)](https://github.com/basic049/dsh-beautify-prism/blob/main/package.json) [![License](https://img.shields.io/badge/license-MIT-a1a1aa?style=flat-square&labelColor=18181b)](https://github.com/basic049/dsh-beautify-prism/blob/main/LICENSE)

> Zero-dependency visual and interaction polish plugin for the **DeepSeek Harness (dsh) Web GUI**, blending Antigravity and `obsidian-prism` craft. All 29 modules support independent toggling, hot-reload, and zero-residue teardown (`env.teardown()`).

## Quick Start

Open **Plugins → Add Plugin** in DeepSeek Harness and enter:

```text
dsh-beautify-prism
```

CLI install (Web Profile):

```powershell
dsh plugin --profile web add dsh-beautify-prism
```

## Highlights

- **Dual Surface System & Native Settings**: Ships with **Obsidian** (`#0E0E11`), **Porcelain**, and **Host** themes, plus a sidebar **Beautify** panel (`Ctrl + Alt + B`) unifying host General Settings for appearance, font sizing, workflow steps, and performance.
- **Composer Workbench & Smooth Caret**: Prism-lit composer, frame-0 toolbar ordering, tactile press-scaled model/permission capsules, IME-safe smooth caret, smooth text insert & delete reveal, and a clean stepped reasoning slider.
- **Interruptible Continuity Motion**: GPU-only (`transform` / `opacity`) motion with 4 distinct tiers (`off` / `subtle` / `balanced` / `ultra`) across workflow accordions, trigger-anchored popovers with ghost exit, session transitions, and sliding tab indicators.
- **IDE-Grade File & Code Navigation**: 25+ color-coded language SVG file chips, inline-preview-first clicks, clickable path breadcrumbs with keyboard-searchable directory picker, diff polish, and clipboard-safe line numbers.
- **Command Palette & Selection Bar**: Press `Ctrl + K` for Omni command palette; select text for contextual Quote / Copy / Explain or Markdown formatting actions.
- **Long-Chat Performance & Live Telemetry**: `content-visibility: auto` off-screen rendering skips; live host context usage, generation speed, cache hit rate, and key-isolated balance & UTC+8 off-peak windows.

## Shortcuts & Console API

| Shortcut / API | Action |
| --- | --- |
| `Ctrl + Alt + B` (macOS: `Cmd + Alt + B`) | Open or toggle **Beautify** settings |
| `Ctrl + K` (macOS: `Cmd + K`) | Open **Omni** command palette |
| `__dshBeautify.features()` | List all 29 modules and states |
| `__dshBeautify.setFeature('caret-trail', true)` | Toggle a single module |
| `__dshBeautify.set('motion', 'balanced')` | Set motion tier: `off` / `subtle` / `balanced` / `ultra` |
| `__dshBeautify.set('colorScheme', 'obsidian')` | Set color scheme: `obsidian` / `porcelain` / `host` |
| `__dshBeautify.reset()` | Restore default settings |

## Module Overview

| Group | Modules | Default |
| --- | --- | --- |
| Theme & Settings | `theme-scheme`, `hud`, Host General Settings takeover | On |
| Shell & Home | `agy-shell`, `prism-lighting`, `home-hero`, `sidebar-compact` | On |
| Input & Controls | `smooth-caret`, `smooth-text`, `effort-slider`, `add-rotator`, `menu-motion`, `send-ripple`, `voice-pill`, `omni`, `selection-bar` | On (`caret-trail` off) |
| Chat & Code | `workflow-polish`, `thought-veil`, `message-enter`, `scroll-fade`, `scroll-nav`, `view-transition`, `diff-polish`, `code-lineno` | On |
| Files & Sidebar | `file-chips`, `file-preview-first`, `sidebar-no-guide`, `sidebar-file-nav` | On (`fileNavStrip` off) |
| Perf & Quota | `perf-boost`, Host-side key-isolated balance & off-peak window | On |

## Architecture & Development

![dsh-beautify-prism Architecture](https://raw.githubusercontent.com/basic049/dsh-beautify-prism/main/docs/assets/arch-dark.svg)

```powershell
npm run build
npm run watch
npm run check
```

## Acknowledgments

- **obsidian-prism** — Surface hierarchy, smooth caret, Omni palette, and interaction craft
- [dsh-codex-effort-slider](https://github.com/Microqian2th/dsh-codex-effort-slider) (Microqian2th, MIT) — Stepped reasoning slider inspiration
- [dsh-context](https://github.com/bowenliang123/dsh-context) (bowenliang123) — Context metering projection reference
- [dsh-plugin-balance](https://github.com/Andrew111888/dsh-plugin-balance) / [dsh-plugin-deepseek-balance](https://github.com/wzy816/dsh-plugin-deepseek-balance) / [dsh-balance-widget](https://github.com/LL-cmyk-so/dsh-balance-widget) — Host key-isolated balance query references
- [Lucide Icons](https://lucide.dev) (ISC) — Stroke geometry conventions

## License

[MIT](https://github.com/basic049/dsh-beautify-prism/blob/main/LICENSE)
