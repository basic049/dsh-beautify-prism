# Changelog

## v0.12.0 (2026-12-03)

### Added
- **Theme & General Settings Takeover**: Added `obsidian` (default) / `porcelain` / `host` color schemes and unified host General Settings takeover (`appearance`, `font-size`, `transcript-view`, `developer-tools`, `link-opening`, `performance-usage`).
- **`ui-pro` Workflow Accordions**: Rebuilt `workflow-polish` with real-height + crossfade accordions (`--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)`), mid-flight interruptible reversal, and full `<DisclosureRow>` coverage.
- **IDE Right-Sidebar File Navigation**: Added clickable path breadcrumbs, searchable keyboard-navigable directory dropdown, and optional horizontal file switcher strip + scrub progress bar (`fileNavStrip`, default off).
- **ROADMAP Completion**: Implemented `selection-bar` (chat / sidebar-file / composer selection toolbar with native quote forwarding), `code-lineno` (clipboard-safe line numbers & line-count badge), and `home-hero` (Studio new-session backdrop).
- **Performance Boost (`perf-boost`)**: Added `content-visibility: auto` for long conversations and long sidebar files, session-switch load shedding, and incremental DOM observers.
- **File Chips & Smooth Text**: Added 25+ language SVG icons, inline-code vs clickable-card visual distinction, `file-preview-first`, and `smooth-text`.
