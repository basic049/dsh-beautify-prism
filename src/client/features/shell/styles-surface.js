/* features/shell/styles-surface.js — agy surface, focus halo & stat popover styles */
    const AGY_SHELL_SURFACE_CSS = `
/* ---- agy tokens ---------------------------------------------------------------------- */
html[data-beautify-agy] {
  --b-agy-radius: 18px;
  --b-agy-line: color-mix(in srgb, #0f172a 9%, transparent);
  --b-agy-line-strong: color-mix(in srgb, #0f172a 16%, transparent);
  --b-agy-sheen: linear-gradient(180deg, #ffffffb3, #ffffff26 38%, transparent 72%);
  --b-agy-spec: inset 0 1px 0 #ffffff;
  --b-agy-shadow: 0 2px 10px -4px rgba(15, 23, 42, 0.08);
  --b-agy-glow: 0 0 0 3px color-mix(in srgb, var(--b-accent) 10%, transparent);
}
html[data-beautify-agy] body[data-ds-dark-theme] {
  --b-agy-line: color-mix(in srgb, #ffffff 8.5%, transparent);
  --b-agy-line-strong: color-mix(in srgb, #ffffff 15%, transparent);
  --b-agy-sheen: linear-gradient(180deg, #ffffff12, #ffffff05 40%, transparent 72%);
  --b-agy-spec: inset 0 1px 0 #ffffff14;
  --b-agy-shadow: 0 6px 20px -8px rgba(0, 0, 0, 0.36);
}

/* ---- composer card: the same material knob as the overlays --------------------------- */
html[data-beautify-agy] [data-composer-card] {
  border-radius: var(--b-agy-radius) !important;
  border: 1px solid var(--b-agy-line) !important;
  background-color: color-mix(in srgb, var(--dsw-specific-input-major) var(--b-surface-alpha, 88%), transparent) !important;
  -webkit-backdrop-filter: blur(var(--b-surface-blur, 10px)) saturate(var(--b-surface-saturate, 140%)) !important;
  backdrop-filter: blur(var(--b-surface-blur, 10px)) saturate(var(--b-surface-saturate, 140%)) !important;
  background-image: var(--b-agy-sheen) !important;
  box-shadow: var(--b-agy-spec), var(--b-agy-shadow) !important;
  transition: border-color 200ms var(--b-ease, ease),
              background-color 200ms var(--b-ease, ease) !important;
}
/* Dedicated GPU-only focus halo: interpolates opacity smoothly in BOTH focus-in and focus-out. */
html[data-beautify-agy] [data-composer-card]:not([class*="cardWorkspaceTrigger"])::after {
  content: "";
  position: absolute;
  inset: -1px;
  border-radius: inherit;
  pointer-events: none;
  z-index: 2;
  border: 1.5px solid color-mix(in srgb, var(--b-accent, #4f8dff) 46%, transparent);
  box-shadow: 0 0 0 3.5px color-mix(in srgb, var(--b-accent, #4f8dff) 14%, transparent);
  opacity: 0;
  transition: opacity 260ms cubic-bezier(0.4, 0, 0.2, 1);
  will-change: opacity;
}
html[data-beautify-agy] [data-composer-card]:not([class*="cardWorkspaceTrigger"]):focus-within::after {
  opacity: 1;
  transition: opacity 280ms cubic-bezier(0.4, 0, 0.2, 1);
}
@media (prefers-reduced-motion: reduce) {
  html[data-beautify-agy] [data-composer-card]:not([class*="cardWorkspaceTrigger"])::after,
  html[data-beautify-agy] [data-composer-card]:not([class*="cardWorkspaceTrigger"]):focus-within::after {
    transition: opacity 150ms ease;
  }
}

/* ---- composer stats: icon-only, the host's own clickable pills ------------------------- */
/* The pills are the host's components: they keep their tooltip, their statistics dialog and
   their live values. Their slot renders only while it stays in its own place, so the only
   thing changed here is presentation 鈥?the sentence is dropped and the icons keep their own
   size. */
/* Presentation only: the pill row stays exactly where the host put it. Everything else
   (zero height + transform) destabilised the add menu and sometimes hid the icons. */
/* The pill row is collapsed to zero height and lifted onto the control line by a transform.
   A transform applies to this element itself, so the slot wrapper inside cannot pull the box
   back to its own idea of centre — and because the elements are never moved, they stay
   clickable and the add menu keeps working. */
html[data-beautify-agy] [data-composer-dock] {
  /* Off: the three statistics are our own slot component now, so the host row is not shown,
     not measured, and not transformed. */
  display: none !important;
}
html[data-beautify-agy] .beauty-bar,
html[data-beautify-agy] [data-composer-card] > [class*="_row"] > .beauty-bar {
  position: relative !important;
  left: auto !important;
  top: auto !important;
  order: 3 !important;
  flex: 0 0 auto !important;
  z-index: 6;
  display: inline-flex !important;
  align-items: center !important;
  gap: 2px !important;
  height: 28px !important;
  margin: 0 !important;
  padding: 0 !important;
  color: var(--dsw-alias-label-tertiary) !important;
}
html[data-beautify-agy] .beauty-stat-item {
  position: relative !important;
  display: inline-flex !important;
  align-items: center !important;
}
html[data-beautify-agy] .beauty-stat-item[hidden] {
  display: none !important;
}
html[data-beautify-agy] .beauty-bar .beauty-stat {
  position: relative !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  width: 24px !important;
  height: 24px !important;
  padding: 0 !important;
  margin: 0 !important;
  border: 0 !important;
  border-radius: 7px !important;
  background: transparent !important;
  color: inherit !important;
  cursor: pointer;
  transition:
    color 140ms ease,
    background-color 140ms ease,
    transform 120ms cubic-bezier(0.23, 1, 0.32, 1) !important;
}
@media (hover: hover) and (pointer: fine) {
  html[data-beautify-agy] .beauty-bar .beauty-stat:hover {
    color: var(--dsw-alias-label-primary) !important;
    background: var(--beauty-hover, color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent)) !important;
  }
}
html[data-beautify-agy] .beauty-bar .beauty-stat:active {
  transform: scale(0.92);
}
html[data-beautify-agy] .beauty-bar .beauty-stat:focus-visible {
  outline: 2px solid color-mix(in srgb, var(--b-accent, #4f8dff) 55%, transparent) !important;
  outline-offset: 1px !important;
}
html[data-beautify-agy] .beauty-stat-item[data-open='1'] .beauty-stat {
  color: var(--b-accent, #4f8dff) !important;
  background: color-mix(in srgb, var(--b-accent, #4f8dff) 11%, transparent) !important;
}

/* ---- stat popovers: ui-pro Operate surface + Pattern f continuity motion -------------- */
html[data-beautify-agy] .beauty-stat-pop {
  display: block;
  box-sizing: border-box !important;
  width: 264px !important;
  position: absolute !important;
  bottom: calc(100% + 10px) !important;
  left: var(--pop-left, 50%) !important;
  z-index: 60 !important;
  padding: 14px !important;
  border-radius: 14px !important;
  border: 1px solid var(--b-agy-line) !important;
  background-color: var(--dsw-alias-bg-layer-2, #ffffff) !important;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.9),
    0 12px 32px -8px rgba(15, 23, 42, 0.14),
    0 2px 6px -2px rgba(15, 23, 42, 0.06) !important;
  color: var(--dsw-alias-label-primary) !important;
  font-size: 12.5px !important;
  font-weight: 400 !important;
  line-height: 1.45 !important;
  font-variant-numeric: tabular-nums !important;
  white-space: normal !important;
  text-align: left !important;
  cursor: default !important;
  visibility: hidden;
  pointer-events: none;
  opacity: 0;
  animation: none !important;
  transform: translate3d(var(--pop-tx, -50%), 6px, 0) scale(0.95);
  transform-origin: var(--pop-origin-x, 50%) 100% !important;
  transition:
    opacity var(--b-dur-pop-exit, 165ms) cubic-bezier(0.23, 1, 0.32, 1),
    transform var(--b-dur-pop-exit, 165ms) cubic-bezier(0.23, 1, 0.32, 1),
    visibility 0s linear var(--b-dur-pop-exit, 165ms);
  will-change: transform, opacity;
}
html[data-beautify-agy] body[data-ds-dark-theme] .beauty-stat-pop {
  background-color: var(--dsw-alias-bg-layer-2, #181a20) !important;
  border-color: var(--b-agy-line-strong) !important;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.08),
    0 16px 40px -10px rgba(0, 0, 0, 0.56),
    0 2px 8px -2px rgba(0, 0, 0, 0.32) !important;
}
html[data-beautify-agy] .beauty-stat-item[data-open='1'] .beauty-stat-pop {
  visibility: visible;
  pointer-events: auto;
  opacity: 1;
  transform: translate3d(var(--pop-tx, -50%), 0, 0) scale(1);
  transition:
    opacity var(--b-dur-pop, 235ms) cubic-bezier(0.23, 1, 0.32, 1),
    transform var(--b-dur-pop, 235ms) cubic-bezier(0.23, 1, 0.32, 1),
    visibility 0s linear 0s;
}
@keyframes beauty-stat-sec-in {
  from { opacity: 0; transform: translate3d(0, 4px, 0); }
  to { opacity: 1; transform: translate3d(0, 0, 0); }
}
html[data-beautify-agy] .beauty-stat-item[data-open='1'] .beauty-stat-pop > .beauty-stat-sec {
  animation: beauty-stat-sec-in 130ms cubic-bezier(0.23, 1, 0.32, 1) both;
}
html[data-beautify-agy] .beauty-stat-item[data-open='1'] .beauty-stat-pop > .beauty-stat-sec:nth-child(1) { animation-delay: 0ms; }
html[data-beautify-agy] .beauty-stat-item[data-open='1'] .beauty-stat-pop > .beauty-stat-sec:nth-child(2) { animation-delay: 18ms; }
html[data-beautify-agy] .beauty-stat-item[data-open='1'] .beauty-stat-pop > .beauty-stat-sec:nth-child(3) { animation-delay: 36ms; }
html[data-beautify-agy] .beauty-stat-item[data-open='1'] .beauty-stat-pop > .beauty-stat-sec:nth-child(4) { animation-delay: 54ms; }

@media (prefers-reduced-motion: reduce) {
  html[data-beautify-agy] .beauty-stat-pop {
    transform: translate3d(var(--pop-tx, -50%), 0, 0) !important;
    transition: opacity 150ms ease, visibility 0s linear 150ms !important;
  }
  html[data-beautify-agy] .beauty-stat-item[data-open='1'] .beauty-stat-pop {
    transform: translate3d(var(--pop-tx, -50%), 0, 0) !important;
    transition: opacity 150ms ease, visibility 0s linear 0s !important;
  }
  html[data-beautify-agy] .beauty-stat-item[data-open='1'] .beauty-stat-pop > .beauty-stat-sec {
    animation: none !important;
  }
  html[data-beautify-agy] .beauty-stat-bar > i {
    transition-duration: 150ms !important;
  }
}

html[data-beautify-agy] .beauty-stat-hdr {
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  gap: 8px !important;
  margin-bottom: 10px !important;
}
html[data-beautify-agy] .beauty-stat-hdr-l {
  display: inline-flex !important;
  align-items: center !important;
  gap: 6px !important;
  font-size: 12px !important;
  font-weight: 500 !important;
  color: var(--dsw-alias-label-secondary) !important;
}
html[data-beautify-agy] .beauty-stat-hdr-l svg {
  width: 13px !important;
  height: 13px !important;
  color: var(--b-accent, #4f8dff) !important;
}
html[data-beautify-agy] .beauty-stat-pill {
  font-size: 11px !important;
  font-weight: 500 !important;
  line-height: 1 !important;
  padding: 3px 7px !important;
  border-radius: 999px !important;
  color: var(--dsw-alias-label-tertiary) !important;
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 6%, transparent) !important;
}
html[data-beautify-agy] .beauty-stat-refresh {
  border: 0 !important;
  margin: 0 !important;
  padding: 3px 8px !important;
  border-radius: 999px !important;
  font: 500 11px/1 inherit !important;
  color: var(--b-accent, #4f8dff) !important;
  background: color-mix(in srgb, var(--b-accent, #4f8dff) 10%, transparent) !important;
  cursor: pointer !important;
  transition: background-color 140ms ease, transform 120ms cubic-bezier(0.23, 1, 0.32, 1) !important;
}
@media (hover: hover) and (pointer: fine) {
  html[data-beautify-agy] .beauty-stat-refresh:hover {
    background: color-mix(in srgb, var(--b-accent, #4f8dff) 18%, transparent) !important;
  }
}
html[data-beautify-agy] .beauty-stat-refresh:active {
  transform: scale(0.95);
}
html[data-beautify-agy] .beauty-stat-kpi {
  display: flex !important;
  align-items: baseline !important;
  gap: 8px !important;
  margin-bottom: 10px !important;
}
html[data-beautify-agy] .beauty-stat-big {
  font-size: 20px !important;
  font-weight: 600 !important;
  line-height: 1.15 !important;
  letter-spacing: -0.02em !important;
  color: var(--dsw-alias-label-primary) !important;
  font-variant-numeric: tabular-nums !important;
}
html[data-beautify-agy] .beauty-stat-big[data-empty] {
  color: var(--dsw-alias-label-tertiary) !important;
}
html[data-beautify-agy] .beauty-stat-sub {
  font-size: 12px !important;
  color: var(--dsw-alias-label-tertiary) !important;
}
html[data-beautify-agy] .beauty-stat-item[data-kind='context'] .beauty-stat-pop {
  width: 296px !important;
}
html[data-beautify-agy] .beauty-ctx-top {
  display: flex !important;
  align-items: baseline !important;
  justify-content: space-between !important;
  gap: 8px !important;
  margin-bottom: 8px !important;
}
html[data-beautify-agy] .beauty-ctx-used {
  font-size: 13.5px !important;
  font-weight: 600 !important;
  color: var(--dsw-alias-label-primary) !important;
  font-variant-numeric: tabular-nums !important;
}
html[data-beautify-agy] .beauty-ctx-cap {
  font-size: 12px !important;
  color: var(--dsw-alias-label-tertiary) !important;
  font-variant-numeric: tabular-nums !important;
}
html[data-beautify-agy] .beauty-seg-bar {
  display: flex !important;
  align-items: stretch !important;
  width: 100% !important;
  height: 6px !important;
  margin: 0 0 12px !important;
  border-radius: 9999px !important;
  corner-shape: round !important;
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 10%, transparent) !important;
  overflow: hidden !important;
  gap: 1px !important;
}
html[data-beautify-agy] .beauty-seg-bar > span {
  display: block !important;
  height: 100% !important;
  min-width: 2px !important;
}
html[data-beautify-agy] .beauty-stat-row-3 {
  display: grid !important;
  grid-template-columns: 8px 1fr auto 44px !important;
  align-items: center !important;
  gap: 8px !important;
  min-height: 22px !important;
}
html[data-beautify-agy] .beauty-sq {
  width: 7px !important;
  height: 7px !important;
  border-radius: 2px !important;
  corner-shape: round !important;
  display: inline-block !important;
}
html[data-beautify-agy] .beauty-v-dim {
  font-size: 12px !important;
  color: var(--dsw-alias-label-tertiary) !important;
  font-variant-numeric: tabular-nums !important;
  text-align: right !important;
}
html[data-beautify-agy] .beauty-v-pct {
  font-size: 12px !important;
  font-weight: 600 !important;
  color: var(--dsw-alias-label-primary) !important;
  font-variant-numeric: tabular-nums !important;
  text-align: right !important;
}
html[data-beautify-agy] .beauty-ctx-cache {
  margin-top: 10px !important;
  padding-top: 10px !important;
  border-top: 1px solid var(--b-agy-line) !important;
}
html[data-beautify-agy] .beauty-stat-bar {
  display: block !important;
  height: 5px !important;
  margin: 0 0 12px !important;
  border-radius: 9999px !important;
  corner-shape: round !important;
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 10%, transparent) !important;
  overflow: hidden !important;
}
html[data-beautify-agy] .beauty-stat-bar > i {
  display: block !important;
  width: 100% !important;
  height: 100% !important;
  border-radius: inherit !important;
  transform-origin: left center !important;
  transform: scaleX(var(--fill, 0)) !important;
  background: var(--bar-tone, var(--b-accent, #4f8dff)) !important;
  transition: transform 260ms cubic-bezier(0.23, 1, 0.32, 1) !important;
}
html[data-beautify-agy] .beauty-stat-list {
  display: flex !important;
  flex-direction: column !important;
  gap: 6px !important;
  padding-top: 10px !important;
  border-top: 1px solid var(--b-agy-line) !important;
}
html[data-beautify-agy] .beauty-stat-row {
  display: flex !important;
  align-items: center !important;
  gap: 8px !important;
  min-height: 20px !important;
}
html[data-beautify-agy] .beauty-dot {
  flex: none !important;
  width: 6px !important;
  height: 6px !important;
  border-radius: 999px !important;
}
html[data-beautify-agy] .beauty-k {
  font-size: 12.5px !important;
  color: var(--dsw-alias-label-secondary) !important;
}
html[data-beautify-agy] .beauty-v {
  margin-left: auto !important;
  font-size: 12.5px !important;
  font-weight: 500 !important;
  font-variant-numeric: tabular-nums !important;
  color: var(--dsw-alias-label-primary) !important;
  white-space: nowrap !important;
}
html[data-beautify-agy] .beauty-stat-empty {
  font-size: 12px !important;
  color: var(--dsw-alias-label-tertiary) !important;
  padding: 2px 0 !important;
}
html[data-beautify-agy] .beauty-stat-guide {
  margin-top: 8px !important;
  padding-top: 8px !important;
  border-top: 1px solid var(--b-agy-line) !important;
  font-size: 11.5px !important;
  line-height: 1.5 !important;
  color: var(--dsw-alias-label-tertiary) !important;
}
html[data-beautify-agy] .beauty-stat-guide b,
html[data-beautify-agy] .beauty-stat-guide code {
  color: var(--dsw-alias-label-secondary) !important;
  font-weight: 500 !important;
}

/* ---- sidebar: a blue wash that fades out before the nav items ------------------------ */
/* The column carries no data attribute, so the readable half of its CSS-module class is the
   handle. If the host renames it, this rule simply stops matching 鈥?nothing breaks. */
html[data-beautify-agy] [class*="sidebarCol"] {
  background-image: linear-gradient(180deg,
    color-mix(in srgb, var(--b-accent) 7%, transparent) 0,
    transparent 320px) !important;
}

/* ---- centre column: round it off against the frame ----------------------------------- */
html[data-beautify-agy] [class*="centerCol"] {
  border-top-left-radius: 14px !important;
  border-left: 1px solid var(--b-agy-line) !important;
}

/* ---- sent & attached images: crisp rounded frame, zero square shadow ----------------- */
html[data-beautify-agy] [class*="yTDIAG_imageItem"] {
  background: transparent !important;
  box-shadow: none !important;
  border-radius: var(--dsw-radius-xl, 12px) !important;
}
html[data-beautify-agy] [class*="yTDIAG_thumbnail"],
html[data-beautify-agy] [class*="n-Yh7q_frame"] {
  border-radius: var(--dsw-radius-xl, 12px) !important;
  background: transparent !important;
  box-shadow: none !important;
  border: 1px solid var(--b-agy-line) !important;
  overflow: hidden !important;
}
html[data-beautify-agy] [class*="yTDIAG_thumbnail"] img,
html[data-beautify-agy] [class*="n-Yh7q_frame"] img {
  border-radius: inherit !important;
  box-shadow: none !important;
}

`;
