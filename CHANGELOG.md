# Changelog

## v0.13.0-beta.1 (2026-12-03)

> Pre-release versioning adopted (`0.x.y-beta.N` until `1.0.0` GA).

### Added & Improved
- **Detailed Context Window Breakdown**: Upgraded context popover with stacked multi-segment bar, adaptive category rows (`消息`, `系统提示`, `系统工具`, `规则`, `子智能体`, `技能`, `插件`, `MCP 工具`, `剩余空间`), and bottom cache-reuse vs new-input ratio bar.
- **Sidebar Session Glide Animation**: Added `ui-pro` Pattern g shared active pill & left Cobalt indicator that smoothly translates vertically between conversations on GPU `transform`.
- **Sidebar File Strip Fixes & FLIP**: Fixed empty ghost bar appearing when `fileNavStrip` is disabled (`[hidden] { display: none !important }`); left-click now hot-reloads in-place without spawning duplicate tabs while right-click opens a context menu (`在新标签页打开` / `复制相对路径`); added FLIP horizontal glide animation when `active-first` promotes the selected file to index 0.

## v0.12.2 (2026-12-03)

### Fixed
- **Release Workflow (npm OIDC)**: Removed empty `NODE_AUTH_TOKEN` / `registry-url` from `release.yml` so GitHub Actions Trusted Publishing publishes directly to npm without empty-token auth errors.
- **Pure-GFM README**: Replaced raw HTML (`<picture>`, `<table>`, `<details>`) with pure GitHub-Flavored Markdown and absolute image URLs so the README renders cleanly inside DeepSeek Harness's Plugin Detail view, npm, and GitHub, with streamlined npm-first installation.

## v0.12.1 (2026-12-03)

### Fixed & Polished
- **Context Telemetry**: Added `sessions` projection bridge (`contextPressure` / `contextBreakdown`) plus enhanced DOM/ARIA/SVG ring fallback and live refresh on click so context usage loads reliably.
- **Session Switch Performance**: Switched heavy `viewArea` transition to double-rAF pure opacity crossfade, paused composer `backdrop-filter` during session switch, and removed non-GPU `box-shadow` transitions on sidebar rows.
- **Model & Permission Controls**: Restored tactile `:active` press scaling (`scale(0.955)`) on model and permission triggers, replayed smooth popover entrance after auto-drill, and tuned menu open/exit timing to follow `--b-dur-pop`.
- **Effort Slider & Round Controls**: Stopped pointer/click bubbling inside the effort slider so picking a level no longer closes the menu; enforced `corner-shape: round` across all toggle switches and slider thumbs (overriding DSH global `superellipse`) for true circular white knobs; replaced neon purple track glow with clean accent styling.
- **Folder Chip Icons**: Automatically hide native leading icons inside file/folder chips so sent folder attachments never show duplicate icons.
- **Smooth Text Insert & Delete**: Added deletion tracking (`recentDelete`) in `smooth-caret` and a soft GPU evaporation veil for backspacing in `smooth-text`, with smoother easing.
- **Motion Tiers**: Expanded `off` / `subtle` / `balanced` / `ultra` tokens (`--b-dur-pop`, `--b-dur-press`, `--b-dur-drawer`, `--b-travel`) and wired them across menus, stat popovers, switches, sidebar, and smooth text.

## v0.12.0 (2026-12-03)

### Added
- **Theme & General Settings Takeover**: Added `obsidian` (default) / `porcelain` / `host` color schemes and unified host General Settings takeover (`appearance`, `font-size`, `transcript-view`, `developer-tools`, `link-opening`, `performance-usage`).
- **`ui-pro` Workflow Accordions**: Rebuilt `workflow-polish` with real-height + crossfade accordions (`--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)`), mid-flight interruptible reversal, and full `<DisclosureRow>` coverage.
- **IDE Right-Sidebar File Navigation**: Added clickable path breadcrumbs, searchable keyboard-navigable directory dropdown, and optional horizontal file switcher strip + scrub progress bar (`fileNavStrip`, default off).
- **ROADMAP Completion**: Implemented `selection-bar` (chat / sidebar-file / composer selection toolbar with native quote forwarding), `code-lineno` (clipboard-safe line numbers & line-count badge), and `home-hero` (Studio new-session backdrop).
- **Performance Boost (`perf-boost`)**: Added `content-visibility: auto` for long conversations and long sidebar files, session-switch load shedding, and incremental DOM observers.
- **File Chips & Smooth Text**: Added 25+ language SVG icons, inline-code vs clickable-card visual distinction, `file-preview-first`, and `smooth-text`.
