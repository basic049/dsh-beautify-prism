/* features/shell/styles-composer.js — frame-0 composer row, capsules & responsive collapse */
    const AGY_SHELL_COMPOSER_CSS = `
/* ---- Frame-0 pure CSS composer row layout (no JS flash, no far-left stop button) ------- */
html[data-beautify-agy] [data-composer-card] > [class*="_row"] {
  width: 100% !important;
  min-width: 0 !important;
  box-sizing: border-box !important;
  container-type: inline-size !important;
  flex-wrap: nowrap !important;
  gap: 8px !important;
  align-items: center !important;
  justify-content: flex-start !important;
}
html[data-beautify-agy] [data-composer-card] > [class*="_row"] > [class*="_tools"]:not([hidden]),
html[data-beautify-agy] [data-composer-card] > [class*="_row"] > [class*="_trailing"]:not([hidden]),
html[data-beautify-agy] [data-composer-card] > [class*="_row"] [class*="_modes"]:not([hidden]),
html[data-beautify-agy] [data-composer-card] > [class*="_row"] [class*="_standardControls"]:not([hidden]) {
  display: contents !important;
}
html[data-beautify-agy] [data-composer-card] > [class*="_row"] [hidden] {
  display: none !important;
}
html[data-beautify-agy] [data-composer-card] > [class*="_row"] button[aria-haspopup="listbox"],
html[data-beautify-agy] [data-composer-card] > [class*="_row"] [class*="_add"] {
  order: 1 !important;
  flex: 0 0 auto !important;
}
html[data-beautify-agy] [data-composer-card] > [class*="_row"] [class*="_standardControls"] > [data-slot="conversation.input.model"],
html[data-beautify-agy] [data-composer-card] > [class*="_row"] [class*="_standardControls"] > :has(button[aria-haspopup="menu"]),
html[data-beautify-agy] [data-composer-card] > [class*="_row"] [class*="_standardControls"] > :has(button[class*="trigger"]) {
  order: 2 !important;
  flex: 0 1 auto !important;
  width: auto !important;
  min-width: 0 !important;
  max-width: 100% !important;
}
html[data-beautify-agy] [data-composer-card] > [class*="_row"] [class*="_standardControls"] button[aria-haspopup="menu"],
html[data-beautify-agy] [data-composer-card] > [class*="_row"] [class*="_standardControls"] button[class*="_trigger"] {
  min-width: 0 !important;
  max-width: 100% !important;
  overflow: hidden !important;
}
html[data-beautify-agy] [data-composer-card] > [class*="_row"] [data-slot="conversation.input.left"] {
  order: 3 !important;
  flex: 0 0 auto !important;
}
html[data-beautify-agy] [data-composer-card] > [class*="_row"] [class*="_modes"] > :first-child,
html[data-beautify-agy] [data-composer-card] > [class*="_row"] [data-slot="conversation.input.permission"] {
  order: 4 !important;
  margin-left: auto !important;
  flex: 0 0 auto !important;
}
html[data-beautify-agy] [data-composer-card] > [class*="_row"] [class*="_modes"] > :nth-child(2),
html[data-beautify-agy] [data-composer-card] > [class*="_row"] [data-slot="conversation.input.plan"] {
  order: 5 !important;
  flex: 0 0 auto !important;
}
html[data-beautify-agy] [data-composer-card] > [class*="_row"] [class*="_standardControls"] > :not([data-slot="conversation.input.model"]):not(:has(button[aria-haspopup="menu"])):not(:has(button[class*="trigger"])) {
  order: 6 !important;
  flex: 0 0 auto !important;
}
html[data-beautify-agy] [data-composer-card] > [class*="_row"] > [class*="_trailing"] > [class*="_activity"] {
  order: 7 !important;
}
html[data-beautify-agy] [data-composer-card] > [class*="_row"] > [class*="_trailing"] > button,
html[data-beautify-agy] [data-composer-card] > [class*="_row"] button[class*="_primary"],
html[data-beautify-agy] [data-composer-card] > [class*="_row"] > [class*="_trailing"] > button[aria-busy] {
  order: 8 !important;
  flex: 0 0 auto !important;
}

/* ---- unified capsule cards for model & permission triggers (understated neutral, zero double shadow) ---- */
html[data-beautify-agy] [data-composer-card] > [class*="_row"] [class*="_modes"] button[class*="_trigger"],
html[data-beautify-agy] [data-composer-card] > [class*="_row"] [class*="_standardControls"] button[class*="_trigger"],
html[data-beautify-agy] [data-composer-card] > [class*="_row"] button[aria-haspopup="menu"] {
  height: 28px !important;
  padding: 0 8px 0 10px !important;
  border-radius: 9px !important;
  border: 1px solid var(--b-agy-line) !important;
  background-color: color-mix(in srgb, var(--dsw-alias-label-primary) 3%, var(--dsw-alias-bg-layer-2, #ffffff)) !important;
  background-image: none !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.8), 0 1px 2px rgba(15, 23, 42, 0.03) !important;
  color: var(--dsw-alias-label-secondary) !important;
  transform: none !important;
  scale: 1 !important;
  translate: none !important;
  transition: background-color var(--b-dur-fade, 155ms) ease, border-color var(--b-dur-fade, 155ms) ease, color var(--b-dur-fade, 155ms) ease, transform var(--b-dur-press, 125ms) cubic-bezier(0.23, 1, 0.32, 1) !important;
}
html[data-beautify-agy] body[data-ds-dark-theme] [data-composer-card] > [class*="_row"] [class*="_modes"] button[class*="_trigger"],
html[data-beautify-agy] body[data-ds-dark-theme] [data-composer-card] > [class*="_row"] [class*="_standardControls"] button[class*="_trigger"],
html[data-beautify-agy] body[data-ds-dark-theme] [data-composer-card] > [class*="_row"] button[aria-haspopup="menu"] {
  background-color: color-mix(in srgb, #ffffff 4.5%, var(--dsw-alias-bg-layer-2, #1b1e24)) !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.05), 0 1px 2px rgba(0, 0, 0, 0.24) !important;
}
/* Child spans/icons inside triggers must NEVER paint their own hover wash or shadow. */
html[data-beautify-agy] [data-composer-card] > [class*="_row"] [class*="_modes"] button[class*="_trigger"] *,
html[data-beautify-agy] [data-composer-card] > [class*="_row"] [class*="_standardControls"] button[class*="_trigger"] *,
html[data-beautify-agy] [data-composer-card] > [class*="_row"] button[aria-haspopup="menu"] * {
  background: transparent !important;
  background-image: none !important;
  border-color: transparent !important;
  box-shadow: none !important;
}
/* Lock trailing chevron/busy-dot slot width on model button so switching models never shifts width. */
html[data-beautify-agy] [data-composer-card] > [class*="_row"] button[aria-haspopup="menu"] > :last-child {
  width: 14px !important;
  height: 14px !important;
  flex: none !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
}
@media (hover: hover) and (pointer: fine) {
  html[data-beautify-agy] [data-composer-card] > [class*="_row"] [class*="_modes"] button[class*="_trigger"]:hover:not(:disabled),
  html[data-beautify-agy] [data-composer-card] > [class*="_row"] [class*="_standardControls"] button[class*="_trigger"]:hover:not(:disabled),
  html[data-beautify-agy] [data-composer-card] > [class*="_row"] button[aria-haspopup="menu"]:hover:not(:disabled) {
    background-color: color-mix(in srgb, var(--dsw-alias-label-primary) 5.5%, var(--dsw-alias-bg-layer-2, #ffffff)) !important;
    border-color: color-mix(in srgb, var(--dsw-alias-label-primary) 13%, transparent) !important;
    color: var(--dsw-alias-label-primary) !important;
    transform: none !important;
  }
  html[data-beautify-agy] body[data-ds-dark-theme] [data-composer-card] > [class*="_row"] [class*="_modes"] button[class*="_trigger"]:hover:not(:disabled),
  html[data-beautify-agy] body[data-ds-dark-theme] [data-composer-card] > [class*="_row"] [class*="_standardControls"] button[class*="_trigger"]:hover:not(:disabled),
  html[data-beautify-agy] body[data-ds-dark-theme] [data-composer-card] > [class*="_row"] button[aria-haspopup="menu"]:hover:not(:disabled) {
    background-color: color-mix(in srgb, #ffffff 7.5%, var(--dsw-alias-bg-layer-2, #1b1e24)) !important;
    border-color: color-mix(in srgb, #ffffff 14%, transparent) !important;
  }
}
html[data-beautify-agy] [data-composer-card] > [class*="_row"] [class*="_modes"] button[class*="_trigger"][aria-expanded="true"],
html[data-beautify-agy] [data-composer-card] > [class*="_row"] [class*="_standardControls"] button[class*="_trigger"][aria-expanded="true"],
html[data-beautify-agy] [data-composer-card] > [class*="_row"] button[aria-haspopup="menu"][aria-expanded="true"] {
  border-color: var(--b-agy-line-strong) !important;
  background-color: color-mix(in srgb, var(--dsw-alias-label-primary) 6.5%, var(--dsw-alias-bg-layer-2, #ffffff)) !important;
  color: var(--dsw-alias-label-primary) !important;
  transform: none !important;
}
html[data-beautify-agy] body[data-ds-dark-theme] [data-composer-card] > [class*="_row"] [class*="_modes"] button[class*="_trigger"][aria-expanded="true"],
html[data-beautify-agy] body[data-ds-dark-theme] [data-composer-card] > [class*="_row"] [class*="_standardControls"] button[class*="_trigger"][aria-expanded="true"],
html[data-beautify-agy] body[data-ds-dark-theme] [data-composer-card] > [class*="_row"] button[aria-haspopup="menu"][aria-expanded="true"] {
  background-color: color-mix(in srgb, #ffffff 8.5%, var(--dsw-alias-bg-layer-2, #1b1e24)) !important;
}
html[data-beautify-agy] [data-composer-card] > [class*="_row"] [class*="_modes"] button[class*="_trigger"]:active:not(:disabled),
html[data-beautify-agy] [data-composer-card] > [class*="_row"] [class*="_standardControls"] button[class*="_trigger"]:active:not(:disabled),
html[data-beautify-agy] [data-composer-card] > [class*="_row"] button[aria-haspopup="menu"]:active:not(:disabled) {
  transform: scale(0.955) !important;
}
html[data-beautify-agy] [data-composer-card] > [class*="_row"] [class*="_modes"] button[class*="_trigger"]:focus-visible,
html[data-beautify-agy] [data-composer-card] > [class*="_row"] [class*="_standardControls"] button[class*="_trigger"]:focus-visible,
html[data-beautify-agy] [data-composer-card] > [class*="_row"] button[aria-haspopup="menu"]:focus-visible {
  outline: 2px solid color-mix(in srgb, var(--dsw-alias-label-primary) 26%, transparent) !important;
  outline-offset: 1px !important;
}

/* ---- voice-input mic trigger: clean ghost icon button (no capsule border) ---- */
html[data-beautify-agy] [data-composer-card] > [class*="_row"] [class*="_activity"] button[class*="_trigger"] {
  width: 28px !important;
  height: 28px !important;
  padding: 0 !important;
  border: 0 !important;
  border-radius: 8px !important;
  background-color: transparent !important;
  box-shadow: none !important;
  color: var(--dsw-alias-label-secondary) !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  transition: background-color 140ms ease, color 140ms ease !important;
}
@media (hover: hover) and (pointer: fine) {
  html[data-beautify-agy] [data-composer-card] > [class*="_row"] [class*="_activity"] button[class*="_trigger"]:hover:not(:disabled) {
    background-color: color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent) !important;
    color: var(--dsw-alias-label-primary) !important;
  }
}

/* ---- narrow-width / open-sidebar progressive collapse inside composer row ---- */
@container (max-width: 560px) {
  html[data-beautify-agy] [data-composer-card] > [class*="_row"] .beauty-stat-item[data-kind="quota"] {
    display: none !important;
  }
}
@container (max-width: 490px) {
  html[data-beautify-agy] [data-composer-card] > [class*="_row"] .beauty-stat-item[data-kind="speed"] {
    display: none !important;
  }
}
@container (max-width: 440px) {
  html[data-beautify-agy] [data-composer-card] > [class*="_row"] .beauty-bar {
    display: none !important;
  }
  html[data-beautify-agy] [data-composer-card] > [class*="_row"] [class*="_modes"] button[class*="_trigger"],
  html[data-beautify-agy] [data-composer-card] > [class*="_row"] [class*="_standardControls"] button[class*="_trigger"],
  html[data-beautify-agy] [data-composer-card] > [class*="_row"] button[aria-haspopup="menu"] {
    padding: 0 6px 0 8px !important;
  }
  html[data-beautify-agy] [data-composer-card] > [class*="_row"] [class*="_86kJGG_triggerLabel"] {
    display: none !important;
  }
}
@container (max-width: 340px) {
  html[data-beautify-agy] [data-composer-card] > [class*="_row"] [class*="_9r0rkG_triggerEffort"] {
    display: none !important;
  }
}

html[data-beautify-agy] .beauty-bar svg {
  width: 15px !important;
  height: 15px !important;
  display: block !important;
  flex: 0 0 auto !important;
  color: inherit !important;
  stroke: currentColor !important;
  fill: none !important;
}

html[data-beautify-agy] [data-beauty-flat] {
  display: contents !important;
}
html[data-beautify-agy] [data-beauty-flat][hidden] {
  display: none !important;
}
html[data-beautify-agy] [data-beauty-row] {
  flex-wrap: nowrap !important;
  gap: 8px !important;
  align-items: center !important;
  justify-content: flex-start !important;
}

html[data-beautify-agy] [data-composer-seat] {
  padding-bottom: 18px !important;
}

/* ---- model / effort / permission wrappers stay transparent ---------------------------- */

/* ---- placeholder + the little inline decorations ------------------------------------- */
html[data-beautify-agy] [data-composer-placeholder] {
  color: color-mix(in srgb, var(--dsw-alias-label-tertiary) 86%, transparent) !important;
}
html[data-beautify-agy] [data-composer-quote] {
  border-left: 2px solid color-mix(in srgb, var(--b-accent) 55%, transparent) !important;
  border-radius: 3px !important;
}
html[data-beautify-agy] [data-composer-chip] {
  border-radius: 7px !important;
  box-shadow: inset 0 1px 0 #ffffff14;
}

/* ---- the send & stop primary buttons (clean flat surface, zero neon glow) -------------- */
html[data-beautify-agy] [data-composer-card] button[aria-busy]:not([aria-haspopup]):not([class*="yTDIAG_"]):not([class*="n-Yh7q_"]),
html[data-beautify-agy] [data-composer-card] button[class*="_primary"] {
  border-radius: 999px !important;
  background-color: var(--b-accent) !important;
  background-image: none !important;
  color: #fff !important;
  transform: translateY(0) !important;
  box-shadow: none !important;
  transition: transform 140ms var(--b-ease, ease),
              filter 140ms var(--b-ease, ease) !important;
}
html[data-beautify-agy] [data-composer-card] button[aria-busy]:not([aria-haspopup]):not([class*="yTDIAG_"]):not([class*="n-Yh7q_"]):hover:not([disabled]),
html[data-beautify-agy] [data-composer-card] button[class*="_primary"]:hover:not([disabled]) {
  filter: brightness(1.06);
  transform: translateY(-1px) !important;
  box-shadow: none !important;
}
html[data-beautify-agy] [data-composer-card] button[aria-busy]:not([aria-haspopup]):not([class*="yTDIAG_"]):not([class*="n-Yh7q_"]):active:not([disabled]),
html[data-beautify-agy] [data-composer-card] button[class*="_primary"]:active:not([disabled]) {
  transform: scale(0.95) !important;
  filter: brightness(.97);
}
html[data-beautify-agy] [data-composer-card] button[aria-busy]:not([aria-haspopup]):not([class*="yTDIAG_"]):not([class*="n-Yh7q_"])[data-sending],
html[data-beautify-agy] [data-composer-card] button[class*="_primary"][data-sending] {
  background-color: color-mix(in srgb, var(--b-accent) 28%, transparent) !important;
  background-image: none !important;
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--b-accent) 40%, transparent) !important;
}

`;
