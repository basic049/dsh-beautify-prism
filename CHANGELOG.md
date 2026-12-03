# Changelog

> `0.x.y` versions are public beta releases; `1.0.0` will mark the first stable release.

## v0.1.5 (2026-12-03)

### Fixed & Polished
- **Telemetry Bar Always Accessible (`styles-composer`)**: Removed the narrow-container rule that hid `.beauty-bar` below `440px` when the right sidebar is open, and lowered progressive collapse thresholds (`quota` at `360px`, `speed` at `310px`) so context, speed, and quota popovers remain clickable.
- **Smooth GPU Effort Slider & Complete Right-Edge Nebula (`effort-slider`)**: Switched knob positioning to `translate3d` and cached `playbackRate` updates to eliminate drag stutter; updated `.ces-fill`, `.ces-energy`, and `.ces-stars` to full `border-radius` with `fillW = Math.min(trackW, cx + KNOB_RADIUS)` so the purple track wraps cleanly around the circular white knob without a right-side gap.
- **Breadcrumb Directory Picker Without Search (`sidebar-file-nav`)**: Kept the original clickable breadcrumb bar & directory popover form (`defaultOn: true`), removed the unwanted search input inside the popover, and fixed absolute-path resolution outside `cwd` so directory contents load properly instead of showing an empty list.
- **Restored Smooth Sidebar Open/Close Animation (`perf-boost`)**: Restored `grid-template-columns` and handle `left` transitions using `--ease-drawer` (`cubic-bezier(0.32, 0.72, 0, 1)`) while temporarily disabling `backdrop-filter` during `[data-animating]` to keep drawer animations fluid.
- **Live Rounded Selection Highlight (`selection-bar`)**: Enabled real-time `selectionchange` rounded pill rendering (`border-radius: 6px; corner-shape: round`) with subtle scale-in animation while hiding sharp native `::selection` boxes inside chat and file preview containers.

## v0.1.4 (2026-12-03)

### Fixed & Polished
- **Zero-Jank Sidebar & Right-Bar Transitions (`perf-boost`)**: Disabled layout-thrashing `grid-template-columns` transitions on `.mP3x-q_frame[data-animating]` when opening or closing the file sidebar/left sidebar, replacing them with GPU-only `--ease-drawer` (`cubic-bezier(0.32, 0.72, 0, 1)`) slide/fade animations and temporary `backdrop-filter` shedding.

## v0.1.3 (2026-12-03)

### Fixed
- **Decoupled Effort Slider**: Effort dragging updates locally at 60fps without mutating host store mid-drag, eliminating model-list flicker/jitter and premature menu dismissal; selected effort flushes seamlessly when the menu closes.
- **Clean Menu Entrance**: Removed duplicate `data-beauty-model-replayed` animation resets that caused intermittent model menu flicker.
- **Clickable Breadcrumb Directory Picker**: Restored clickable path breadcrumbs + searchable directory popover in `sidebar-file-nav` (with zero extra horizontal strip) so files can be switched smoothly from the path bar.
- **Context Window Breakdown**: Added `sessionProjections` Cordis bridge + proportional message/system/tools breakdown fallback when host detailed buckets are unavailable.

## v0.1.2 (2026-12-03)

### Fixed
- **Effort Slider Dragging**: Removed the capture-phase `stopPropagation()` on `document` that blocked pointer events from reaching the slider track, restoring smooth dragging while keeping bubble-phase guards and auto-reopen protection intact.

## v0.1.1 (2026-12-03)

### Fixed & Polished
- **Simplified File Breadcrumbs**: Removed the redundant horizontal file strip & extra directory popup triggers from `sidebar-file-nav` so clicking files never spawns unwanted sidebar sub-views.
- **Settings Page Caret & Font Selectors**: Excluded `.beauty-page-root` inputs from `smooth-caret` so scrolling the settings page never leaves a floating caret behind; replaced free-text font family inputs with clean `<select>` dropdown presets.
- **Effort Slider Keep-Open & Nebula FX**: Added capture-phase event guards + automatic keep-open recovery when switching reasoning effort levels, and restored the purple nebula & 22-star dust particle effects at the highest tier while keeping the circular white knob (`corner-shape: round`).
- **Rounded Text Selection & Glow Animation**: Replaced sharp native selection boxes with soft translucent accent `::selection` plus a GPU-animated rounded highlight layer (`.beauty-sel-pill`).

## v0.1.0 (2026-12-03)

### Highlights
- **Dual Surface & Native Settings**: Obsidian (`#0E0E11`), Porcelain, and Host color schemes with unified Beautify settings panel (`Ctrl + Alt + B`), true circular switches/sliders (`corner-shape: round`), and full host General Settings takeover.
- **Continuity Motion & 4-Tier Engine**: Distinct `off` / `subtle` / `balanced` / `ultra` motion tiers, shared active pill glide on sidebar session switches, tactile press scaling on model & permission triggers, interruptible workflow accordions, and trigger-anchored popovers with ghost exit.
- **Smooth Caret & Text**: IME-safe smooth caret plus feathered GPU reveal on typing and soft evaporation veil on deletion.
- **Detailed Context Window & Telemetry**: Multi-segment context breakdown popover (adaptive category list + cache reuse / new input ratio bar), generation speed, and Host-side key-isolated balance & UTC+8 off-peak windows.
- **IDE File Navigation**: Breadcrumb path explorer with keyboard-searchable directory dropdown, optional horizontal file strip (left-click in-place hot switch, right-click new tab, FLIP active-first glide animation), 25+ language SVG file chips (zero duplicate folder icons), and clipboard-safe code line numbers.
- **Performance Boost**: `content-visibility: auto` off-screen rendering skips and session-switch load shedding.
