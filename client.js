/**
 * dsh-beautify — browser half.
 *
 * GENERATED FILE. Edit files under src/client/ and run `node scripts/build.mjs`.
 */
window.__ModuleLoader__.load({
  id: 'dsh-beautify-prism',
  factory(require) {
/* core/config.js — config store, ghost sweep, shared helpers */
    /* =====================================================================================
     * 0. CORE
     * =================================================================================== */
    const NS = 'dsh-beautify';
    const VERSION = '1.0.0';
    const CONFIG_KEY = NS + ':config';

    /* Every feature talks to the same document; one binding up here means a feature can never
       die from referencing a name that only some other setup happened to declare. */
    const doc = document;

    /**
     * Ghost sweep, before anything else.
     *
     * The client loader hot-swaps a bundle by evaluating it again. Whether the previous
     * instance is torn down first is not guaranteed, and a survivor keeps its own intervals
     * alive — it re-paints its caret at coordinates from a layout that no longer exists.
     * The result is two carets: one correct, one frozen mid-sentence forever.
     *
     * So: give the old instance a chance to unmount itself, then delete every node it built.
     */
    const purgeGhosts = () => {
      try {
        if (typeof window.__dshBeautifyDispose === 'function') window.__dshBeautifyDispose();
      } catch (_) {
        /* a broken old instance must not stop the new one */
      }
      window.__dshBeautifyDispose = null;
      try {
        window.document.querySelectorAll('[data-beautify-owned]').forEach((n) => n.remove());
      } catch (_) {
        /* no document yet */
      }
    };
    purgeGhosts();

    const readConfig = () => {
      try {
        const raw = window.localStorage.getItem(CONFIG_KEY);
        return raw ? JSON.parse(raw) : {};
      } catch (_) {
        return {};
      }
    };
    const writeConfig = (next) => {
      try {
        window.localStorage.setItem(CONFIG_KEY, JSON.stringify(next));
      } catch (_) {
        /* private mode / quota — keep the in-memory value */
      }
    };

    let config = readConfig();

    /**
     * Page open state lives at module scope so it survives a feature remount (which happens
     * on every config change): dragging a slider rebuilds the HUD, and the page must not
     * snap shut in the middle of it.
     */
    let beautyPageOpen = false;

    const configApi = {
      get: (key, fallback) => (config[key] === undefined ? fallback : config[key]),
      set(key, value) {
        config = { ...config, [key]: value };
        writeConfig(config);
        window.dispatchEvent(new CustomEvent(NS + ':reload', { detail: { key, value } }));
        return config;
      },
      toggle(id, defaultOn) {
        return configApi.set(id, !configApi.enabled(id, defaultOn));
      },
      enabled(id, defaultOn) {
        const v = config[id];
        return typeof v === 'boolean' ? v : defaultOn !== false;
      },
      reset() {
        config = {};
        writeConfig(config);
        window.dispatchEvent(new CustomEvent(NS + ':reload', { detail: {} }));
      },
      all: () => ({ ...config }),
    };

    const prefersReducedMotion = () =>
      !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    /**
     * Two token layers, both written to :root as CSS variables so features never hardcode
     * timings or colours (that is what breaks when light/dark themes swap):
     *   motion  — --b-dur-*, --b-ease-*, --b-glow
     *   palette — --b-accent, --b-caret, --b-accent-soft, --b-halo
     */

/* core/tokens.js — motion & palette design tokens */
    const MOTION_LEVELS = {
      off: { slide: 1, fade: 1, pop: 1, press: 1, drawer: 1, glow: 0, travel: 0 },
      subtle: { slide: 85, fade: 95, pop: 145, press: 90, drawer: 160, glow: 0.3, travel: 0.5 },
      balanced: { slide: 145, fade: 155, pop: 235, press: 125, drawer: 245, glow: 0.65, travel: 1 },
      ultra: { slide: 230, fade: 240, pop: 330, press: 165, drawer: 350, glow: 1, travel: 1.45 },
    };

    const PALETTES = {
      // Default. A clean blue that reads correctly on both the light and dark shell.
      cobalt: {
        label: '蓝 · Cobalt',
        accent: '#4f8dff',
        caret: '#4f8dff',
        soft: 'rgba(79,141,255,.42)',
        halo: 'rgba(79,141,255,.24)',
      },
      // Follows whatever the host theme calls "business primary" — DeepSeek blue.
      deepseek: {
        label: '蓝 · DeepSeek',
        accent: 'var(--dsw-alias-state-business-primary, #4176e6)',
        caret: 'var(--dsw-alias-state-business-primary, #4176e6)',
        soft: 'color-mix(in srgb, var(--dsw-alias-state-business-primary, #4176e6) 42%, transparent)',
        halo: 'color-mix(in srgb, var(--dsw-alias-state-business-primary, #4176e6) 24%, transparent)',
      },
      obsidian: {
        label: '紫 · Obsidian',
        accent: '#7c5cff',
        caret: '#8b74ff',
        soft: 'rgba(124,92,255,.42)',
        halo: 'rgba(124,92,255,.22)',
      },
      crystal: {
        label: '青 · Crystal',
        accent: '#38d0ff',
        caret: '#38d0ff',
        soft: 'rgba(56,208,255,.42)',
        halo: 'rgba(56,208,255,.20)',
      },
      ember: {
        label: '橙 · Ember',
        accent: '#ff7a45',
        caret: '#ff8a5c',
        soft: 'rgba(255,122,69,.42)',
        halo: 'rgba(255,122,69,.20)',
      },
      terminal: {
        label: '绿 · Terminal',
        accent: '#4ade80',
        caret: '#4ade80',
        soft: 'rgba(74,222,128,.42)',
        halo: 'rgba(74,222,128,.20)',
      },
    };
    const DEFAULT_PALETTE = 'cobalt';

    function applyTokens() {
      const root = document.documentElement;
      const level = configApi.get('motion', 'balanced');
      const m = MOTION_LEVELS[level] || MOTION_LEVELS.balanced;
      const reduced = prefersReducedMotion() || level === 'off';
      const slide = reduced ? 1 : m.slide;
      const fade = reduced ? 1 : m.fade;
      const pop = reduced ? 1 : m.pop;
      const press = reduced ? 1 : m.press;
      const drawer = reduced ? 1 : m.drawer;
      const travel = reduced ? 0 : m.travel;

      root.style.setProperty('--b-dur-slide', slide + 'ms');
      root.style.setProperty('--b-dur-fade', fade + 'ms');
      root.style.setProperty('--b-dur-quick', Math.max(1, Math.round(fade * 0.7)) + 'ms');
      root.style.setProperty('--b-dur-pop', pop + 'ms');
      root.style.setProperty('--b-dur-pop-exit', Math.max(1, Math.round(pop * 0.7)) + 'ms');
      root.style.setProperty('--b-dur-press', press + 'ms');
      root.style.setProperty('--b-dur-drawer', drawer + 'ms');
      root.style.setProperty('--b-travel', String(travel));
      root.style.setProperty('--b-glow', String(reduced ? 0 : m.glow));
      root.style.setProperty('--b-ease', 'cubic-bezier(.22,.61,.36,1)');
      root.style.setProperty('--b-ease-out', 'cubic-bezier(.16,1,.3,1)');
      root.style.setProperty('--b-ease-ui', 'cubic-bezier(0.23, 1, 0.32, 1)');
      root.style.setProperty('--b-ease-drawer', 'cubic-bezier(0.32, 0.72, 0, 1)');

      const key = configApi.get('palette', DEFAULT_PALETTE);
      const palette = PALETTES[key] || PALETTES[DEFAULT_PALETTE];
      root.style.setProperty('--b-accent', palette.accent);
      root.style.setProperty('--b-caret', palette.caret || palette.accent);
      root.style.setProperty('--b-accent-soft', palette.soft);
      root.style.setProperty('--b-halo', palette.halo);

      // Caret geometry controls. Both are read by the caret layer below; nothing else uses
      // them, so changing either repaints without touching any other feature.
      const cw = clamp(num(configApi.get('caretWidth', 2)), 1, 4);
      const cg = clamp(num(configApi.get('caretGlow', 0)), 0, 6);
      root.style.setProperty('--b-caret-w', cw + 'px');
      root.style.setProperty('--b-caret-glow', cg + 'px');

      // Surface material: how much of the page shows through a menu, and how much frost sits on
      // top of it. Two knobs, one place — every overlay reads these instead of hard-coding a
      // colour, so "solid" and "glass" become a slider rather than a rewrite.
      const sa = clamp(num(configApi.get('surfaceAlpha', 88)), 40, 100);
      const sb = clamp(num(configApi.get('surfaceBlur', 10)), 0, 30);
      root.style.setProperty('--b-surface-alpha', sa + '%');
      root.style.setProperty('--b-surface-blur', sb + 'px');
      root.style.setProperty('--b-surface-saturate', sb > 0 ? '140%' : '100%');

      // Take over two of the host's own appearance knobs. Writing them on <html> *and* <body>
      // matters: the theme package declares them on body, and a rule on body beats an inline
      // style on html for the body subtree. 0 means "leave the official setting alone".
      const textSize = num(configApi.get('fontSize', 0));
      const codeSize = num(configApi.get('codeFontSize', 0));
      for (const target of [document.documentElement, document.body]) {
        if (!target) continue;
        if (textSize > 0) target.style.setProperty('--dsh-content-font-size', textSize + 'px');
        else target.style.removeProperty('--dsh-content-font-size');
        if (codeSize > 0) target.style.setProperty('--dsh-code-font-size', codeSize + 'px');
        else target.style.removeProperty('--dsh-code-font-size');
      }

      root.setAttribute('data-beautify-motion', level);
      root.setAttribute('data-beautify-palette', PALETTES[key] ? key : DEFAULT_PALETTE);
    }

    /** Every resource a feature creates goes through `env`, so dispose is one flat sweep. */

/* core/env.js — feature lifecycle & resource bucket */
    function createEnv() {
      const cleanups = [];
      const env = {
        doc: document,
        win: window,
        config: configApi,
        style(cssText, id) {
          const el = document.createElement('style');
          el.setAttribute('data-beautify-owned', '');
          if (id) el.id = id;
          el.textContent = cssText;
          (document.head || document.documentElement).appendChild(el);
          cleanups.push(() => el.remove());
          return el;
        },
        el(tag, props, parent) {
          const node = document.createElement(tag);
          node.setAttribute('data-beautify-owned', '');
          if (props) {
            for (const k of Object.keys(props)) {
              const v = props[k];
              if (k === 'style' && v && typeof v === 'object') Object.assign(node.style, v);
              else if (k === 'text') node.textContent = v;
              else if (k.startsWith('on') && typeof v === 'function') {
                node.addEventListener(k.slice(2), v);
              } else if (v !== null && v !== undefined) node.setAttribute(k, String(v));
            }
          }
          (parent || document.body).appendChild(node);
          cleanups.push(() => node.remove());
          return node;
        },
        on(target, type, fn, opts) {
          target.addEventListener(type, fn, opts);
          cleanups.push(() => target.removeEventListener(type, fn, opts));
        },
        dispose(fn) {
          cleanups.push(fn);
        },
      };
      env.teardown = () => {
        for (let i = cleanups.length - 1; i >= 0; i--) {
          try {
            cleanups[i]();
          } catch (_) {
            /* one feature must never break teardown of the others */
          }
        }
        cleanups.length = 0;
      };
      return env;
    }

    const raf = (fn) => window.requestAnimationFrame(fn);
    const cancelRaf = (h) => window.cancelAnimationFrame(h);
    const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);
    const num = (v) => parseFloat(v) || 0;
    const now = () =>
      window.performance && window.performance.now ? window.performance.now() : Date.now();

/* settings/styles.js — Beautify settings page styles */
    const SETTINGS_PAGE_CSS = [
            '@keyframes beauty-page-in {',
            '  from { opacity: 0; transform: translate3d(0, 6px, 0); }',
            '  to { opacity: 1; transform: translate3d(0, 0, 0); }',
            '}',
            '.beauty-page-root {',
            '  height: 100%; width: 100%; display: flex; flex-direction: column;',
            '  background: var(--dsw-alias-bg-base, #f8fafc);',
            '  color: var(--dsw-alias-label-primary, #0f172a);',
            '  font-family: var(--dsw-font-family, inherit);',
            '  animation: beauty-page-in 180ms cubic-bezier(0.23, 1, 0.32, 1) both;',
            '}',
            '.beauty-page-head {',
            '  flex: none; height: 54px; display: flex; align-items: center;',
            '  background: var(--dsw-alias-bg-base, #f8fafc);',
            '}',
            '.beauty-page-head-inner {',
            '  width: 100%; max-width: 780px; margin: 0 auto; padding: 0 28px;',
            '  display: flex; align-items: center; justify-content: space-between; gap: 16px;',
            '  box-sizing: border-box;',
            '}',
            '.beauty-page-brand { display: flex; align-items: center; gap: 10px; }',
            '.beauty-page-icon {',
            '  width: 28px; height: 28px; border-radius: 8px; display: grid; place-items: center;',
            '  color: var(--b-accent, #4f8dff);',
            '  background: color-mix(in srgb, var(--b-accent, #4f8dff) 12%, transparent);',
            '}',
            '.beauty-page-title {',
            '  margin: 0; font-size: 16px; font-weight: 600; letter-spacing: -0.015em;',
            '  color: var(--dsw-alias-label-primary, #0f172a);',
            '}',
            '.beauty-page-ver {',
            '  font: 500 11px/1 ui-monospace, SFMono-Regular, Consolas, monospace;',
            '  font-variant-numeric: tabular-nums;',
            '  color: var(--dsw-alias-label-tertiary, #64748b);',
            '  padding: 3px 7px; border-radius: 6px;',
            '  border: 1px solid var(--b-agy-line, rgba(15, 23, 42, 0.08));',
            '}',
            '.beauty-page-reset {',
            '  border: 1px solid var(--b-agy-line, rgba(15, 23, 42, 0.12));',
            '  border-radius: 8px; background: transparent; flex: none;',
            '  color: var(--dsw-alias-label-secondary, #475569);',
            '  font: 500 12.5px/1 inherit; padding: 7px 13px; cursor: pointer;',
            '  transition: background-color 140ms ease, color 140ms ease, transform 120ms cubic-bezier(0.23, 1, 0.32, 1);',
            '}',
            '@media (hover: hover) and (pointer: fine) {',
            '  .beauty-page-reset:hover {',
            '    background: color-mix(in srgb, var(--dsw-alias-label-primary) 6%, transparent);',
            '    color: var(--dsw-alias-label-primary);',
            '  }',
            '}',
            '.beauty-page-reset:active { transform: scale(0.97); }',
            '.beauty-primary-btn {',
            '  border: 0; border-radius: 8px; padding: 8px 14px; cursor: pointer;',
            '  background: var(--b-accent, #4f8dff); color: #ffffff;',
            '  font: 500 12.5px/1 inherit; flex: none;',
            '  transition: filter 140ms ease, transform 120ms cubic-bezier(0.23, 1, 0.32, 1);',
            '}',
            '.beauty-primary-btn:active { transform: scale(0.97); }',
            '.beauty-page-reset:focus-visible, .beauty-primary-btn:focus-visible, .beauty-subnav-btn:focus-visible, .beauty-sw:focus-visible, .beauty-seg-btn:focus-visible, .beauty-swatch:focus-visible {',
            '  outline: 2px solid color-mix(in srgb, var(--b-accent, #4f8dff) 55%, transparent);',
            '  outline-offset: 2px;',
            '}',
            '.beauty-subnav-bar {',
            '  flex: none; width: 100%;',
            '  border-bottom: 1px solid var(--b-agy-line, rgba(15, 23, 42, 0.08));',
            '  background: var(--dsw-alias-bg-base, #f8fafc);',
            '}',
            '.beauty-subnav {',
            '  width: 100%; max-width: 780px; margin: 0 auto; padding: 0 28px;',
            '  box-sizing: border-box;',
            '  display: flex; flex-direction: row; align-items: center; gap: 4px;',
            '  overflow-x: auto; scrollbar-width: none; -webkit-overflow-scrolling: touch;',
            '}',
            '.beauty-subnav::-webkit-scrollbar { display: none; }',
            '.beauty-subnav-btn {',
            '  position: relative; display: inline-flex; align-items: center; gap: 7px;',
            '  flex: none; white-space: nowrap;',
            '  padding: 10px 12px 11px; border: 0; border-radius: 8px 8px 0 0; background: transparent;',
            '  color: var(--dsw-alias-label-secondary, #475569);',
            '  font: 500 13px/1.2 inherit; text-align: left; cursor: pointer;',
            '  transition: background-color 140ms ease, color 140ms ease;',
            '}',
            '.beauty-subnav-btn::after {',
            "  content: ''; position: absolute; left: 8px; right: 8px; bottom: 0; height: 2px;",
            '  border-radius: 2px 2px 0 0; background: var(--b-accent, #4f8dff);',
            '  transform: scaleX(0); transform-origin: center;',
            '  transition: transform 180ms cubic-bezier(0.23, 1, 0.32, 1);',
            '}',
            '.beauty-subnav-ic { display: inline-flex; align-items: center; justify-content: center; flex: none; opacity: 0.78; }',
            '@media (hover: hover) and (pointer: fine) {',
            '  .beauty-subnav-btn:hover { background: color-mix(in srgb, var(--dsw-alias-label-primary) 4.5%, transparent); color: var(--dsw-alias-label-primary); }',
            '}',
            '.beauty-subnav-btn[data-active="1"] {',
            '  background: transparent;',
            '  color: var(--b-accent, #4f8dff);',
            '}',
            '.beauty-subnav-btn[data-active="1"]::after { transform: scaleX(1); }',
            '.beauty-subnav-btn[data-active="1"] .beauty-subnav-ic { opacity: 1; }',
            '.beauty-page-scroll {',
            '  flex: 1; min-width: 0; min-height: 0; overflow-y: auto; overscroll-behavior: contain;',
            '}',
            '.beauty-page-col {',
            '  width: 100%; max-width: 780px; margin: 0 auto;',
            '  padding: 22px 28px 56px; box-sizing: border-box;',
            '}',
            '.beauty-tab-pane { display: flex; flex-direction: column; gap: 22px; }',
            '.beauty-tab-pane[hidden] { display: none !important; }',
            '@media (max-width: 680px) {',
            '  .beauty-page-head-inner, .beauty-subnav, .beauty-page-col { padding-left: 16px; padding-right: 16px; }',
            '  .beauty-page-col { padding-top: 16px; padding-bottom: 40px; }',
            '  .beauty-row-item { flex-wrap: wrap; gap: 12px; }',
            '  .beauty-slide, .beauty-text-input { width: 100%; }',
            '}',
            '.beauty-group { display: flex; flex-direction: column; gap: 10px; }',
            '.beauty-group-hdr { padding: 0 2px; }',
            '.beauty-group-title {',
            '  margin: 0; font-size: 13.5px; font-weight: 600; letter-spacing: -0.01em;',
            '  color: var(--dsw-alias-label-primary, #0f172a);',
            '}',
            '.beauty-group-hint {',
            '  margin: 3px 0 0; font-size: 12px; line-height: 1.5;',
            '  color: var(--dsw-alias-label-tertiary, #64748b);',
            '}',
            '.beauty-group-card {',
            '  background: var(--dsw-alias-bg-layer-2, #ffffff);',
            '  border: 1px solid var(--b-agy-line, rgba(15, 23, 42, 0.08));',
            '  border-radius: 14px; overflow: hidden;',
            '}',
            '.beauty-row-item {',
            '  display: flex; align-items: center; justify-content: space-between; gap: 20px;',
            '  min-height: 54px; padding: 11px 16px; box-sizing: border-box;',
            '}',
            '.beauty-row-item[hidden] { display: none !important; }',
            '.beauty-row-item + .beauty-row-item:not([hidden]) {',
            '  border-top: 1px solid var(--b-agy-line, rgba(15, 23, 42, 0.08));',
            '}',
            '.beauty-row-copy { display: flex; flex-direction: column; gap: 2px; min-width: 0; }',
            '.beauty-row-label {',
            '  font-size: 13.5px; font-weight: 500; line-height: 1.35;',
            '  color: var(--dsw-alias-label-primary, #0f172a);',
            '}',
            '.beauty-row-hint {',
            '  font-size: 12px; line-height: 1.45;',
            '  color: var(--dsw-alias-label-tertiary, #64748b);',
            '}',
            '.beauty-sw {',
            '  position: relative; width: 38px; height: 22px; border-radius: 9999px; corner-shape: round !important; border: 0; padding: 0;',
            '  cursor: pointer; flex: none;',
            '  background: color-mix(in srgb, var(--dsw-alias-label-primary) 16%, transparent);',
            '  transition: background-color var(--b-dur-fade, 155ms) cubic-bezier(0.23, 1, 0.32, 1), transform var(--b-dur-press, 125ms) cubic-bezier(0.23, 1, 0.32, 1);',
            '}',
            '.beauty-sw:active { transform: scale(0.95); }',
            '.beauty-sw::after {',
            "  content: ''; position: absolute; top: 3px; left: 3px; width: 16px; height: 16px;",
            '  border-radius: 50%; corner-shape: round !important; background: #ffffff; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.24);',
            '  transition: transform var(--b-dur-slide, 145ms) cubic-bezier(0.23, 1, 0.32, 1);',
            '}',
            '.beauty-sw[data-on="1"] { background: var(--b-accent, #4f8dff); }',
            '.beauty-sw[data-on="1"]::after { transform: translate3d(16px, 0, 0); }',
            '.beauty-slide { display: flex; align-items: center; gap: 12px; width: 216px; flex: none; }',
            '.beauty-slide input[type="range"] {',
            '  -webkit-appearance: none; appearance: none; width: 100%; height: 4px; border-radius: 9999px; corner-shape: round !important;',
            '  background: linear-gradient(90deg, var(--b-accent, #4f8dff) var(--pct, 0%), color-mix(in srgb, var(--dsw-alias-label-primary) 14%, transparent) var(--pct, 0%));',
            '  outline: none; cursor: pointer;',
            '}',
            '.beauty-slide input[type="range"]::-webkit-slider-thumb {',
            '  -webkit-appearance: none; appearance: none; width: 16px; height: 16px;',
            '  border-radius: 50%; corner-shape: round !important; background: #ffffff; border: 2px solid var(--b-accent, #4f8dff);',
            '  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.24);',
            '  transition: transform var(--b-dur-press, 125ms) cubic-bezier(0.23, 1, 0.32, 1);',
            '}',
            '.beauty-slide input[type="range"]:active::-webkit-slider-thumb { transform: scale(1.12); }',
            '.beauty-slide-val {',
            '  width: 48px; text-align: right; flex: none;',
            '  font: 500 12px/1 ui-monospace, SFMono-Regular, Consolas, monospace;',
            '  font-variant-numeric: tabular-nums;',
            '  color: var(--dsw-alias-label-secondary, #475569);',
            '}',
            '.beauty-seg {',
            '  display: inline-flex; gap: 2px; padding: 3px; border-radius: 9px; flex: none;',
            '  background: color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent);',
            '}',
            '.beauty-seg-btn {',
            '  border: 0; border-radius: 6px; background: transparent;',
            '  color: var(--dsw-alias-label-tertiary, #64748b);',
            '  font: 500 12px/1 inherit; padding: 6px 12px; cursor: pointer;',
            '  transition: background-color 140ms ease, color 140ms ease;',
            '}',
            '@media (hover: hover) and (pointer: fine) {',
            '  .beauty-seg-btn:hover { color: var(--dsw-alias-label-primary); }',
            '}',
            '.beauty-seg-btn[data-on="1"] {',
            '  background: var(--dsw-alias-bg-layer-2, #ffffff);',
            '  color: var(--dsw-alias-label-primary, #0f172a);',
            '  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);',
            '}',
            'body[data-ds-dark-theme] .beauty-seg-btn[data-on="1"] {',
            '  background: color-mix(in srgb, #ffffff 12%, var(--dsw-alias-bg-layer-2, #16181d));',
            '  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.35);',
            '}',
            '.beauty-swatches-wrap { display: flex; align-items: center; gap: 12px; flex: none; }',
            '.beauty-palette-name {',
            '  font-size: 12px; color: var(--dsw-alias-label-tertiary, #64748b); white-space: nowrap;',
            '}',
            '.beauty-swatches { display: flex; gap: 9px; align-items: center; }',
            '.beauty-swatch {',
            '  width: 20px; height: 20px; padding: 0; border-radius: 50%; cursor: pointer;',
            '  border: 0; background: var(--sw);',
            '  box-shadow: inset 0 0 0 1px rgba(127, 127, 127, 0.35);',
            '  transition: transform 140ms cubic-bezier(0.23, 1, 0.32, 1), box-shadow 140ms ease;',
            '}',
            '@media (hover: hover) and (pointer: fine) {',
            '  .beauty-swatch:hover { transform: scale(1.12); }',
            '}',
            '.beauty-swatch[data-on="1"] {',
            '  box-shadow: inset 0 0 0 1px rgba(127, 127, 127, 0.2),',
            '              0 0 0 2px var(--dsw-alias-bg-layer-2, #ffffff),',
            '              0 0 0 3.5px var(--b-accent, #4f8dff);',
            '}',
            '.beauty-quota-status {',
            '  display: flex; align-items: center; justify-content: space-between; gap: 16px;',
            '  padding: 16px;',
            '}',
            '.beauty-quota-kpi { display: flex; flex-direction: column; gap: 4px; min-width: 0; }',
            '.beauty-quota-big { font-size: 24px; font-weight: 600; letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }',
            '.beauty-quota-meta { font-size: 12px; color: var(--dsw-alias-label-tertiary, #64748b); }',
            '.beauty-select {',
            '  width: 220px; height: 34px; padding: 0 28px 0 10px; border-radius: 8px; box-sizing: border-box;',
            '  border: 1px solid var(--b-agy-line, rgba(15, 23, 42, 0.14));',
            '  background: var(--dsw-alias-bg-base, #f8fafc);',
            '  color: var(--dsw-alias-label-primary, #0f172a);',
            '  font: 400 12.5px/1.3 inherit; outline: none; cursor: pointer;',
            '  transition: border-color 140ms ease;',
            '}',
            '.beauty-select:focus { border-color: var(--b-accent, #4f8dff); }',
            '.beauty-text-input {',
            '  width: 220px; padding: 7px 10px; border-radius: 8px; box-sizing: border-box;',
            '  border: 1px solid var(--b-agy-line, rgba(15, 23, 42, 0.14));',
            '  background: var(--dsw-alias-bg-base, #f8fafc);',
            '  color: var(--dsw-alias-label-primary, #0f172a);',
            '  font: 400 12.5px/1.3 inherit; outline: none;',
            '}',
            '.beauty-text-input:focus { border-color: var(--b-accent, #4f8dff); }',
            '.beauty-key-wrap { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; justify-content: flex-end; }',
            '.beauty-key-mask {',
            '  font: 500 11px/1 ui-monospace, SFMono-Regular, Consolas, monospace;',
            '  padding: 4px 7px; border-radius: 6px;',
            '  background: color-mix(in srgb, var(--b-accent, #4f8dff) 10%, transparent);',
            '  color: var(--b-accent, #4f8dff);',
            '}',
            '.beauty-form-actions {',
            '  display: flex; align-items: center; justify-content: flex-end; gap: 10px;',
            '  padding: 12px 16px; border-top: 1px solid var(--b-agy-line, rgba(15, 23, 42, 0.08));',
            '}',
            '.beauty-save-msg { margin-right: auto; font-size: 12px; color: var(--dsw-alias-label-tertiary, #64748b); }',
            '.beauty-credit-link {',
            '  font-size: 12px; font-weight: 500; color: var(--b-accent, #4f8dff);',
            '  text-decoration: none; white-space: nowrap; flex: none;',
            '}',
            '.beauty-credit-link:hover { text-decoration: underline; }',
            '.beauty-scheme-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; padding: 12px 14px; }',
            '.beauty-scheme-card { display: flex; flex-direction: column; gap: 8px; padding: 8px; border-radius: 10px; border: 1px solid var(--b-agy-line, rgba(15, 23, 42, 0.1)); background: transparent; cursor: pointer; text-align: left; color: inherit; font: inherit; transition: border-color 140ms ease, background-color 140ms ease, transform 120ms cubic-bezier(0.23, 1, 0.32, 1); }',
            '.beauty-scheme-card[data-on="1"] { border-color: var(--b-accent, #4f8dff); background: color-mix(in srgb, var(--b-accent, #4f8dff) 7%, transparent); }',
            '.beauty-scheme-card:active { transform: scale(0.985); }',
            '.beauty-scheme-thumb { position: relative; height: 44px; border-radius: 7px; overflow: hidden; border: 1px solid var(--b-agy-line, rgba(15, 23, 42, 0.1)); }',
            '.beauty-scheme-thumb-sb { position: absolute; inset: 0 auto 0 0; width: 32%; border-right: 1px solid rgba(128, 128, 128, 0.18); }',
            '.beauty-scheme-thumb-bar { position: absolute; left: 5px; top: 10px; width: 2.5px; height: 12px; border-radius: 999px; }',
            '.beauty-scheme-meta { display: flex; flex-direction: column; gap: 1px; }',
            '.beauty-scheme-name { font-size: 12.5px; font-weight: 500; color: var(--dsw-alias-label-primary, #0f172a); }',
            '.beauty-scheme-desc { font-size: 11px; color: var(--dsw-alias-label-tertiary, #64748b); }',
            '.beauty-text-wrap { flex: 0 0 auto; width: 170px; max-width: 48%; }',
            '.beauty-text-input { width: 100%; box-sizing: border-box; height: 30px; padding: 0 10px; border-radius: 8px; border: 1px solid var(--b-agy-line, rgba(15, 23, 42, 0.12)); background: color-mix(in srgb, var(--dsw-alias-label-primary) 3%, transparent); color: var(--dsw-alias-label-primary, #0f172a); font: 400 12px/1 inherit; outline: none; transition: border-color 140ms ease, background-color 140ms ease; }',
            '.beauty-text-input:focus-visible { border-color: var(--b-accent, #4f8dff); }',
            '@media (max-width: 540px) { .beauty-scheme-grid { grid-template-columns: 1fr; } }',
            '@media (prefers-reduced-motion: reduce) {',
            '  .beauty-page-root { animation: beauty-page-in 150ms ease both; transform: none !important; }',
            '  .beauty-sw, .beauty-sw::after, .beauty-swatch, .beauty-page-reset, .beauty-subnav-btn::after { transition-duration: 150ms !important; }',
            '}',
    ].join('\n');

/* settings/tabs/quota.js — Quota & balance configuration tab */
    function buildQuotaTab(pane, ui) {
      const { addEl, listen, group, row } = ui;
      const gQuotaLive = group(pane, '实时额度状态', 'API Key 仅保存在宿主本地 ~/.dsh/dsh-beautify-quota.json，不会暴露到前端。');
      const qStatusRow = addEl('div', { class: 'beauty-quota-status' }, gQuotaLive);
      const qKpiWrap = addEl('div', { class: 'beauty-quota-kpi' }, qStatusRow);
      const qValEl = addEl('b', { class: 'beauty-quota-big', text: '—' }, qKpiWrap);
      const qMetaEl = addEl('span', { class: 'beauty-quota-meta', text: '正在读取…' }, qKpiWrap);
      const qRefreshBtn = addEl('button', { class: 'beauty-page-reset', type: 'button', text: '立即刷新' }, qStatusRow);

      const gQuotaCfg = group(pane, '数据源配置', '支持 DeepSeek 官方 /user/balance 及 OpenAI 兼容接口。');
      let curMode = 'auto';
      const modeRow = row(gQuotaCfg, '查询模式', '自动检测会优先读取已保存的 Key 或系统环境变量');
      const modeSeg = addEl('div', { class: 'beauty-seg', role: 'radiogroup' }, modeRow);
      const modeBtns = [];
      for (const m of [
        { value: 'auto', label: '自动' },
        { value: 'deepseek', label: 'DeepSeek 官方' },
        { value: 'openai', label: 'OpenAI 兼容' },
      ]) {
        const b = addEl('button', { class: 'beauty-seg-btn', type: 'button', role: 'radio', 'data-value': m.value, text: m.label }, modeSeg);
        listen(b, 'click', () => {
          curMode = m.value;
          paintMode();
        });
        modeBtns.push(b);
      }

      const urlRow = row(gQuotaCfg, '接口 Base URL', 'OpenAI 兼容接口必填，例如 https://api.example.com/v1');
      const urlInput = addEl('input', {
        class: 'beauty-text-input',
        type: 'url',
        placeholder: 'https://api.deepseek.com',
        'aria-label': '接口 Base URL',
      }, urlRow);

      const keyRow = row(gQuotaCfg, 'API Key', '留空则保留已保存的密钥');
      const keyWrap = addEl('div', { class: 'beauty-key-wrap' }, keyRow);
      const keyInput = addEl('input', {
        class: 'beauty-text-input',
        type: 'password',
        placeholder: 'sk-...',
        'aria-label': 'API Key',
      }, keyWrap);
      const keyMaskBadge = addEl('span', { class: 'beauty-key-mask', hidden: 'true' }, keyWrap);

      const actionRow = addEl('div', { class: 'beauty-form-actions' }, gQuotaCfg);
      const saveMsg = addEl('span', { class: 'beauty-save-msg' }, actionRow);
      const clearKeyBtn = addEl('button', { class: 'beauty-page-reset', type: 'button', text: '清除密钥' }, actionRow);
      const saveBtn = addEl('button', { class: 'beauty-primary-btn', type: 'button', text: '保存并测试' }, actionRow);

      const paintMode = () => {
        for (const b of modeBtns) {
          const on = b.getAttribute('data-value') === curMode;
          b.setAttribute('data-on', on ? '1' : '0');
          b.setAttribute('aria-checked', on ? 'true' : 'false');
        }
        urlRow.hidden = curMode === 'deepseek';
      };

      const loadQuotaView = async (force) => {
        try {
          const [cfgRes, balRes] = await Promise.all([
            fetch('/api/dsh-beautify/balance-config').then((r) => (r.ok ? r.json() : null)),
            fetch('/api/dsh-beautify/balance' + (force ? '?force=1' : '')).then((r) => (r.ok ? r.json() : null)),
          ]);
          if (cfgRes && cfgRes.ok) {
            curMode = cfgRes.mode || 'auto';
            urlInput.value = cfgRes.baseUrl || '';
            if (cfgRes.hasKey && cfgRes.keyMask) {
              keyMaskBadge.textContent = '已保存 ' + cfgRes.keyMask;
              keyMaskBadge.hidden = false;
            } else {
              keyMaskBadge.hidden = true;
            }
            paintMode();
          }
          if (balRes) {
            const cur = balRes.currency || '¥';
            qValEl.textContent =
              balRes.configured && typeof balRes.total === 'number' ? cur + balRes.total.toFixed(2) : '未配置';
            const parts = [balRes.source || '未配置'];
            if (balRes.pricing) parts.push(balRes.pricing.label + ' · 剩 ' + balRes.pricing.nextIn);
            if (balRes.error) parts.push('错误: ' + balRes.error);
            qMetaEl.textContent = parts.join('  ·  ');
          }
        } catch (_) {
          qMetaEl.textContent = '无法连接宿主额度服务';
        }
      };

      listen(qRefreshBtn, 'click', () => {
        qMetaEl.textContent = '正在刷新…';
        loadQuotaView(true);
        window.dispatchEvent(new CustomEvent('dsh-beautify:quota-refresh'));
      });

      listen(clearKeyBtn, 'click', async () => {
        try {
          await fetch('/api/dsh-beautify/balance-config', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ clearKey: true }),
          });
          keyInput.value = '';
          saveMsg.textContent = '已清除密钥';
          loadQuotaView(true);
          window.dispatchEvent(new CustomEvent('dsh-beautify:quota-refresh'));
        } catch (_) {}
      });

      listen(saveBtn, 'click', async () => {
        saveMsg.textContent = '正在保存并测试…';
        try {
          const res = await fetch('/api/dsh-beautify/balance-config', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({
              mode: curMode,
              baseUrl: urlInput.value.trim(),
              apiKey: keyInput.value.trim(),
            }),
          });
          if (!res.ok) throw new Error('HTTP ' + res.status);
          keyInput.value = '';
          await loadQuotaView(true);
          window.dispatchEvent(new CustomEvent('dsh-beautify:quota-refresh'));
          saveMsg.textContent = '已保存';
        } catch (err) {
          saveMsg.textContent = '保存失败: ' + (err?.message || '未知错误');
        }
      });

      paintMode();
      loadQuotaView(false);

    }

/* settings/tabs/about.js — About & open-source credits tab */
    function buildAboutTab(pane, ui) {
      const { addEl, group, row } = ui;
      const gInfo = group(pane, '关于 dsh-beautify', '面向 DeepSeek Harness 的 Antigravity + obsidian-prism 复刻美化插件。');
      const infoRow = row(gInfo, '版本与快捷键', 'Ctrl + Alt + B 打开设置页 · Ctrl + K 打开 Omni 命令面板');
      addEl('span', { class: 'beauty-page-ver', text: 'v' + VERSION }, infoRow);

      const gCredits = group(pane, '开源代码与项目鸣谢', '本项目在额度查询、安全架构与图标规范上参考并使用了以下开源项目：');
      const CREDITS = [
        {
          name: 'obsidian-prism',
          author: 'Antigravity 生态参照',
          desc: '提供材质层级、平滑光标、Omni 命令面板与整体视觉交互参考',
          url: '',
        },
        {
          name: 'dsh-codex-effort-slider',
          author: 'Microqian2th (MIT License)',
          desc: 'Codex 风格连续推理滑杆、紫罗兰星云能量层、22 颗黄金比星尘粒子与连续运动引擎源码移植与致谢',
          url: 'https://github.com/Microqian2th/dsh-codex-effort-slider',
        },
        {
          name: 'dsh-plugin-balance',
          author: 'Andrew111888',
          desc: '多渠道余额/额度查询、会话用量统计与峰谷计费设计参考',
          url: 'https://github.com/Andrew111888/dsh-plugin-balance',
        },
        {
          name: 'dsh-plugin-deepseek-balance',
          author: 'wzy816',
          desc: 'Host 侧密钥隔离安全快照架构与 DeepSeek 峰谷时段倒计时逻辑参考',
          url: 'https://github.com/wzy816/dsh-plugin-deepseek-balance',
        },
        {
          name: 'dsh-balance-widget',
          author: 'LL-cmyk-so',
          desc: '余额低额分级预警与消费明细展示思路参考',
          url: 'https://github.com/LL-cmyk-so/dsh-balance-widget',
        },
        {
          name: 'dsh-our-free-model',
          author: 'DeepSeek Harness 社区',
          desc: 'webServer 路由挂载与 Cordis 非阻塞子 Fiber 接入模式参考',
          url: '',
        },
        {
          name: 'Lucide Icons',
          author: 'Lucide Contributors (ISC License)',
          desc: '全部界面线性图标几何规范',
          url: 'https://lucide.dev',
        },
      ];
      for (const c of CREDITS) {
        const line = row(gCredits, c.name + ' · ' + c.author, c.desc);
        if (c.url) {
          addEl('a', {
            class: 'beauty-credit-link',
            href: c.url,
            target: '_blank',
            rel: 'noopener noreferrer',
            text: 'GitHub / 主页',
          }, line);
        }
      }

    }

/* settings/page.js — Beautify settings page & HUD feature */
    let beautyActiveTab = 'appearance';

    function mountBeautifyPage(hostEl) {
      if (!hostEl) return () => {};
      const cleanups = [];
      const addEl = (tag, props, parent) => {
        const node = doc.createElement(tag);
        node.setAttribute('data-beautify-owned', '');
        if (props) {
          for (const k of Object.keys(props)) {
            const v = props[k];
            if (k === 'text') node.textContent = v;
            else if (v !== null && v !== undefined) node.setAttribute(k, String(v));
          }
        }
        (parent || hostEl).appendChild(node);
        return node;
      };
      const listen = (target, type, fn, opts) => {
        target.addEventListener(type, fn, opts);
        cleanups.push(() => target.removeEventListener(type, fn, opts));
      };

      hostEl.textContent = '';
      const root = addEl('div', { class: 'beauty-page-root', role: 'region', 'aria-label': 'Beautify 设置' }, hostEl);

      const header = addEl('header', { class: 'beauty-page-head' }, root);
      const headInner = addEl('div', { class: 'beauty-page-head-inner' }, header);
      const brand = addEl('div', { class: 'beauty-page-brand' }, headInner);
      const iconWrap = addEl('span', { class: 'beauty-page-icon', 'aria-hidden': 'true' }, brand);
      iconWrap.innerHTML =
        '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" ' +
        'stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M12 3v3M12 18v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M3 12h3M18 12h3M4.9 19.1 ' +
        '17 17M17 7l2.1-2.1"/></svg>';
      addEl('h1', { class: 'beauty-page-title', text: 'Beautify' }, brand);
      addEl('span', { class: 'beauty-page-ver', text: 'v' + VERSION }, brand);
      const resetBtn = addEl('button', { class: 'beauty-page-reset', type: 'button', text: '恢复默认' }, headInner);
      listen(resetBtn, 'click', () => configApi.reset());

      const subnavBar = addEl('div', { class: 'beauty-subnav-bar' }, root);
      const nav = addEl('nav', { class: 'beauty-subnav', role: 'tablist', 'aria-label': '设置分类' }, subnavBar);
      const scroll = addEl('div', { class: 'beauty-page-scroll' }, root);
      const col = addEl('div', { class: 'beauty-page-col' }, scroll);

      const syncers = [];
      const panels = new Map();
      const navButtons = new Map();

      const TABS = [
        {
          id: 'appearance',
          label: '外观与材质',
          icon: '<circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/>',
        },
        {
          id: 'interaction',
          label: '输入与交互',
          icon: '<rect width="18" height="12" x="3" y="6" rx="2"/><path d="M7 10h.01M11 10h.01M15 10h.01M7 14h10"/>',
        },
        {
          id: 'motion',
          label: '光标与动效',
          icon: '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>',
        },
        {
          id: 'quota',
          label: '额度查询',
          icon: '<path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0 0 4h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5"/><path d="M16 12h.01"/>',
        },
        {
          id: 'about',
          label: '关于与鸣谢',
          icon: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
        },
      ];

      const switchTab = (tabId) => {
        if (!panels.has(tabId)) return;
        beautyActiveTab = tabId;
        for (const [id, p] of panels) p.hidden = id !== tabId;
        for (const [id, b] of navButtons) {
          const active = id === tabId;
          b.setAttribute('data-active', active ? '1' : '0');
          b.setAttribute('aria-selected', active ? 'true' : 'false');
        }
      };

      window.__dshBeautifySetTab = switchTab;
      cleanups.push(() => {
        if (window.__dshBeautifySetTab === switchTab) delete window.__dshBeautifySetTab;
      });

      for (const tab of TABS) {
        const paneId = 'beauty-panel-' + tab.id;
        const btn = addEl('button', {
          class: 'beauty-subnav-btn',
          type: 'button',
          role: 'tab',
          id: 'beauty-tab-' + tab.id,
          'aria-selected': 'false',
          'aria-controls': paneId,
          'data-tab': tab.id,
        }, nav);
        const ic = addEl('span', { class: 'beauty-subnav-ic', 'aria-hidden': 'true' }, btn);
        ic.innerHTML =
          '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">' +
          tab.icon +
          '</svg>';
        addEl('span', { text: tab.label }, btn);
        listen(btn, 'click', () => switchTab(tab.id));
        navButtons.set(tab.id, btn);

        const pane = addEl('div', {
          class: 'beauty-tab-pane',
          role: 'tabpanel',
          id: paneId,
          'aria-labelledby': 'beauty-tab-' + tab.id,
        }, col);
        pane.hidden = true;
        panels.set(tab.id, pane);
      }

      const group = (pane, title, hint) => {
        const sec = addEl('section', { class: 'beauty-group' }, pane);
        const hdr = addEl('div', { class: 'beauty-group-hdr' }, sec);
        addEl('h2', { class: 'beauty-group-title', text: title }, hdr);
        if (hint) addEl('p', { class: 'beauty-group-hint', text: hint }, hdr);
        return addEl('div', { class: 'beauty-group-card' }, sec);
      };

      const row = (card, label, hint) => {
        const line = addEl('div', { class: 'beauty-row-item' }, card);
        const copy = addEl('div', { class: 'beauty-row-copy' }, line);
        addEl('span', { class: 'beauty-row-label', text: label }, copy);
        if (hint) addEl('span', { class: 'beauty-row-hint', text: hint }, copy);
        return line;
      };

      const switchFor = (line, id, defaultOn) => {
        const sw = addEl('button', {
          class: 'beauty-sw',
          type: 'button',
          role: 'switch',
          'aria-checked': 'false',
          'aria-label': line.querySelector('.beauty-row-label')?.textContent || id,
        }, line);
        const paint = () => {
          const on = configApi.enabled(id, defaultOn);
          sw.setAttribute('data-on', on ? '1' : '0');
          sw.setAttribute('aria-checked', on ? 'true' : 'false');
        };
        const flip = () => {
          configApi.toggle(id, defaultOn);
          paint();
        };
        listen(sw, 'click', flip);
        paint();
        syncers.push(paint);
        return sw;
      };

      const slider = (line, key, min, max, step, fallback, fmt) => {
        const wrap = addEl('div', { class: 'beauty-slide' }, line);
        const input = addEl('input', { type: 'range', min, max, step }, wrap);
        const out = addEl('span', { class: 'beauty-slide-val' }, wrap);
        const paint = () => {
          const v = num(configApi.get(key, fallback));
          input.value = String(v);
          const pct = max > min ? ((v - min) / (max - min)) * 100 : 0;
          input.style.setProperty('--pct', clamp(pct, 0, 100).toFixed(1) + '%');
          out.textContent = fmt ? fmt(v) : String(v);
        };
        paint();
        listen(input, 'input', () => {
          const v = num(input.value);
          const pct = max > min ? ((v - min) / (max - min)) * 100 : 0;
          input.style.setProperty('--pct', clamp(pct, 0, 100).toFixed(1) + '%');
          out.textContent = fmt ? fmt(v) : String(v);
          configApi.set(key, v);
        });
        syncers.push(paint);
        return input;
      };

      const segmented = (line, key, options, fallback) => {
        const seg = addEl('div', { class: 'beauty-seg', role: 'radiogroup' }, line);
        const paint = () => {
          const cur = configApi.get(key, fallback);
          for (const button of seg.children) {
            const active = button.getAttribute('data-value') === cur;
            button.setAttribute('data-on', active ? '1' : '0');
            button.setAttribute('aria-checked', active ? 'true' : 'false');
          }
        };
        for (const opt of options) {
          const b = addEl('button', {
            class: 'beauty-seg-btn',
            type: 'button',
            role: 'radio',
            'data-value': opt.value,
            text: opt.label,
          }, seg);
          listen(b, 'click', () => {
            configApi.set(key, opt.value);
            paint();
          });
        }
        paint();
        syncers.push(paint);
        return seg;
      };

      const swatches = (line, key, fallback) => {
        const wrap = addEl('div', { class: 'beauty-swatches-wrap' }, line);
        const badge = addEl('span', { class: 'beauty-palette-name' }, wrap);
        const rowWrap = addEl('div', { class: 'beauty-swatches' }, wrap);
        const paint = () => {
          const cur = configApi.get(key, fallback);
          const p = PALETTES[cur] || PALETTES[fallback];
          badge.textContent = p ? p.label : cur;
          for (const button of rowWrap.children) {
            const active = button.getAttribute('data-value') === cur;
            button.setAttribute('data-on', active ? '1' : '0');
            button.setAttribute('aria-pressed', active ? 'true' : 'false');
          }
        };
        for (const name of Object.keys(PALETTES)) {
          const b = addEl('button', {
            class: 'beauty-swatch',
            type: 'button',
            'data-value': name,
            title: PALETTES[name].label,
            'aria-label': PALETTES[name].label,
          }, rowWrap);
          b.style.setProperty('--sw', PALETTES[name].caret || PALETTES[name].accent);
          listen(b, 'click', () => {
            configApi.set(key, name);
            paint();
          });
        }
        paint();
        syncers.push(paint);
        return wrap;
      };

      /* ---- Tab 1: 外观与材质 ------------------------------------------------------- */
      const pApp = panels.get('appearance');

      const gScheme = group(pApp, '主题与配色', '选择界面配色，默认深黑，可随时切换为浅白或跟随原版。');
      const schemeWrap = addEl('div', { class: 'beauty-scheme-grid', role: 'radiogroup', 'aria-label': '配色方案' }, gScheme);
      const SCHEMES = [
        { id: 'obsidian', name: '深黑', desc: '默认 · 深色低噪', bg: '#0E0E11', sb: '#09090B', fg: '#F2F4F8' },
        { id: 'porcelain', name: '浅白', desc: '简洁浅色界面', bg: '#FFFFFF', sb: '#F3F6FA', fg: '#0F172A' },
        { id: 'host', name: '跟随原版', desc: '使用软件默认配色', bg: 'linear-gradient(135deg,#0E0E11 50%,#FFFFFF 50%)', sb: '#1e293b', fg: '#94a3b8' },
      ];
      const paintSchemes = () => {
        const cur = configApi.get('colorScheme', 'obsidian');
        for (const card of schemeWrap.children) {
          const active = card.getAttribute('data-value') === cur;
          card.setAttribute('data-on', active ? '1' : '0');
          card.setAttribute('aria-checked', active ? 'true' : 'false');
        }
      };
      for (const s of SCHEMES) {
        const card = addEl('button', {
          class: 'beauty-scheme-card',
          type: 'button',
          role: 'radio',
          'data-value': s.id,
        }, schemeWrap);
        const thumb = addEl('span', { class: 'beauty-scheme-thumb', 'aria-hidden': 'true' }, card);
        thumb.style.background = s.bg;
        const sb = addEl('span', { class: 'beauty-scheme-thumb-sb' }, thumb);
        sb.style.background = s.sb;
        const bar = addEl('span', { class: 'beauty-scheme-thumb-bar' }, sb);
        bar.style.background = 'var(--b-accent, #4f8dff)';
        const meta = addEl('span', { class: 'beauty-scheme-meta' }, card);
        addEl('span', { class: 'beauty-scheme-name', text: s.name }, meta);
        addEl('span', { class: 'beauty-scheme-desc', text: s.desc }, meta);
        listen(card, 'click', () => {
          configApi.set('colorScheme', s.id);
          paintSchemes();
        });
      }
      paintSchemes();
      syncers.push(paintSchemes);

      const hostThemeRow = row(gScheme, '官方明暗模式', '同步控制宿主官方 浅色 / 深色 / 跟随系统');
      const hostThemeSeg = addEl('div', { class: 'beauty-seg', role: 'radiogroup' }, hostThemeRow);
      const THEME_MODES = [
        { value: 'light', label: '浅色' },
        { value: 'dark', label: '深色' },
        { value: 'system', label: '跟随系统' },
      ];
      const paintHostTheme = () => {
        const cur = window.__dshBeautifyTheme ? window.__dshBeautifyTheme.get().preference : 'system';
        for (const b of hostThemeSeg.children) {
          const active = b.getAttribute('data-value') === cur;
          b.setAttribute('data-on', active ? '1' : '0');
          b.setAttribute('aria-checked', active ? 'true' : 'false');
        }
      };
      for (const opt of THEME_MODES) {
        const b = addEl('button', { class: 'beauty-seg-btn', type: 'button', role: 'radio', 'data-value': opt.value, text: opt.label }, hostThemeSeg);
        listen(b, 'click', () => {
          if (opt.value === 'system') configApi.set('colorScheme', 'host');
          else if (opt.value === 'dark') configApi.set('colorScheme', 'obsidian');
          else if (opt.value === 'light') configApi.set('colorScheme', 'porcelain');
          if (window.__dshBeautifyTheme) window.__dshBeautifyTheme.setTheme(opt.value);
          paintHostTheme();
          paintSchemes();
        });
      }
      paintHostTheme();
      syncers.push(paintHostTheme);
      swatches(row(gScheme, '强调色', '驱动光标、开关、侧栏发光条与焦点环'), 'palette', DEFAULT_PALETTE);

      const gType = group(pApp, '字体与字号', '调整正文、代码和终端的字号与字体。');
      const hostFontSlider = (line, role, min, max, fallback) => {
        const wrap = addEl('div', { class: 'beauty-slide' }, line);
        const input = addEl('input', { type: 'range', min, max, step: 1 }, wrap);
        const out = addEl('span', { class: 'beauty-slide-val' }, wrap);
        const paint = () => {
          const fs = window.__dshBeautifyTheme ? window.__dshBeautifyTheme.get().fontSizes[role] : undefined;
          const v = clamp(num(fs !== undefined ? fs : fallback), min, max);
          input.value = String(v);
          const pct = ((v - min) / (max - min)) * 100;
          input.style.setProperty('--pct', pct.toFixed(1) + '%');
          out.textContent = v + ' px';
        };
        paint();
        listen(input, 'input', () => {
          const v = num(input.value);
          const pct = ((v - min) / (max - min)) * 100;
          input.style.setProperty('--pct', pct.toFixed(1) + '%');
          out.textContent = v + ' px';
          if (window.__dshBeautifyTheme) window.__dshBeautifyTheme.setFontSize(role, v);
        });
        syncers.push(paint);
      };
      hostFontSlider(row(gType, '正文字号', '对话正文与输入框字号 (10–22 px)'), 'text', 10, 22, 14);
      hostFontSlider(row(gType, '代码字号', '代码块与行内代码字号 (10–16 px)'), 'code', 10, 16, 11);
      hostFontSlider(row(gType, '终端字号', '侧边栏与内嵌终端字号 (10–20 px)'), 'terminal', 10, 20, 13);

      const FONT_PRESETS = {
        text: [
          { value: '', label: '官方默认字体' },
          { value: '"PingFang SC", "Microsoft YaHei", system-ui, sans-serif', label: '苹方 / 微软雅黑（清晰中文）' },
          { value: '"Inter", "PingFang SC", system-ui, sans-serif', label: 'Inter + 系统中文' },
          { value: '"Noto Sans SC", "HarmonyOS Sans SC", sans-serif', label: '思源黑体 / 鸿蒙黑体' },
          { value: 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif', label: '系统原生无衬线' },
        ],
        code: [
          { value: '', label: '官方默认等宽字体' },
          { value: '"JetBrains Mono", "Cascadia Code", Consolas, monospace', label: 'JetBrains Mono' },
          { value: '"Cascadia Code", "Fira Code", Consolas, monospace', label: 'Cascadia Code' },
          { value: '"Fira Code", "JetBrains Mono", monospace', label: 'Fira Code' },
          { value: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace', label: '系统默认等宽' },
        ],
        terminal: [
          { value: '', label: '官方默认终端字体' },
          { value: '"Cascadia Mono", "JetBrains Mono", Consolas, monospace', label: 'Cascadia Mono' },
          { value: '"JetBrains Mono", Consolas, monospace', label: 'JetBrains Mono' },
          { value: 'Consolas, "Courier New", monospace', label: 'Consolas' },
        ],
      };

      const hostFontFamily = (line, role) => {
        const select = addEl('select', { class: 'beauty-select', 'aria-label': line.querySelector('.beauty-row-label')?.textContent || role }, line);
        const presets = FONT_PRESETS[role] || FONT_PRESETS.text;
        for (const opt of presets) {
          addEl('option', { value: opt.value, text: opt.label }, select);
        }
        const paint = () => {
          const ff = (window.__dshBeautifyTheme ? window.__dshBeautifyTheme.get().fontFamilies[role] : '') || '';
          const has = Array.from(select.options).some((o) => o.value === ff);
          if (!has && ff) {
            addEl('option', { value: ff, text: '自定义：' + ff }, select);
          }
          select.value = ff;
        };
        paint();
        listen(select, 'change', () => {
          if (window.__dshBeautifyTheme) window.__dshBeautifyTheme.setFontFamily(role, select.value);
        });
        syncers.push(paint);
      };
      hostFontFamily(row(gType, '正文字体', '选择对话正文与界面字体'), 'text');
      hostFontFamily(row(gType, '代码字体', '选择代码块与行内代码字体'), 'code');
      hostFontFamily(row(gType, '终端字体', '选择内嵌终端等宽字体'), 'terminal');

      const gSurface = group(pApp, '界面外观与光效', '调整输入框样式、高光细节、侧栏样式和浮层透明度。');
      switchFor(row(gSurface, '输入框布局与质感', '优化输入框外观、底部工具栏排版和按钮样式'), 'agy-shell', true);
      switchFor(row(gSurface, '边框高光与微光效', '输入框顶部细高光、悬停光晕和卡片高光'), 'prism-lighting', true);
      switchFor(row(gSurface, '左侧边栏样式', '优化会话列表间距、选中指示条与平滑切换'), 'sidebar-compact', true);
      switchFor(row(gSurface, '新会话首页美化', '为新会话页添加柔和背景光和简洁标题排版'), 'home-hero', true);
      slider(row(gSurface, '浮层不透明度', '100% 为实色，低值透出底层内容'), 'surfaceAlpha', 40, 100, 1, 88, (v) => v + '%');
      slider(row(gSurface, '浮层磨砂', '0 为无模糊，数值越大毛玻璃越强'), 'surfaceBlur', 0, 30, 1, 10, (v) => (v > 0 ? v + ' px' : '关闭'));

      const gHostChat = group(pApp, '工作步骤与对话显示', '控制工作步骤展开方式、代码视图、链接打开与用量显示。');
      const hostSegmented = (line, field, options, fallback) => {
        const seg = addEl('div', { class: 'beauty-seg', role: 'radiogroup' }, line);
        const paint = () => {
          const cur = window.__dshBeautifyHostSettings ? window.__dshBeautifyHostSettings.get()[field] : fallback;
          for (const b of seg.children) {
            const active = b.getAttribute('data-value') === cur;
            b.setAttribute('data-on', active ? '1' : '0');
            b.setAttribute('aria-checked', active ? 'true' : 'false');
          }
        };
        for (const opt of options) {
          const b = addEl('button', { class: 'beauty-seg-btn', type: 'button', role: 'radio', 'data-value': opt.value, text: opt.label }, seg);
          listen(b, 'click', () => {
            if (window.__dshBeautifyHostSettings) window.__dshBeautifyHostSettings.setChat(field, opt.value);
            paint();
          });
        }
        paint();
        syncers.push(paint);
      };
      hostSegmented(row(gHostChat, '工作步骤展示', '选择希望看到多少工具调用细节'), 'transcriptView', [
        { value: 'compact', label: '简洁' },
        { value: 'standard', label: '标准' },
        { value: 'detailed', label: '详细' },
        { value: 'verbose', label: '完全展开' },
      ], 'standard');
      hostSegmented(row(gHostChat, '工作步骤收起时机', '选择何时自动收起工作步骤'), 'collapseTiming', [
        { value: 'completion', label: '回答结束后' },
        { value: 'next-input', label: '下次有新消息时' },
      ], 'completion');
      hostSegmented(row(gHostChat, '收起后显示的回复', '工作步骤收起后，保留哪些助手回复'), 'foldedReplies', [
        { value: 'all', label: '全部回复' },
        { value: 'final', label: '仅最终回答' },
      ], 'all');
      const devRow = row(gHostChat, '显示代码工作视图', '开启后，显示轨迹、本轮代码差异，可选择完整的 Agent 预设切换');
      const devSw = addEl('button', { class: 'beauty-sw', type: 'button', role: 'switch', 'aria-checked': 'false', 'aria-label': '显示代码工作视图' }, devRow);
      const paintDev = () => {
        const on = !!(window.__dshBeautifyHostSettings && window.__dshBeautifyHostSettings.get().developerTools);
        devSw.setAttribute('data-on', on ? '1' : '0');
        devSw.setAttribute('aria-checked', on ? 'true' : 'false');
      };
      listen(devSw, 'click', () => {
        const next = !(window.__dshBeautifyHostSettings && window.__dshBeautifyHostSettings.get().developerTools);
        if (window.__dshBeautifyHostSettings) window.__dshBeautifyHostSettings.setDeveloperTools(next);
        paintDev();
      });
      paintDev();
      syncers.push(paintDev);
      hostSegmented(row(gHostChat, '网页链接打开方式', '对话中网页链接默认打开位置'), 'linkOpening', [
        { value: 'sidebar', label: '应用内侧边栏' },
        { value: 'new-tab', label: '默认浏览器' },
      ], 'sidebar');
      hostSegmented(row(gHostChat, '性能与用量展示', '性能与用量信息详细程度'), 'performanceUsage', [
        { value: 'compact', label: '简洁' },
        { value: 'detailed', label: '详细' },
      ], 'detailed');

      const gChat = group(pApp, '对话流与性能', '调整思考块、工具卡片动画、代码块行号和长列表性能。');
      switchFor(row(gChat, '对话与长文件性能优化', '减少长对话和长文件的渲染开销，切换更流畅'), 'perf-boost', true);
      switchFor(row(gChat, '思考块样式', '为展开的思考过程添加柔和底色与左侧细线'), 'thought-veil', true);
      switchFor(row(gChat, '工作步骤美化与展开动画', '美化命令、文件读写和步骤分组卡片，补齐展开与收起动画'), 'workflow-polish', true);
      switchFor(row(gChat, '会话与视图切换动画', '切换对话和顶部标签页时的平滑过渡效果'), 'view-transition', true);
      switchFor(row(gChat, '新消息入场动画', '新消息出现时柔和上浮，切换旧会话不触发'), 'message-enter', true);
      switchFor(row(gChat, '消息区边缘渐隐', '消息列表顶部和底部边缘柔和过渡'), 'scroll-fade', true);
      switchFor(row(gChat, '平滑滚底与进度条导航', '点击回到底部按钮或右侧消息进度条时平滑滚动到位'), 'scroll-nav', true);
      switchFor(row(gChat, '代码差异与审查样式', '优化代码审查、变更文件卡片和红绿差异高亮'), 'diff-polish', true);
      switchFor(row(gChat, '代码块行号与行数', '给对话里的代码块加上行号和行数，复制代码不会带上行号'), 'code-lineno', true);
      switchFor(row(gChat, '文件卡片与类型图标', '把可点击的文件链接显示为带类型图标的卡片，普通行内代码保持无框'), 'file-chips', true);

      /* ---- Tab 2: 输入与交互 ------------------------------------------------------- */
      const pInt = panels.get('interaction');
      const gInt = group(pInt, '输入与交互', '调整模型选择、菜单动画、选区浮条和快捷命令面板。');
      switchFor(row(gInt, '模型直开与推理滑杆', '点击模型直接展开列表，底部提供拖拽式推理等级滑杆'), 'effort-slider', true);
      switchFor(row(gInt, '加号旋转动画', '点击 + 旋转为 × 并平滑收放指令菜单'), 'add-rotator', true);
      switchFor(row(gInt, '菜单弹出与收起动画', '让下拉菜单和弹层从按钮位置平滑展开和收起'), 'menu-motion', true);
      switchFor(row(gInt, '发送按钮涟漪', '点击或回车发送时从按钮中心扩散轻柔光环'), 'send-ripple', true);
      switchFor(row(gInt, '快捷命令面板', '按 Ctrl + K 打开面板，快速搜索和切换设置'), 'omni', true);
      switchFor(row(gInt, '紧凑语音收音条', '语音输入时保持输入栏完整不挤压'), 'voice-pill', true);
      switchFor(row(gInt, '选中文本快捷浮条', '选中对话或侧边栏文件可快速引用/复制/解释，选中输入框可快捷排版（不覆盖右键菜单）'), 'selection-bar', true);

      const gNav = group(pInt, '文件与侧边栏', '控制对话文件预览方式和右侧边栏文件导航。');
      switchFor(row(gNav, '对话流文件优先展开预览', '点击工具行中的文件名先展开下方预览栏，并在预览栏最右侧提供「侧边栏」按钮；思考流中的引用文件保持直接打开侧边栏'), 'file-preview-first', true);
      switchFor(row(gNav, '隐藏侧边栏默认开始页', '通过文件或代码审查打开右侧边栏时自动关闭默认的「开始」标签页；仍可通过右上角手动打开开始页'), 'sidebar-no-guide', true);
      switchFor(row(gNav, '右侧边栏文件路径导航', '隐藏原生「显示文件树」，改为顶部可点击路径面包屑'), 'sidebar-file-nav', true);

      /* ---- Tab 3: 光标与动效 ------------------------------------------------------- */
      const pMot = panels.get('motion');
      const gMot = group(pMot, '全局动效', '统一控制界面动画的节奏，自动尊重系统减少动态设置。');
      segmented(row(gMot, '动效档位', '控制滑动、淡入淡出与光晕强度'), 'motion', [
        { value: 'off', label: '关闭' },
        { value: 'subtle', label: '轻微' },
        { value: 'balanced', label: '均衡' },
        { value: 'ultra', label: '极致' },
      ], 'balanced');

      const gCaret = group(pMot, '平滑光标与输入', '让输入光标平滑滑动，可选开启文字渐显和拖尾。');
      switchFor(row(gCaret, '平滑光标', '打字和移动光标时平滑滑动'), 'smooth-caret', true);
      switchFor(row(gCaret, '平滑文本输入', '新输入的文字随光标柔和显示'), 'smooth-text', true);
      switchFor(row(gCaret, '光标拖尾', '输入时跟随光标的轻量光点'), 'caret-trail', false);
      slider(row(gCaret, '光标宽度', '更细更利落，更粗更醒目'), 'caretWidth', 1, 4, 0.5, 2, (v) => v + ' px');
      slider(row(gCaret, '光标发光', '0 为纯色不带光晕'), 'caretGlow', 0, 6, 1, 0, (v) => (v > 0 ? v + ' px' : '关'));

      const tabUi = { addEl, listen, group, row };
      buildQuotaTab(panels.get('quota'), tabUi);
      buildAboutTab(panels.get('about'), tabUi);
      switchTab(beautyActiveTab);

      listen(window, NS + ':reload', () => {
        for (const fn of syncers) fn();
      });
      listen(window, NS + ':host-sync', () => {
        for (const fn of syncers) fn();
      });

      return () => {
        for (let i = cleanups.length - 1; i >= 0; i--) {
          try {
            cleanups[i]();
          } catch (_) {}
        }
        cleanups.length = 0;
        if (root.parentNode) root.remove();
      };
    }

    const hud = {
      id: 'hud',
      title: '控制面板',
      defaultOn: true,
      setup(env) {
        document.documentElement.setAttribute('data-beautify-takeover', '1');
        env.dispose(() => document.documentElement.removeAttribute('data-beautify-takeover'));
        env.style(SETTINGS_PAGE_CSS, 'beauty-page-style');
        env.style(
          [
            'html[data-beautify-takeover="1"] [class*="RmVo8q_section"] [class*="Iwzhua_group"],',
            'html[data-beautify-takeover="1"] [class*="RmVo8q_section"] [class*="IUsUBa_group"],',
            'html[data-beautify-takeover="1"] [class*="RmVo8q_section"] [class*="-TO4SG_row"],',
            'html[data-beautify-takeover="1"] [class*="RmVo8q_section"] [class*="uYSObG_row"] {',
            '  display: none !important;',
            '}',
          ].join('\n'),
          'beauty-general-takeover-style',
        );

        env.on(
          document,
          'keydown',
          (e) => {
            if ((e.ctrlKey || e.metaKey) && e.altKey && (e.key === 'b' || e.key === 'B')) {
              e.preventDefault();
              if (typeof window.__dshBeautifyOpenPage === 'function') {
                window.__dshBeautifyOpenPage();
              }
            }
          },
          { capture: true },
        );
      },
    };

/* features/theme-scheme.js — Obsidian Dark (default) & Porcelain Light surface tokens + host theme sync */
    const themeScheme = {
      id: 'theme-scheme',
      title: '曜石 / 瓷白主题配色',
      defaultOn: true,
      setup(env) {
        const doc = document;
        const root = doc.documentElement;
        const scheme = configApi.get('colorScheme', 'obsidian');
        root.setAttribute('data-beautify-scheme', scheme);
        env.dispose(() => root.removeAttribute('data-beautify-scheme'));

        let appliedFallbackDark = false;
        const hadDarkBefore = doc.body && doc.body.hasAttribute('data-ds-dark-theme');

        const syncHostTheme = () => {
          const bridge = window.__dshBeautifyTheme;
          if (scheme === 'obsidian') {
            if (bridge && typeof bridge.get === 'function' && typeof bridge.setTheme === 'function') {
              const cur = bridge.get();
              if (!cur || cur.preference !== 'dark') bridge.setTheme('dark');
            } else if (doc.body && !doc.body.hasAttribute('data-ds-dark-theme')) {
              doc.body.setAttribute('data-ds-dark-theme', 'true');
              appliedFallbackDark = true;
            }
          } else if (scheme === 'porcelain') {
            if (bridge && typeof bridge.get === 'function' && typeof bridge.setTheme === 'function') {
              const cur = bridge.get();
              if (!cur || cur.preference !== 'light') bridge.setTheme('light');
            } else if (doc.body && doc.body.hasAttribute('data-ds-dark-theme')) {
              doc.body.removeAttribute('data-ds-dark-theme');
            }
          }
        };

        syncHostTheme();
        env.on(window, NS + ':theme-ready', syncHostTheme);
        env.dispose(() => {
          if (appliedFallbackDark && !hadDarkBefore && doc.body) {
            doc.body.removeAttribute('data-ds-dark-theme');
          }
        });

        env.style(
          [
            'html[data-beautify-scheme="obsidian"],',
            'html[data-beautify-scheme="obsidian"] body,',
            'html[data-beautify-scheme="obsidian"] body[data-ds-dark-theme] {',
            '  --dsw-alias-bg-base: #0E0E11 !important;',
            '  --dsw-specific-sidebar-fill: #09090B !important;',
            '  --dsw-alias-bg-layer-1: #131419 !important;',
            '  --dsw-alias-bg-layer-2: #17181E !important;',
            '  --dsw-alias-bg-layer-3: #1C1D24 !important;',
            '  --dsw-alias-markdown-code-block: #121318 !important;',
            '  --dsw-alias-markdown-code-block-banner: #17181F !important;',
            '  --dsw-alias-markdown-inline-code: rgba(255, 255, 255, 0.075) !important;',
            '  --dsw-alias-settings-card-fill: #131419 !important;',
            '  --dsw-alias-settings-card-stroke: rgba(255, 255, 255, 0.085) !important;',
            '  --dsw-alias-border-l1: rgba(255, 255, 255, 0.12) !important;',
            '  --dsw-alias-border-l2: rgba(255, 255, 255, 0.085) !important;',
            '  --dsw-alias-border-l3: rgba(255, 255, 255, 0.06) !important;',
            '  --dsw-alias-interactive-bg-hover: rgba(255, 255, 255, 0.058) !important;',
            '  --dsw-alias-interactive-bg-active: rgba(255, 255, 255, 0.095) !important;',
            '  --dsw-alias-label-primary: #F2F4F8 !important;',
            '  --dsw-alias-label-secondary: #B4BAC6 !important;',
            '  --dsw-alias-label-tertiary: #7D8596 !important;',
            '  --dsw-alias-button-floating-fill: #17181E !important;',
            '  --dsw-alias-button-floating-hover: #1F212A !important;',
            '  --b-agy-line: rgba(255, 255, 255, 0.09) !important;',
            '  --b-agy-line-strong: rgba(255, 255, 255, 0.16) !important;',
            '}',
            'html[data-beautify-scheme="porcelain"],',
            'html[data-beautify-scheme="porcelain"] body {',
            '  --dsw-alias-bg-base: #FFFFFF !important;',
            '  --dsw-specific-sidebar-fill: #F3F6FA !important;',
            '  --dsw-alias-bg-layer-1: #FFFFFF !important;',
            '  --dsw-alias-bg-layer-2: #FFFFFF !important;',
            '  --dsw-alias-bg-layer-3: #F1F5F9 !important;',
            '  --dsw-alias-markdown-code-block: #F8FAFC !important;',
            '  --dsw-alias-markdown-code-block-banner: #F1F5F9 !important;',
            '  --dsw-alias-markdown-inline-code: rgba(15, 23, 42, 0.055) !important;',
            '  --dsw-alias-settings-card-fill: #FFFFFF !important;',
            '  --dsw-alias-settings-card-stroke: rgba(15, 23, 42, 0.09) !important;',
            '  --dsw-alias-border-l1: rgba(15, 23, 42, 0.12) !important;',
            '  --dsw-alias-border-l2: rgba(15, 23, 42, 0.08) !important;',
            '  --dsw-alias-border-l3: rgba(15, 23, 42, 0.055) !important;',
            '  --dsw-alias-interactive-bg-hover: rgba(15, 23, 42, 0.045) !important;',
            '  --dsw-alias-interactive-bg-active: rgba(15, 23, 42, 0.08) !important;',
            '  --dsw-alias-label-primary: #0F172A !important;',
            '  --dsw-alias-label-secondary: #475569 !important;',
            '  --dsw-alias-label-tertiary: #64748B !important;',
            '  --dsw-alias-button-floating-fill: #FFFFFF !important;',
            '  --dsw-alias-button-floating-hover: #F8FAFC !important;',
            '  --b-agy-line: rgba(15, 23, 42, 0.09) !important;',
            '  --b-agy-line-strong: rgba(15, 23, 42, 0.16) !important;',
            '}',
            'html[data-beautify-scheme] body {',
            '  transition: background-color 180ms ease, color 180ms ease;',
            '}',
            '@media (prefers-reduced-motion: reduce) {',
            '  html[data-beautify-scheme] body { transition: none !important; }',
            '}',
          ].join('\n'),
          'beauty-theme-scheme-style',
        );
      },
    };

/* features/caret/styles.js — smooth caret styles */
    const SMOOTH_CARET_CSS = [
            '/*',
            ' * The caret does NOT live at the viewport. It lives inside the composer card, in an',
            ' * absolutely-positioned layer. That single decision removes a whole class of bugs:',
            ' *   · the sidebar slides the composer — the layer slides with it, no chase, no lag',
            ' *   · the view switches — the card is hidden or moved — the caret goes with it',
            ' *   · the page scrolls — same',
            ' * A position:fixed caret has to be re-measured after every one of those, and any',
            ' * missed frame shows up as a caret sitting beside the wrong glyph.',
            ' */',
            '.beauty-layer {',
            '  position: absolute; inset: 0; pointer-events: none; overflow: visible; z-index: 6;',
            '}',
            '.beauty-caret {',
            '  position: absolute; top: 0; left: 0; width: var(--b-caret-w, 2px); border-radius: 2px;',
            '  background: var(--b-caret, #4f8dff);',
            '  box-shadow: none;',
            '  pointer-events: none; z-index: 2; opacity: 0;',
            '  will-change: transform, height, opacity;',
            '  transition: transform var(--b-dur-slide, 145ms) var(--b-ease, cubic-bezier(.22,.61,.36,1)),',
            '              height calc(var(--b-dur-slide, 145ms) * .8) var(--b-ease, cubic-bezier(.22,.61,.36,1)),',
            '              opacity var(--b-dur-fade, 140ms) linear;',
            '}',
            '.beauty-caret[data-visible="1"] { opacity: 1; }',
            '.beauty-caret[data-blink="1"] { animation: beauty-caret-blink 1080ms steps(1, end) infinite; }',
            '.beauty-caret[data-ime="1"] { transition: none; animation: none; opacity: 1; }',
            '@keyframes beauty-caret-blink { 0%,49% { opacity: 1 } 50%,100% { opacity: 0 } }',
            '.beauty-mirror {',
            '  position: absolute; visibility: hidden; top: -99999px; left: -99999px;',
            '  white-space: pre-wrap; word-break: break-word; overflow-wrap: break-word;',
            '  pointer-events: none;',
            '}',
            '.beauty-diag {',
            '  position: fixed; left: 8px; bottom: 8px; z-index: 2147483001;',
            '  font: 500 11px/16px ui-monospace, "SF Mono", Consolas, monospace;',
            '  color: #9ec5ff; background: #0b1220cc; border: 1px solid #9ec5ff33;',
            '  border-radius: 6px; padding: 2px 6px; pointer-events: none;',
            '  letter-spacing: .2px; white-space: nowrap;',
            '}',
            '.beauty-caret-host { caret-color: transparent !important; }',
    ].join('\n');

/* features/caret/geometry.js — caret & mirror measurement */
    function createCaretGeometry(doc, mirror) {
        function contentOrigin(field) {
          const cs = window.getComputedStyle(field);
          const box = field.getBoundingClientRect();
          return {
            x: box.left + num(cs.borderLeftWidth) + num(cs.paddingLeft),
            y: box.top + num(cs.borderTopWidth) + num(cs.paddingTop),
            lineHeight: num(cs.lineHeight) || num(cs.fontSize) * 1.4 || 18,
          };
        }

        /**
         * The caret is sized to the *glyph box*, never to the line box.
         * 1.28em is the ascender→descender span of the editor face; centring that span inside
         * the line box is what makes the caret read as part of the text instead of as a bar
         * that is visibly taller than the characters next to it.
         */
        function metricsFor(field) {
          const cs = window.getComputedStyle(field);
          const fs = num(cs.fontSize) || 14;
          const lh = num(cs.lineHeight) || fs * 1.45;
          const gh = clamp(Math.round(fs * 1.28), 12, 32);
          return { fs, lh, gh };
        }

        function rectInField(field) {
          const cs = window.getComputedStyle(field);
          const box = field.getBoundingClientRect();
          const props = [
            'fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'letterSpacing',
            'textTransform', 'lineHeight', 'paddingTop', 'paddingRight', 'paddingBottom',
            'paddingLeft', 'borderTopWidth', 'borderLeftWidth', 'boxSizing', 'textIndent',
          ];
          for (const p of props) mirror.style[p] = cs[p];
          mirror.style.width = box.width + 'px';
          mirror.style.height = 'auto';

          const value = field.value != null ? String(field.value) : '';
          const pos = field.selectionStart != null ? field.selectionStart : value.length;
          mirror.textContent = '';
          mirror.appendChild(doc.createTextNode(value.slice(0, pos)));
          const marker = doc.createElement('span');
          marker.textContent = value.slice(pos, pos + 1) || '\u200b';
          mirror.appendChild(marker);

          const mRect = marker.getBoundingClientRect();
          const mBox = mirror.getBoundingClientRect();
          const lineHeight = num(cs.lineHeight) || num(cs.fontSize) * 1.4 || 18;
          return {
            x: box.left + (mRect.left - mBox.left) - field.scrollLeft,
            y: box.top + (mRect.top - mBox.top) - field.scrollTop,
            h: Math.min(Math.max(lineHeight, 10), box.height),
          };
        }

        const isBr = (n) => !!n && n.nodeType === 1 && n.nodeName === 'BR';

        /** A rect is only usable if it could plausibly belong to a glyph inside this editor. */
        function okRect(r, edR) {
          if (!r || r.height <= 0) return false;
          if (r.top < edR.top - 6 || r.bottom > edR.bottom + 8) return false;
          if (r.right < edR.left - 6 || r.left > edR.right + 6) return false;
          return true;
        }

        /** Nearest block-level ancestor inside the editor (a Lexical paragraph, list item — . */
        function blockOf(node, field) {
          let n = node && node.nodeType === 1 ? node : node ? node.parentElement : null;
          while (n && n !== field) {
            const d = window.getComputedStyle(n).display;
            if (d && d !== 'inline' && d !== 'contents' && d !== 'inline-block') return n;
            n = n.parentElement;
          }
          return null;
        }

        /**
         * Caret rect for a contenteditable.
         *
         * Returns null when the position cannot be measured at all — the caller hides the
         * caret instead of guessing. Guessing is what produced the two classic artefacts:
         * a caret pinned to the top-left of the box, and a caret sitting on the wrong line.
         */
        function rectInRich(field) {
          const edR = field.getBoundingClientRect();
          const sel = doc.getSelection();
          if (!sel || sel.rangeCount === 0 || !sel.anchorNode) return null;
          if (!field.contains(sel.anchorNode)) return null;

          const range = sel.getRangeAt(0);
          if (!range.collapsed) return null; // native selection paint is visible; a bar adds noise

          // 1. The range's own boxes. A wrapped caret yields one box per line — take the last.
          const rects = range.getClientRects();
          for (let i = rects.length - 1; i >= 0; i--) {
            if (okRect(rects[i], edR)) {
              return { x: rects[i].left, y: rects[i].top, h: rects[i].height };
            }
          }

          // 2. A caret parked on a line break. Lexical paints <br> nodes, and a collapsed
          //    range next to one reports a zero-size box. The <br> itself is measurable:
          //      路 data-lexical-managed-linebreak — it IS the empty line, the caret sits on it
          //      路 any other <br> — it closes the previous line, the caret opens the next one
          const sc = range.startContainer;
          const so = range.startOffset;
          const near = [];
          if (sc.nodeType === 1) {
            near.push(sc.childNodes[so], sc.childNodes[so - 1]);
            if (sc !== field) near.push(sc.nextSibling);
          } else {
            near.push(sc.nextSibling, sc.previousSibling);
            if (sc.parentNode) near.push(sc.parentNode.nextSibling);
          }
          for (const n of near) {
            if (!isBr(n)) continue;
            const r = n.getBoundingClientRect();
            if (!r || r.height <= 0 || r.top < edR.top - 6) continue;
            const managed = n.hasAttribute && n.hasAttribute('data-lexical-managed-linebreak');
            if (managed) return { x: r.left, y: r.top, h: r.height };
            const block = blockOf(n, field);
            const left = block ? block.getBoundingClientRect().left : edR.left;
            return { x: Math.max(left, edR.left + 1), y: r.bottom, h: r.height };
          }

          // 3. Block fallback: an empty paragraph, or a selection anchored on the editor root,
          //    gives a degenerate rect but the paragraph itself still has a line box.
          let block = blockOf(sc, field);
          if (!block && sc === field) {
            const c = sc.childNodes[so] || sc.childNodes[so - 1] || sc.firstElementChild;
            if (c && c.nodeType === 1) block = c;
          }
          if (block) {
            const br = block.getBoundingClientRect();
            if (br.height > 0 && br.top >= edR.top - 6) {
              const padL = num(window.getComputedStyle(block).paddingLeft);
              return { x: br.left + padL, y: br.top, h: br.height };
            }
          }

          // 4. A completely empty editor: the caret belongs at the start of the first line.
          //    That is a fact, not a guess — an empty contenteditable has exactly one empty
          //    paragraph and the caret cannot be anywhere else.
          const bare = (field.innerText || field.textContent || '').replace(/[\u200b\s]/g, '');
          if (!bare) {
            const o = contentOrigin(field);
            return { x: o.x, y: o.y, h: metricsFor(field).lh };
          }

          return null;
        }

        /** Intersection of every clipping ancestor — the area the caret is allowed in. */
        function clipBox(field) {
          let top = -Infinity;
          let bottom = Infinity;
          let left = -Infinity;
          let right = Infinity;
          let n = field;
          while (n && n !== doc.body && n !== doc.documentElement) {
            const cs = window.getComputedStyle(n);
            const vy = cs.overflowY && cs.overflowY !== 'visible';
            const vx = cs.overflowX && cs.overflowX !== 'visible';
            if (vy || vx) {
              const r = n.getBoundingClientRect();
              if (vy) {
                top = Math.max(top, r.top);
                bottom = Math.min(bottom, r.bottom);
              }
              if (vx) {
                left = Math.max(left, r.left);
                right = Math.min(right, r.right);
              }
            }
            n = n.parentElement;
          }
          return { top, bottom, left, right };
        }

      return { contentOrigin, metricsFor, rectInField, okRect, blockOf, rectInRich, clipBox };
    }

/* features/caret/smooth-caret.js — smooth caret feature */
    const smoothCaret = {
      id: 'smooth-caret',
      title: '平滑光标',
      defaultOn: true,
      setup(env) {
        const doc = env.doc;

        env.style(SMOOTH_CARET_CSS, 'beauty-caret-style');

        /* Any badge left behind by an earlier bundle instance would keep painting over the
           page; clear them before deciding whether this instance shows one at all. */
        for (const stale of doc.querySelectorAll('.beauty-diag, .beauty-probe, .beauty-err')) {
          stale.remove();
        }
        const showDiag = configApi.get('diag', false);
        const caret = env.el('div', { class: 'beauty-caret', 'aria-hidden': 'true' });
        const mirror = env.el('div', { class: 'beauty-mirror' });
        const badge = showDiag ? env.el('div', { class: 'beauty-diag', 'aria-hidden': 'true' }) : null;
        if (badge) doc.body.appendChild(badge);

        let layer = null;
        let host = null;
        let frame = 0;
        let lastTypedAt = 0;
    /* Last placed point, used to tell a typing glide from a jump (paste, click, restore). */
    let lastShot = null;
    let lastInsertAt = 0;
    let lastDeleteAt = 0;
    let compAnchor = null;
        let blinkTimer = 0;
        let composing = false;
        let settleRaf = 0;
        let settleUntil = 0;
        let settling = false;
        let lastSweep = 0;
        let lastBadgeAt = 0;
        let watchdog = 0;
        let resizeObserver = null;
        let editorObserver = null;
        const listeners = [];

        const EDITABLE =
          'textarea, input[type="text"], input[type="search"], input:not([type]), ' +
          '[contenteditable="true"], [contenteditable=""], [contenteditable="plaintext-only"]';
        const isEditable = (n) =>
          !!n &&
          n.nodeType === 1 &&
          n.matches &&
          n.matches(EDITABLE) &&
          !(n.closest && n.closest('.beauty-page-root'));

        /* ---------------------------------------------------------------- measurement ---- */
        const { contentOrigin, metricsFor, rectInField, okRect, blockOf, rectInRich, clipBox } = createCaretGeometry(doc, mirror);
        /* ------------------------------------------------------------------- painting ---- */

        /**
         * Park the caret inside the composer card. The card is the thing that actually moves
         * (sidebar slide, window resize, view swap) — so if the caret is its child, the browser
         * moves it for us and there is nothing left to get out of sync.
         */
        function ensureLayer(field) {
          if (!layer) layer = env.el('div', { class: 'beauty-layer' });
          const card = field.closest('[data-composer-card]');
          const target = card || doc.body;
          if (layer.parentElement !== target) target.appendChild(layer);
          layer.style.position = card ? 'absolute' : 'fixed';
          if (caret.parentElement !== layer) layer.appendChild(caret);
          return target;
        }

        /**
         * Hard self-repair. A second `.beauty-caret` in the document cannot be legitimate: this
         * feature builds exactly one per instance. If one shows up it is a survivor from a
         * previous bundle evaluation still painting itself from a dead layout.
         */
        function sweepGhosts() {
          const t = now();
          if (t - lastSweep < 400) return;
          lastSweep = t;
          const all = doc.querySelectorAll('.beauty-caret');
          if (all.length > 1) {
            for (const n of all) if (n !== caret) n.remove();
          }
        }

        function badgeText(tail) {
          if (!badge) return;
          const n = doc.querySelectorAll('.beauty-caret').length;
          badge.textContent = 'beautify ' + VERSION + ' · carets ' + n + tail;
        }

        function hide(tail) {
          caret.removeAttribute('data-visible');
          caret.removeAttribute('data-blink');
          if (tail) badgeText(' · ' + tail);
          window.dispatchEvent(new CustomEvent(NS + ':caret', { detail: { visible: false } }));
        }

        /**
         * Is this field still a caret-worthy target?
         *
         * `isConnected` alone is not enough: the host swaps views (settings, plugins, a second
         * session) by hiding the conversation panel rather than unmounting it, so the editor
         * stays in the DOM — focused, blinking, and painted at coordinates that no longer mean
         * anything. Visibility and focus have to be checked explicitly.
         */
        function alive(el) {
          if (!el || !el.isConnected) return false;
          if (typeof el.checkVisibility === 'function') {
            const shown = el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true });
            if (!shown) return false;
          }
          const b = el.getBoundingClientRect();
          if (b.width < 2 || b.height < 2) return false;
          const active = doc.activeElement;
          return active === el || (!!active && el.contains(active));
        }

        function place() {
          frame = 0;
          sweepGhosts();
          if (!host) return;
          if (!alive(host)) {
            setHost(null);
            return;
          }

          const m = metricsFor(host);
          const box = host.getBoundingClientRect();
          const origin = contentOrigin(host);
          const isField = host.tagName === 'TEXTAREA' || host.tagName === 'INPUT';
          const rect = isField ? rectInField(host) : rectInRich(host);

          // Unmeasurable 鈫?invisible. Never guess: a guess is exactly the "stuck in the
          // top-left corner" artefact.
          if (!rect) {
            hide('no-rect');
            return;
          }

          // rect describes a line box; put the glyph box in its middle — that is "aligned
          // with the font".
          const lineH = rect.h > 0 ? rect.h : m.lh;
          const caretH = Math.min(m.gh, Math.max(9, Math.round(lineH)));
          let x = Math.max(rect.x, origin.x);
          let y = rect.y + Math.max(0, (lineH - caretH) / 2);

          x = clamp(x, box.left + 1, box.right - 3);
          y = clamp(y, box.top + 1, Math.max(box.top + 1, box.bottom - 1 - caretH));

          // Long text scrolls inside the field; a line scrolled out of view must not paint a
          // blue bar across the toolbar.
          const clip = clipBox(host);
          if (
            y < clip.top - 0.5 ||
            y + caretH > clip.bottom + 0.5 ||
            x < clip.left - 0.5 ||
            x > clip.right + 0.5
          ) {
            hide();
            return;
          }

          // Snap to whole device pixels: a 2px bar on a half pixel smears into a 3px grey edge.
          const dpr = Math.min(4, window.devicePixelRatio || 1);
          const snap = (v) => Math.round(v * dpr) / dpr;
          const sx = snap(x);
          const sy = snap(y);
          const sh = snap(caretH);

          // Are we actually on screen? The host can cover the composer with another view
          // without unmounting it and without blurring the editor. A hit test is the honest
          // question: "who is on top at the caret's own position?"
          const card = host.closest('[data-composer-card]') || host;
          const probe = doc.elementFromPoint(sx + 1, sy + sh / 2);
          if (!probe || !(probe === card || card.contains(probe))) {
            hide('covered');
            return;
          }

          // Switch to layer-local coordinates: the layer is the card's child, so the card's
          // own movement moves the caret with it.
          // Sit the bar *on the boundary* rather than to the right of it. An opaque bar whose
          // left edge is the insertion point eats the left column of the glyph you are about
          // to read; centring it puts half the bar in the gap (where the glyph's own side
          // bearing already is) and half over the character you just typed — which is what
          // real editors do, and it stops the caret from reading as "covering the text".
          const cwNow = clamp(num(env.config.get('caretWidth', 2)), 1, 4);
          const base = ensureLayer(host).getBoundingClientRect();
          const px = snap(sx - base.left - cwNow / 2);
          const py = snap(sy - base.top);

          // A long move is a jump, not a slide: pasting, clicking into another line, or
          // session restore all relocate the caret by hundreds of pixels. Sliding that far on
          // the typing curve looks like the bar is catching up slowly, so distance chooses the
          // duration — short hops keep the 145ms glide, long ones land in ~110ms.
          const prev = lastShot;
          const effectivePrev = !composing && compAnchor && now() - lastInsertAt < 220 ? compAnchor : prev;
          if (effectivePrev === compAnchor) compAnchor = null;
          lastShot = { x: px, y: py };
          const far = prev && (Math.abs(px - prev.x) > 40 || Math.abs(py - prev.y) > 24);
          if (far && !settling) {
            caret.style.transition =
              'transform 110ms cubic-bezier(.25,.7,.3,1), height 110ms cubic-bezier(.25,.7,.3,1)';
            setTimeout(() => {
              if (!settling) caret.style.transition = '';
            }, 130);
          }

          caret.style.transform = 'translate3d(' + px + 'px, ' + py + 'px, 0)';
          caret.style.height = sh + 'px';

          const wasVisible = caret.hasAttribute('data-visible');
          caret.setAttribute('data-visible', '1');

          // Blinking only resumes once the hand stops. place() runs on every keystroke, so the
          // state has to be derived from a timestamp instead of being set unconditionally.
          const idle = Date.now() - lastTypedAt;
          caret.setAttribute('data-blink', composing || idle < 520 ? '0' : '1');

          // Appearing is not a slide: focus should show the caret immediately, not 140ms later.
          if (!wasVisible) {
            caret.style.transition = 'none';
            raf(() => {
              if (!settling) caret.style.transition = '';
            });
          }

          doc.documentElement.style.setProperty('--b-caret-x', sx + 'px');
          doc.documentElement.style.setProperty('--b-caret-y', sy + 'px');
          doc.documentElement.style.setProperty('--b-caret-h', sh + 'px');

          window.dispatchEvent(new CustomEvent(NS + ':caret', {
            detail: {
              x: sx,
              y: sy,
              h: sh,
              visible: true,
              px,
              py,
              prevPx: effectivePrev ? effectivePrev.x : null,
              prevPy: effectivePrev ? effectivePrev.y : null,
              layer,
              host,
              composing,
              recentInsert: !composing && now() - lastInsertAt < 180,
              recentDelete: !composing && now() - lastDeleteAt < 180,
            },
          }));

          if (now() - lastBadgeAt > 250) {
            lastBadgeAt = now();
            badgeText(' · ' + Math.round(sx) + ',' + Math.round(sy) + ' h' + Math.round(sh));
          }
        }

        const schedule = () => {
          if (!frame) frame = raf(place);
        };

        /**
         * Layout does not jump — it settles. Opening the sidebar slides the composer across for
         * ~200ms, so a single re-measure lands on a stale frame.
         *
         * While the shell animates the caret must *track* the layout, not chase it: its own
         * 145ms slide would restart on every re-measure and the bar would trail the composer
         * for as long as the animation runs. During a settle window we run at frame rate with
         * the transition off, then hand the transition back for ordinary typing.
         */
        function settle(ms = 480) {
          settleUntil = Math.max(settleUntil, now() + ms);
          if (!settling) {
            settling = true;
            caret.style.transition = 'none';
          }
          if (!settleRaf) settleRaf = raf(settleTick);
        }

        function endSettle() {
          if (!settling) return;
          settling = false;
          caret.style.transition = '';
        }

        function settleTick() {
          settleRaf = 0;
          if (!host) {
            endSettle();
            return;
          }
          place();
          if (now() < settleUntil) settleRaf = raf(settleTick);
          else endSettle();
        }

        /* ----------------------------------------------------------------- host state ---- */

        function watch(on) {
          if (on && !watchdog) {
            watchdog = window.setInterval(() => {
              if (!host) return;
              if (alive(host)) {
                // Still healthy — but a view swap can cover the composer without any event we
                // listen to, so keep re-validating. place() is the gate that hides the caret
                // when the hit test says we are no longer on top.
                schedule();
                return;
              }
              // The field may have been replaced (route swap re-creates the Lexical editor)
              // without a focusin; adopt the new one instead of just going dark.
              const active = doc.activeElement;
              setHost(isEditable(active) && active !== host ? active : null);
            }, 150);
          } else if (!on && watchdog) {
            window.clearInterval(watchdog);
            watchdog = 0;
          }
        }

        function setHost(next) {
          if (host === next) return;
          if (host) {
            host.classList.remove('beauty-caret-host');
            if (resizeObserver) resizeObserver.unobserve(host);
            if (editorObserver) editorObserver.disconnect();
          }
          host = next;
          if (host) {
            host.classList.add('beauty-caret-host');
            ensureLayer(host);
            if (resizeObserver) resizeObserver.observe(host);
            if (editorObserver) {
              editorObserver.observe(host, { childList: true, subtree: true, characterData: true });
            }
            watch(true);
            place(); // paint in the same task as the focus event, not one frame later
            settle(150);
          } else {
            watch(false);
            hide('idle');
          }
        }

        const syncHost = () => setHost(isEditable(doc.activeElement) ? doc.activeElement : null);

        const onKey = () => {
          lastTypedAt = Date.now();
          if (!composing) {
            caret.setAttribute('data-blink', '0');
            window.clearTimeout(blinkTimer);
            blinkTimer = window.setTimeout(() => {
              if (!composing) caret.setAttribute('data-blink', '1');
            }, 520);
          }
          schedule();
        };

        const bind = (target, type, fn, opts) => {
          target.addEventListener(type, fn, opts);
          listeners.push(() => target.removeEventListener(type, fn, opts));
        };
        const capture = { capture: true, passive: true };

        bind(doc, 'focusin', (e) => {
          if (isEditable(e.target)) setHost(e.target);
        }, capture);
        bind(doc, 'focusout', () => setTimeout(syncHost, 0), capture);
        bind(doc, 'selectionchange', schedule, capture);
        bind(doc, 'input', (e) => {
          const it = e && e.inputType ? e.inputType : '';
          if (!composing && it && it.startsWith('delete')) {
            lastDeleteAt = now();
          } else if (!composing && (!it || it === 'insertText' || it === 'insertCompositionText' || it === 'insertFromComposition')) {
            lastInsertAt = now();
          }
          onKey();
        }, capture);
        bind(doc, 'keyup', onKey, capture);
        bind(doc, 'click', onKey, capture);
        bind(doc, 'scroll', schedule, capture);
        bind(window, 'resize', () => settle(), { passive: true });

        // Losing the window is not a focusout — the caret would sit there blinking while you
        // are in another app. Hide on blur, re-sync on return.
        bind(window, 'blur', () => setHost(null), { passive: true });
        bind(window, 'focus', () => setTimeout(syncHost, 0), { passive: true });
        bind(doc, 'visibilitychange', () => {
          if (doc.hidden) setHost(null);
        }, capture);

        bind(doc, 'compositionstart', () => {
          composing = true;
          compAnchor = lastShot ? { x: lastShot.x, y: lastShot.y } : null;
          caret.setAttribute('data-ime', '1');
        }, capture);
        bind(doc, 'compositionend', () => {
          composing = false;
          lastInsertAt = now();
          caret.removeAttribute('data-ime');
          schedule();
        }, capture);

        /**
         * Which shell animations can actually move the composer?
         *
         * Only the ones on an *ancestor* of the composer card. That distinction matters more
         * than it looks: the shell has transitions everywhere — every button hover, every
         * menu fade, every chevron. Reacting to all of them meant `settle()` was running
         * almost continuously during normal use, and `settle()` turns the caret's slide off.
         * The caret therefore *teleported* whenever the pointer had recently hovered
         * anything — which is exactly what "平滑效果很差" was.
         *
         * The caret itself is excluded too: it animates on every keystroke, and letting it
         * count as a shell animation turned it into a self-feeding loop.
         */
        const shellAnim = (e) => {
          if (!host) return;
          const t = e.target;
          if (!t || t === caret) return;
          const card = host.closest('[data-composer-card]') || host;
          // Must be a *container* of the card, not something inside it.
          if (!t.contains || !t.contains(card)) return;
          settle(700);
        };
        bind(doc, 'transitionrun', shellAnim, { capture: true, passive: true });
        bind(doc, 'transitionstart', shellAnim, { capture: true, passive: true });
        bind(doc, 'animationstart', shellAnim, { capture: true, passive: true });
        bind(doc, 'transitionend', shellAnim, { capture: true, passive: true });
        bind(doc, 'animationend', shellAnim, { capture: true, passive: true });

        // Sidebar / right-bar open+close flip attributes on the shell and then animate the
        // composer sideways — the input can keep its exact width, so a ResizeObserver never
        // fires. Watching the shell attributes is what catches that case.
        if (typeof MutationObserver === 'function' && doc.body) {
          const mo = new MutationObserver(() => {
            if (host) settle(480);
          });
          mo.observe(doc.body, {
            attributes: true,
            subtree: true,
            attributeFilter: [
              'data-sidebar-collapsed',
              'data-sidebar-drawer',
              'data-rightbar-collapsed',
              'data-rightbar-fullscreen',
            ],
          });
          listeners.push(() => mo.disconnect());
        }

        // Editor content is often changed programmatically (send clears the field) without an
        // input or selectionchange event. Watching the subtree is the only way to keep up.
        if (typeof MutationObserver === 'function') {
          editorObserver = new MutationObserver(() => {
            // Content changed: re-measure once. This must NOT go through settle — settle turns
            // the slide off for frame-rate tracking, and typing IS a content change, so every
            // keystroke would turn into a jump.
            if (host) schedule();
          });
        }

        if (typeof ResizeObserver === 'function') {
          let deferredCaretSettle = false;
          resizeObserver = new ResizeObserver(() => {
            if (window.__dshBeautifySwitching) {
              deferredCaretSettle = true;
              return;
            }
            if (host) settle(240);
          });
          const ro = resizeObserver;
          listeners.push(() => ro.disconnect());
          bind(window, 'dsh-beautify-switch-end', () => {
            if (deferredCaretSettle) {
              deferredCaretSettle = false;
              if (host) schedule();
            }
          });
        }

        // Closing the shell panes is also a good moment to re-measure once the drawer finishes.
        bind(doc, 'click', (e) => {
          const t = e.target;
          if (!host || !t || !t.closest) return;
          if (t.closest('[data-sidebar-toggle],[data-sidebar-opener],[data-rightbar-col],[data-shell-leading]')) {
            if (!window.__dshBeautifySwitching) settle(260);
          }
        }, { capture: true, passive: true });

        env.dispose(() => {
          if (frame) {
            cancelRaf(frame);
            frame = 0;
          }
          if (settleRaf) {
            cancelRaf(settleRaf);
            settleRaf = 0;
          }
          window.clearTimeout(blinkTimer);
          watch(false);
          for (const off of listeners) off();
          listeners.length = 0;
          if (host) {
            host.classList.remove('beauty-caret-host');
            host = null;
          }
        });

        syncHost();
      },
    };

    /**
     * 02 — caret trail.
     *
     * A soft glow that follows the smooth caret and only appears while typing: it fades in on
     * key press and out 420ms after the last one. Pure decoration, driven by the caret event
     * above so it never measures the DOM a second time.
     */

/* features/caret/smooth-text.js — GPU feathered ink curtain for smooth typing & deletion */
    const smoothText = {
      id: 'smooth-text',
      title: '平滑文本输入与删除',
      defaultOn: true,
      setup(env) {
        const doc = env.doc;
        env.style(
          [
            '.beauty-type-veil {',
            '  position: absolute;',
            '  top: 0;',
            '  left: 0;',
            '  pointer-events: none;',
            '  z-index: 1;',
            '  transform-origin: right center;',
            '  will-change: transform, opacity;',
            '}',
            '.beauty-type-veil[data-dir="del"] {',
            '  transform-origin: left center;',
            '  border-radius: 3px;',
            '}',
          ].join('\n'),
          'beauty-smooth-text-style',
        );

        const parseRgba = (str) => {
          if (!str) return null;
          const m = str.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+))?\s*\)/i);
          if (!m) return null;
          return {
            r: Number(m[1]),
            g: Number(m[2]),
            b: Number(m[3]),
            a: m[4] === undefined ? 1 : Number(m[4]),
          };
        };

        const blendOver = (fg, bg) => {
          if (!fg || fg.a <= 0) return bg;
          if (fg.a >= 0.99) return { r: fg.r, g: fg.g, b: fg.b, a: 1 };
          const a = fg.a;
          return {
            r: Math.round(fg.r * a + bg.r * (1 - a)),
            g: Math.round(fg.g * a + bg.g * (1 - a)),
            b: Math.round(fg.b * a + bg.b * (1 - a)),
            a: 1,
          };
        };

        let cachedBg = '';
        let cachedAt = 0;
        let cachedHost = null;
        let cachedDark = false;

        const resolveSurfaceBg = (hostEl) => {
          const isDark = !!(doc.body && doc.body.hasAttribute('data-ds-dark-theme'));
          const t = now();
          if (cachedBg && cachedHost === hostEl && cachedDark === isDark && t - cachedAt < 250) {
            return cachedBg;
          }
          let cur = isDark ? { r: 14, g: 14, b: 17, a: 1 } : { r: 255, g: 255, b: 255, a: 1 };
          const chain = [
            doc.body,
            hostEl && hostEl.closest ? hostEl.closest('[data-composer-card]') : null,
            hostEl,
          ];
          for (const el of chain) {
            if (!el) continue;
            const c = parseRgba(window.getComputedStyle(el).backgroundColor);
            if (c) cur = blendOver(c, cur);
          }
          cachedBg = 'rgb(' + cur.r + ', ' + cur.g + ', ' + cur.b + ')';
          cachedAt = t;
          cachedHost = hostEl;
          cachedDark = isDark;
          return cachedBg;
        };

        const activeVeils = [];

        env.on(window, NS + ':caret', (e) => {
          if (prefersReducedMotion() || configApi.get('motion', 'balanced') === 'off') return;
          const d = e.detail || {};
          if (!d.visible || d.composing || !d.layer || !d.host) return;
          if (d.prevPx === null || d.prevPx === undefined || d.prevPy === null || d.prevPy === undefined) return;

          const isInsert = !!d.recentInsert;
          const isDelete = !!d.recentDelete;
          if (!isInsert && !isDelete) return;

          const dx = d.px - d.prevPx;
          const dy = Math.abs(d.py - d.prevPy);
          const h = d.h || 18;
          if (dy > Math.max(6, h * 0.45)) return;

          const rawSlide = getComputedStyle(doc.documentElement).getPropertyValue('--b-dur-slide');
          const slideDur = parseFloat(rawSlide) || 145;

          if (isInsert && dx >= 1.5 && dx <= 340) {
            const dur = Math.min(240, Math.max(85, Math.round(slideDur * 1.05)));
            const bg = resolveSurfaceBg(d.host);

            while (activeVeils.length >= 8) {
              const oldest = activeVeils.shift();
              if (oldest) oldest.cleanup();
            }

            const veil = doc.createElement('div');
            veil.className = 'beauty-type-veil';
            veil.setAttribute('data-beautify-owned', '');
            veil.setAttribute('aria-hidden', 'true');
            veil.style.left = (d.prevPx - 1) + 'px';
            veil.style.top = (d.py - 2) + 'px';
            veil.style.width = (dx + 4) + 'px';
            veil.style.height = (h + 4) + 'px';
            veil.style.background = 'linear-gradient(90deg, transparent 0%, ' + bg + ' 38%, ' + bg + ' 100%)';

            d.layer.appendChild(veil);

            let cleaned = false;
            const entry = {
              cleanup: () => {
                if (cleaned) return;
                cleaned = true;
                const idx = activeVeils.indexOf(entry);
                if (idx >= 0) activeVeils.splice(idx, 1);
                if (veil.parentNode) veil.remove();
              },
            };
            activeVeils.push(entry);

            if (typeof veil.animate === 'function') {
              const anim = veil.animate(
                [
                  { transform: 'scaleX(1)', opacity: 0.92 },
                  { transform: 'scaleX(0)', opacity: 0 },
                ],
                { duration: dur, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'forwards' },
              );
              anim.onfinish = entry.cleanup;
              anim.oncancel = entry.cleanup;
            }
            setTimeout(entry.cleanup, dur + 80);
            return;
          }

          if (isDelete && dx <= -1.5 && dx >= -340) {
            const span = Math.abs(dx);
            const dur = Math.min(200, Math.max(75, Math.round(slideDur * 0.85)));
            const isDark = !!(doc.body && doc.body.hasAttribute('data-ds-dark-theme'));
            const tint = isDark ? 'rgba(255, 255, 255, 0.13)' : 'rgba(15, 23, 42, 0.10)';

            while (activeVeils.length >= 8) {
              const oldest = activeVeils.shift();
              if (oldest) oldest.cleanup();
            }

            const veil = doc.createElement('div');
            veil.className = 'beauty-type-veil';
            veil.setAttribute('data-dir', 'del');
            veil.setAttribute('data-beautify-owned', '');
            veil.setAttribute('aria-hidden', 'true');
            veil.style.left = d.px + 'px';
            veil.style.top = (d.py + 1) + 'px';
            veil.style.width = (span + 2) + 'px';
            veil.style.height = Math.max(12, h - 2) + 'px';
            veil.style.background =
              'linear-gradient(90deg, ' + tint + ' 0%, color-mix(in srgb, var(--b-accent, #4f8dff) 16%, ' + tint + ') 55%, transparent 100%)';

            d.layer.appendChild(veil);

            let cleaned = false;
            const entry = {
              cleanup: () => {
                if (cleaned) return;
                cleaned = true;
                const idx = activeVeils.indexOf(entry);
                if (idx >= 0) activeVeils.splice(idx, 1);
                if (veil.parentNode) veil.remove();
              },
            };
            activeVeils.push(entry);

            if (typeof veil.animate === 'function') {
              const anim = veil.animate(
                [
                  { transform: 'scaleX(1)', opacity: 0.72 },
                  { transform: 'scaleX(0.15)', opacity: 0 },
                ],
                { duration: dur, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'forwards' },
              );
              anim.onfinish = entry.cleanup;
              anim.oncancel = entry.cleanup;
            }
            setTimeout(entry.cleanup, dur + 80);
          }
        });

        env.dispose(() => {
          while (activeVeils.length > 0) {
            const item = activeVeils.pop();
            if (item) item.cleanup();
          }
        });
      },
    };

/* features/caret/caret-trail.js — trailing glow behind the caret */
    const caretTrail = {
      id: 'caret-trail',
      title: '光标拖尾',
      /* Off by default: the blurred halo reads as a stray blue dot hanging below the bar,
         which is not what a caret should look like. Kept as an opt-in for anyone who wants it. */
      defaultOn: false,
      setup(env) {
        env.style(
          [
            '.beauty-trail {',
            '  position: fixed; top: 0; left: 0; width: 18px; height: 18px; margin: -9px 0 0 -9px;',
            '  border-radius: 50%; pointer-events: none; z-index: 2147482999; opacity: 0;',
            '  background: radial-gradient(circle, var(--b-halo, rgba(79,141,255,.24)) 0%, transparent 70%);',
            '  transform: translate3d(-40px, -40px, 0) scale(.6);',
            '  transition: opacity calc(var(--b-dur-fade, 140ms) * 2) var(--b-ease, ease-out),',
            '              transform 90ms linear;',
            '}',
            '.beauty-trail[data-visible="1"] { opacity: calc(.45 + .55 * var(--b-glow, .6)); }',
          ].join('\n'),
          'beauty-trail-style',
        );

        const dot = env.el('div', { class: 'beauty-trail', 'aria-hidden': 'true' });
        let idleTimer = 0;

        env.on(window, NS + ':caret', (e) => {
          const d = e.detail || {};
          if (!d.visible) {
            dot.removeAttribute('data-visible');
            window.clearTimeout(idleTimer);
            return;
          }
          const h = d.h || 16;
          // Sit at the foot of the caret so it reads as a glow under the glyphs.
          dot.style.transform =
            'translate3d(' + Math.round(d.x + 1) + 'px, ' + Math.round(d.y + h) + 'px, 0) scale(1)';
          dot.setAttribute('data-visible', '1');
          window.clearTimeout(idleTimer);
          idleTimer = window.setTimeout(() => dot.removeAttribute('data-visible'), 420);
        });

        env.dispose(() => window.clearTimeout(idleTimer));
      },
    };

    /**
     * 03 — agy shell.
     *
     * The first layer of the agy (Antigravity) look: the composer as a piece of glass, a blue
     * wash at the top of the sidebar, a rounded centre column.
     *
     * Deliberately colour-and-radius only. Nothing here changes a box size, a padding or a
     * font metric, so enabling it cannot move a single glyph — which also means it cannot
     * break the smooth caret's alignment.
     *
     * Everything is written against host design tokens (`--dsw-*`) plus one local variable
     * block, so light and dark themes both stay correct without a second rule set.
     */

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
@container (max-width: 360px) {
  html[data-beautify-agy] [data-composer-card] > [class*="_row"] .beauty-stat-item[data-kind="quota"] {
    display: none !important;
  }
}
@container (max-width: 310px) {
  html[data-beautify-agy] [data-composer-card] > [class*="_row"] .beauty-stat-item[data-kind="speed"] {
    display: none !important;
  }
}
@container (max-width: 440px) {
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

/* features/shell/agy-shell.js — agy surface treatment & composer row rearrangement */
    const agyShell = {
      id: 'agy-shell',
      title: '输入框布局与质感',
      defaultOn: true,
      setup(env) {
        document.documentElement.setAttribute('data-beautify-agy', '1');
        env.dispose(() => document.documentElement.removeAttribute('data-beautify-agy'));

        /* A hot-replaced instance leaves its own metrics row behind, which reads as a doubled
           line. Anything of ours already in the document belongs to a dead instance. */
        for (const stale of doc.querySelectorAll('.beauty-stats, .beauty-pop')) stale.remove();

        env.style(AGY_SHELL_SURFACE_CSS + '\n' + AGY_SHELL_COMPOSER_CSS, 'beauty-agy-shell-style');

        /* -- metrics row: hide the host sentences, draw one compact line of our own --------- */

        /* The row is four pills, each `[data-composer-stat]` with an icon plus a sentence.
           Rewriting those sentences fights React on every render (and stacked a second icon
           next to the host's own), so the sentence layer is hidden and a single overlay line
           is drawn over the same row: same place, same height, our typography. */
        let statsRow = null;
        let statsUi = null;
        /* Icon strip drawn on the control line; the host pills it forwards to stay in the DOM. */
        let iconBar = null;
        /* Where the pill slot normally lives, so it can be put back on teardown. */
        let dockHome = null;
        /* A stale instance may still have left its cloned icon row behind. */
        const sweepClones = () => {
          for (const el of doc.querySelectorAll('.beauty-statrow')) el.remove();
        };


        const grab = (re, text) => {
          const m = (' ' + text.replace(/\s+/g, ' ') + ' ').match(re);
          return m ? m[1].trim() : '';
        };

        /* Every mark is the same progress ring the context meter uses, filled by each metric's
           own share of a soft ceiling 鈥?the counts have no natural maximum, so the ceilings are
           deliberately round numbers that read well rather than a hard limit. */
        /* Ring fill needs a ceiling that a normal turn actually stays under, otherwise every
           gauge sits pinned at 100% and stops saying anything. */
        const CEIL = { steps: 120, tps: 100, tokens: 1e6, pct: 100 };

        const toNumber = (s) => {
          if (!s) return 0;
          const m = String(s).match(/([\d.]+)\s*([KMB]?)/i);
          if (!m) return 0;
          const unit = (m[2] || '').toUpperCase();
          const base = parseFloat(m[1]);
          if (!isFinite(base)) return 0;
          return base * (unit === 'K' ? 1e3 : unit === 'M' ? 1e6 : unit === 'B' ? 1e9 : 1);
        };

        /* A count has no natural maximum, so a plain n/cap ratio pins the gauge at full as soon
           as a turn gets long. The saturating curve always leaves the ring partly open, which
           is what makes it readable at a glance. */
        const soft = (n, cap) => {
          const v = Number(n) || 0;
          return (v / (v + cap)) * 100;
        };

        /* Each chip carries the rows it will show when opened, so the panel is a view of the
           same numbers the ring draws 鈥?not a second, separately parsed source. */
        const buildChips = (text) => {
          const turns = grab(/(\d+)\s*\u8f6e/, text);
          const steps = grab(/(\d+)\s*\u6b65/, text);
          const tps = grab(/([\d.]+)\s*tok\s*\/\s*s/i, text);
          const total = grab(/([\d.]+[KMB]?)\s*tok(?!\s*\/)/i, text);
          const pct = grab(/(\d+)\s*%/, text);
          const chips = [];
          const rounds = [turns, steps].filter(Boolean).join('/');

          if (rounds) {
            const rows = [];
            if (turns) rows.push(['\u8f6e\u6b21', turns]);
            if (steps) rows.push(['\u6b65\u6570', steps]);
            chips.push({
              key: 'turns',
              stat: 'activity',
              parts: [{ frac: soft(toNumber(steps), 600), text: rounds }],
              label: 'turns/steps',
              rows,
            });
          }
          if (tps || pct) {
            const parts = [];
            const rows = [];
            if (tps) {
              parts.push({ frac: soft(toNumber(tps), 80), text: tps + '/s' });
              rows.push(['tps', tps + ' tok/s']);
            }
            if (pct) {
              parts.push({ frac: toNumber(pct), text: pct + '%' });
              rows.push(['缂撳瓨鍛戒腑', pct + '%']);
            }
            chips.push({ key: 'speed', stat: 'cache', parts, label: 'chip', rows });
          }
          if (total) {
            chips.push({
              key: 'tokens',
              stat: 'tokens',
              parts: [{ frac: soft(toNumber(total), 5e6), text: total }],
              label: '鏈細璇?token',
              rows: [['绱鐢ㄩ噺', total + ' tokens']],
            });
          }
          return chips;
        };

        const SVG_NS = 'http://www.w3.org/2000/svg';

        const ring = (frac) => {
          const pct = Math.max(0, Math.min(100, Number(frac) || 0));
          const r = 5.6;
          const c = 2 * Math.PI * r;
          const svg = doc.createElementNS(SVG_NS, 'svg');
          svg.setAttribute('viewBox', '0 0 15 15');
          svg.setAttribute('width', '15');
          svg.setAttribute('height', '15');
          svg.setAttribute('aria-hidden', 'true');

          const track = doc.createElementNS(SVG_NS, 'circle');
          track.setAttribute('cx', '7.5');
          track.setAttribute('cy', '7.5');
          track.setAttribute('r', String(r));
          track.setAttribute('fill', 'none');
          track.setAttribute('stroke', 'currentColor');
          track.setAttribute('stroke-width', '1.6');
          track.setAttribute('stroke-opacity', '.22');

          const arc = doc.createElementNS(SVG_NS, 'circle');
          arc.setAttribute('cx', '7.5');
          arc.setAttribute('cy', '7.5');
          arc.setAttribute('r', String(r));
          arc.setAttribute('fill', 'none');
          arc.setAttribute('stroke', 'currentColor');
          arc.setAttribute('stroke-width', '1.6');
          arc.setAttribute('stroke-opacity', '.95');
          arc.setAttribute('stroke-linecap', 'round');
          arc.setAttribute('stroke-dasharray', c.toFixed(2));
          arc.setAttribute('stroke-dashoffset', (c * (1 - pct / 100)).toFixed(2));
          arc.setAttribute('transform', 'rotate(-90 7.5 7.5)');

          svg.appendChild(track);
          svg.appendChild(arc);
          const el = env.el('span', { class: 'beauty-ring' });
          el.appendChild(svg);
          return el;
        };

        /* One open panel at a time, anchored to the chip that opened it. */
        let pop = null;
        let popOwner = null;

        const closePop = () => {
          if (pop) pop.remove();
          if (popOwner) popOwner.removeAttribute('data-open');
          pop = null;
          popOwner = null;
        };

        /* The panel header carries the marker the host itself uses for this stat, cloned from
           the pill it ships. Copying the node keeps the drawing identical to every other icon
           in the shell 鈥?no redrawn paths, no second visual language. */
        const iconFor = (stat) => {
          if (!stat) return null;
          const pill = doc.querySelector('[data-composer-stat="' + stat + '"]');
          const svg = pill && pill.querySelector('svg');
          return svg ? svg.cloneNode(true) : null;
        };

        const openPop = (chipEl, chip) => {
          closePop();
          pop = env.el('div', { class: 'beauty-pop', role: 'group', 'data-beautify-owned': '1' });
          const head = env.el('div', { class: 'beauty-pop-title' }, pop);
          const mark = iconFor(chip.stat);
          if (mark) {
            const slot = env.el('span', { class: 'beauty-pop-icon' }, head);
            slot.appendChild(mark);
          }
          env.el('span', { text: chip.label }, head);
          for (const [name, value] of chip.rows) {
            const row = env.el('div', { class: 'beauty-pop-row' }, pop);
            env.el('span', { class: 'beauty-pop-k', text: name }, row);
            env.el('span', { class: 'beauty-pop-v', text: value }, row);
          }
          chipEl.appendChild(pop);
          chipEl.setAttribute('data-open', '');
          popOwner = chipEl;
        };

        const paintStats = (chips) => {
          if (!statsUi) return;
          closePop();
          statsUi.textContent = '';
          for (const chip of chips) {
            const btn = env.el('button', {
              class: 'beauty-stat',
              type: 'button',
              'aria-label': chip.label,
              'aria-expanded': 'false',
            }, statsUi);
            for (const part of chip.parts) {
              const wrap = env.el('span', { class: 'beauty-part' }, btn);
              wrap.appendChild(ring(part.frac));
              env.el('b', { text: part.text }, wrap);
            }
            env.on(btn, 'click', (e) => {
              e.preventDefault();
              e.stopPropagation();
              if (popOwner === btn) {
                closePop();
                btn.setAttribute('aria-expanded', 'false');
                return;
              }
              openPop(btn, chip);
              btn.setAttribute('aria-expanded', 'true');
            });
          }
        };

        /* Dismissal follows the same rule as any popover: click away, or press Escape. */
        env.on(doc, 'pointerdown', (e) => {
          if (!pop) return;
          const t = e.target;
          if (pop.contains(t) || (popOwner && popOwner.contains(t))) return;
          closePop();
        }, true);
        env.on(doc, 'keydown', (e) => {
          if (e.key === 'Escape' && pop) closePop();
        }, true);

        /* Locate the host's stat pills. `[data-composer-stat]` is the contract, but a build may
           render them without it 鈥?then fall back to any short leaf whose text reads like a
           metric, deepest match only. */
        /* A lone percentage is the context meter 鈥?not a stat row. Only the sentence-shaped
           metrics qualify, so the meter can never be mistaken for the row we rebuild. */
        const STAT_TEXT_RE = /(\d+\s*\u8f6e|\d+\s*\u6b65|tok\s*\/\s*s|\u7f13\u5b58|tokens?\s*[:：])/i;

        const findPills = () => {
          const tagged = Array.from(doc.querySelectorAll('[data-composer-stat]'));
          if (tagged.length) return tagged;
          const card = doc.querySelector('[data-composer-card]');
          const scope = (card && card.parentElement) || card || doc.body;
          const hits = [];
          for (const el of scope.querySelectorAll('span, div, li, p')) {
            if (el.closest('[data-beautify-owned]')) continue;
            if (el.childElementCount > 3) continue;
            const t = (el.textContent || '').replace(/\s+/g, ' ').trim();
            if (!t || t.length < 5 || t.length > 60 || !STAT_TEXT_RE.test(t)) continue;
            const r = el.getBoundingClientRect();
            if (r.height === 0 || r.height > 44) continue;
            hits.push(el);
          }
          return hits.filter((el) => !hits.some((other) => other !== el && el.contains(other)));
        };

        /* Everything is flattened into one flex line, then ordered by number 鈥?no node is
           moved, so React's reconciliation never sees a child it did not put there. */
        const flatten = (el) => {
          if (!el) return;
          if (!el.hasAttribute('hidden')) el.setAttribute('data-beauty-flat', '');
          /* `order` is only honoured between siblings, and these wrappers sit one level down.
             Inlining them makes their children real siblings of the row; the rule that keeps a
             hidden wrapper hidden lives in CSS, so nothing becomes visible that should not be. */
          el.style.setProperty('display', 'contents', 'important');
        };

        const orderOf = (el, n, pushRight) => {
          if (!el) return;
          if (el.style.order !== String(n)) el.style.order = String(n);
          if (pushRight && el.style.marginLeft !== 'auto') el.style.marginLeft = 'auto';
        };

        const findAdd = () => {
          /* Two composers exist at once; the first one in document order is usually the hidden
             empty-state one, and tagging it left the visible plus unanimated. Resolve the card
             that the user is actually looking at instead. */
          const cards = Array.from(doc.querySelectorAll('[data-composer-card]'));
          const focused = cards.find((c) => c.contains(doc.activeElement));
          const visible = cards.filter((c) => {
            const r = c.getBoundingClientRect();
            return r.width > 40 && r.height > 20;
          });
          const card = focused || visible[visible.length - 1] || cards[cards.length - 1];
          const sel = 'button[aria-haspopup="listbox"], [class*="_add"]';
          const inCard = card && card.querySelector(sel);
          if (inCard) return inCard;
          const inSeat = card && card.querySelector('[data-composer-seat] ' + sel);
          if (inSeat) return inSeat;
          return doc.querySelector('[class*="_input"] [class*="_add"]');
        };

        /* Lucide geometry, 24px grid, stroke 1.75 — the icon set the design skill mandates.
           Three panels, three different questions: how full is the window, how fast is it
           going (speed and cache hit belong to the same story), and how much is left to spend. */
        const STAT_SPECS = [
          {
            id: 'context',
            label: '上下文用量',
            path: '<path d="M21.21 15.89A10 10 0 1 1 8 2.83"/><path d="M22 12A10 10 0 0 0 12 2v10z"/>',
          },
          {
            id: 'speed',
            label: '输出速度与缓存命中',
            path: '<path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>',
          },
          {
            id: 'quota',
            label: '额度查询',
            path:
              '<path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0 0 4h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5"/><path d="M16 12h.01"/>',
          },
        ];

        let quotaCache = null;
        let quotaLoading = false;
        let quotaData = null;

        const fetchQuota = (force) => {
          if (!force && quotaCache && Date.now() < quotaCache.until) return;
          if (quotaLoading) return;
          quotaLoading = true;
          const finish = (data, text) => {
            quotaLoading = false;
            quotaData = data || null;
            quotaCache = { text: text || '', until: Date.now() + 60000 };
            for (const b of doc.querySelectorAll('.beauty-bar')) b.removeAttribute('data-sig');
            syncSoon();
          };
          const api =
            window.__dshBalance ||
            window.__ourFreeModel ||
            (window.dshmarket && window.dshmarket.balance);
          if (api && typeof api.get === 'function') {
            Promise.resolve(api.get())
              .then((v) => {
                const text =
                  typeof v === 'object' ? String(v.amount || v.balance || v.text || '') : String(v);
                finish({ configured: true, source: '余额插件', total: text }, text);
              })
              .catch(() => finish(null, ''));
            return;
          }
          fetch('/api/dsh-beautify/balance' + (force ? '?force=1' : ''))
            .then((r) => (r.ok ? r.json() : null))
            .then((d) => {
              if (!d) return finish(null, '');
              const cur = d.currency || '¥';
              const text =
                d.configured && typeof d.total === 'number' && Number.isFinite(d.total)
                  ? cur + d.total.toFixed(2)
                  : '';
              finish(d, text);
            })
            .catch(() => finish(null, ''));
        };

        env.on(window, 'dsh-beautify:quota-refresh', () => {
          quotaCache = null;
          fetchQuota(true);
        });
        env.on(window, NS + ':context-update', () => {
          syncSoon();
        });

        /* Remembers the trigger and row of the visible composer. While a turn is generating the
           host hides `.tools`, so `findAdd()` stops matching — without this the stat bar froze
           and then disappeared, because the whole layout pass bailed out on the missing plus. */
        const lastSeen = { add: null };

        function layoutRow() {
          const add = findAdd() || (lastSeen.add && lastSeen.add.isConnected ? lastSeen.add : null);
          if (!add) return null;
          lastSeen.add = add;
          /* The plus keeps its own open state (host aria-expanded) and its own animation
             (42-add-rotator). We only mark it, so the row layout can find it later — mirroring
             the state onto a second attribute here is what used to make two rules disagree. */
          if (!add.hasAttribute('data-beauty-add')) add.setAttribute('data-beauty-add', '');
          const tools = add.parentElement;
          const row = tools && tools.parentElement;
          if (!row) return null;
          row.setAttribute('data-beauty-row', '');
          flatten(tools);

          const trailing = Array.from(row.children).find((el) =>
            /_trailing/.test(String(el.className)),
          );
          if (trailing) {
            trailing.style.setProperty('justify-content', 'flex-start', 'important');
            trailing.style.setProperty('gap', '10px', 'important');
          }
          flatten(trailing);
          const controls = trailing
            ? trailing.querySelector('[class*="_standardControls"]')
            : null;
          flatten(controls);
          /* The stat pills live in this cluster, not in the dock 鈥?it is the container that
             centres them between the picker and the buttons. Left-align it so the icons follow
             the picker directly and only the controls on the right are pushed over. */
          if (controls) {
            controls.style.setProperty('justify-content', 'flex-start', 'important');
            controls.style.setProperty('gap', '10px', 'important');
            controls.style.setProperty('flex', '0 0 auto', 'important');
          }
          const modes = tools.querySelector('[class*="_modes"]');
          flatten(modes);

          /* Permission and plan are slot hosts with stable names, so they are found by slot
             rather than by an internal wrapper class that can move between builds. */
          const permSlot =
            row.querySelector('[data-slot="conversation.input.permission"]') ||
            (modes ? modes.children[0] : null);
          const planSlot =
            row.querySelector('[data-slot="conversation.input.plan"]') ||
            (modes ? modes.children[1] : null);
          const permItem = permSlot ? permSlot.firstElementChild || permSlot : null;

          orderOf(add, 1);

          /* The model trigger is the menu button inside `.standardControls` 鈥?the permission
             trigger in `.modes` is also a `[class*="trigger"]`, and it comes first in the DOM,
             so a document-wide query would move the wrong control. */
          let modelBtn = controls
            ? controls.querySelector('button[aria-haspopup="menu"], button[class*="trigger"]')
            : null;
          if (!modelBtn && trailing) {
            modelBtn = trailing.querySelector(
              'button[class*="trigger"], button[aria-haspopup="menu"]',
            );
          }
          const modelRoot = modelBtn ? modelBtn.parentElement : null;
          orderOf(modelRoot, 2);
          /* The trigger is a flex child and stretches, so its right edge drifts far past the
             label. Pin the whole chain to intrinsic width, otherwise the strip anchors to
             empty space instead of to the picker. */
          for (let n = modelBtn; n && n !== row; n = n.parentElement) {
            n.style.setProperty('flex', '0 1 auto', 'important');
            n.style.setProperty('width', 'auto', 'important');
            n.style.setProperty('min-width', '0', 'important');
            n.style.setProperty('max-width', '100%', 'important');
          }

          /* The ring already carries the context figure; the digits are what makes the strip
             wide. Only leaf elements are touched 鈥?zeroing a wrapper that happens to contain
             nothing but "13%" would take the whole row with it. */
          for (const el of row.querySelectorAll('span, div')) {
            if (el.childElementCount !== 0) continue;
            if (!/^\s*\d{1,3}\s*%\s*$/.test((el.textContent || '').trim())) continue;
            el.style.setProperty('font-size', '0px', 'important');
            el.classList.add('beauty-pct-off');
          }

          /* The host owns this slot and renders its children only while it stays in its own
             place; pulling it out of its parent (or out of flow) makes it render empty. So the
             pill row is left where it is and only its presentation is narrowed. */

          sweepClones();

          if (modes) {
            orderOf(permItem, 4, true);
            orderOf(planSlot, 5);
          } else {
            orderOf(permItem, 4, true);
            orderOf(planSlot, 5);
          }
          const mic = controls
            ? Array.from(controls.children).find((el) => el !== modelRoot)
            : null;
          orderOf(mic, 6);

          if (trailing) {
            for (const el of trailing.children) {
              if (el === controls) continue;
              if (/_activity/.test(String(el.className))) orderOf(el, 7);
              else if (el.tagName === 'BUTTON') orderOf(el, 8);
            }
          }
          /* Measured against each dock's own untransformed origin, otherwise the offset would
             compound on every sync and the strip would drift. */
          for (const dock of Array.from(doc.querySelectorAll('[data-composer-dock]'))) {
            if (!dock.querySelector('[data-composer-stat]')) continue;
            /* The strip leaves the card's box once lifted, so the wrappers that clip it have to
               stop clipping — otherwise the icons are drawn outside the visible area. */
            for (let n = dock.parentElement, i = 0; n && i < 3; n = n.parentElement, i += 1) {
              n.style.setProperty('overflow', 'visible', 'important');
            }
            /* The figures are redundant next to their rings. Only leaf nodes are touched: a
               wrapper holding nothing but "26%" would take the whole strip with it. */
            for (const el of dock.querySelectorAll('span, div')) {
              if (el.childElementCount !== 0) continue;
              if (!/^\s*\d{1,3}\s*%\s*$/.test((el.textContent || '').trim())) continue;
              el.style.setProperty('font-size', '0px', 'important');
            }
            const numVar = (name, fallback) => {
              const v = parseFloat(dock.style.getPropertyValue(name));
              return Number.isFinite(v) ? v : fallback;
            };
            const appliedX = numVar('--b-dock-x', 0);
            const appliedY = numVar('--b-dock-y', -26);
            const dr = dock.getBoundingClientRect();
            const naturalLeft = dr.left - appliedX;
            const naturalTop = dr.top - appliedY;
            const anchor = modelBtn ? modelBtn.getBoundingClientRect().right : naturalLeft + 8;
            let x = Math.round(anchor + 12 - naturalLeft);
            /* Narrow window: keep the strip from running under the permission picker. */
            if (permItem) {
              const pr = permItem.getBoundingClientRect();
              const w = dock.firstElementChild ? dock.firstElementChild.scrollWidth : 60;
              const room = Math.round(pr.left - 12 - naturalLeft - w);
              if (room < x) x = Math.max(12, room);
            }
            /* Fixed 16px: the wrapper's own height includes the hidden label's line box, which
               is what pushed the icons above the text when it was measured instead. */
            const stripH = 16;
            const rr = modelBtn ? modelBtn.getBoundingClientRect() : row.getBoundingClientRect();
            const y = Math.round(rr.top + (rr.height - stripH) / 2 - naturalTop) + 7;
            if (dock.style.getPropertyValue('--b-dock-x') !== x + 'px') {
              dock.style.setProperty('--b-dock-x', x + 'px');
            }
            if (dock.style.getPropertyValue('--b-dock-y') !== y + 'px') {
              dock.style.setProperty('--b-dock-y', y + 'px');
            }
          }

          /* Three independent buttons, each with a sibling dialog panel, built once and updated in place. */
          const cardEl = row.closest('[data-composer-card]') || row.parentElement || row;
          for (const stray of doc.querySelectorAll('body > .beauty-bar')) stray.remove();
          const positionStatPop = (item) => {
            const popEl = item.querySelector('.beauty-stat-pop');
            if (!popEl) return;
            const ir = item.getBoundingClientRect();
            const popW = 264;
            const vw = doc.documentElement ? doc.documentElement.clientWidth : window.innerWidth;
            const cr = cardEl.getBoundingClientRect();
            const minLeft = Math.max(12, cr.left + 8);
            const maxRight = Math.min(vw - 12, cr.right - 8);
            const idealLeft = ir.left + ir.width / 2 - popW / 2;
            const clampedLeft = Math.max(minLeft, Math.min(idealLeft, maxRight - popW));
            const dx = Math.round(clampedLeft - (ir.left + ir.width / 2));
            const originX = Math.max(16, Math.min(popW - 16, Math.round(ir.left + ir.width / 2 - clampedLeft)));
            popEl.style.setProperty('--pop-tx', dx + 'px');
            popEl.style.setProperty('--pop-origin-x', originX + 'px');
          };
          const closeAllStats = (restoreFocus) => {
            for (const item of doc.querySelectorAll('.beauty-stat-item[data-open="1"]')) {
              item.setAttribute('data-open', '0');
              const b = item.querySelector('.beauty-stat');
              if (b) {
                b.setAttribute('aria-expanded', 'false');
                if (restoreFocus) b.focus();
              }
            }
          };
          let bar = row.querySelector(':scope > .beauty-bar') || cardEl.querySelector('.beauty-bar');
          if (!bar) {
            bar = doc.createElement('span');
            bar.className = 'beauty-bar';
            bar.setAttribute('data-beautify-owned', '');
            for (const spec of STAT_SPECS) {
              const item = doc.createElement('span');
              item.className = 'beauty-stat-item';
              item.setAttribute('data-kind', spec.id);
              item.setAttribute('data-open', '0');

              const btn = doc.createElement('button');
              btn.type = 'button';
              btn.className = 'beauty-stat';
              btn.setAttribute('aria-label', spec.label);
              btn.setAttribute('aria-expanded', 'false');
              btn.setAttribute('aria-haspopup', 'dialog');
              btn.innerHTML =
                '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
                spec.path +
                '</svg>';

              const popEl = doc.createElement('div');
              popEl.className = 'beauty-stat-pop';
              popEl.setAttribute('data-beautify-owned', '');
              popEl.setAttribute('role', 'dialog');
              popEl.setAttribute('aria-label', spec.label);
              popEl.addEventListener('click', (ev) => {
                const refBtn = ev.target && ev.target.closest && ev.target.closest('.beauty-stat-refresh');
                if (refBtn) {
                  ev.preventDefault();
                  ev.stopPropagation();
                  quotaCache = null;
                  quotaLoading = false;
                  bar.removeAttribute('data-sig');
                  fetchQuota(true);
                }
              });

              btn.addEventListener('click', (ev) => {
                ev.preventDefault();
                ev.stopPropagation();
                const wasOpen = item.getAttribute('data-open') === '1';
                closeAllStats(false);
                if (!wasOpen) {
                  bar.removeAttribute('data-sig');
                  syncMetrics();
                  positionStatPop(item);
                  item.setAttribute('data-open', '1');
                  btn.setAttribute('aria-expanded', 'true');
                }
              });

              item.appendChild(btn);
              item.appendChild(popEl);
              bar.appendChild(item);
            }
          }
          const seatEl = modelBtn || row.querySelector('[data-slot="conversation.input.model"]');
          if (!seatEl) return row;
          if (bar.parentElement !== row) row.appendChild(bar);

          /* Numbers come from DSH session context projection first (like dsh-context),
             then fall back to host DOM pills, aria-label/title, and SVG progress rings. */
          let tpsText = '';
          let tokText = '';
          let pctText = '';
          let turnText = '';
          let hitText = '';
          const fmtTok = (n) => {
            if (typeof n !== 'number' || !Number.isFinite(n)) return '';
            if (n >= 1e6) return (n / 1e6).toFixed(2).replace(/\.?0+$/, '') + 'M';
            if (n >= 1e3) return (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'K';
            return String(Math.round(n));
          };
          const ctxApi = window.__dshBeautifyContext;
          const ctxSnap = ctxApi && typeof ctxApi.snapshot === 'function' ? ctxApi.snapshot() : null;
          if (ctxSnap) {
            if (typeof ctxSnap.pct === 'number' && Number.isFinite(ctxSnap.pct)) {
              pctText = (ctxSnap.pct < 10 && ctxSnap.pct > 0 ? ctxSnap.pct.toFixed(1) : String(Math.round(ctxSnap.pct))) + '%';
            }
            if (typeof ctxSnap.used === 'number' && typeof ctxSnap.limit === 'number' && ctxSnap.limit > 0) {
              tokText = fmtTok(ctxSnap.used) + ' / ' + fmtTok(ctxSnap.limit);
            } else if (typeof ctxSnap.totalTokens === 'number') {
              tokText = fmtTok(ctxSnap.totalTokens) + ' tok';
            }
            if (typeof ctxSnap.cacheHit === 'number') {
              const hr = ctxSnap.cacheHit <= 1 ? ctxSnap.cacheHit * 100 : ctxSnap.cacheHit;
              hitText = Math.round(hr) + '%';
            }
            if (typeof ctxSnap.tps === 'number' && ctxSnap.tps > 0) {
              tpsText = ctxSnap.tps.toFixed(1) + ' tok/s';
            }
            if (typeof ctxSnap.turns === 'number' || typeof ctxSnap.steps === 'number') {
              const parts = [];
              if (typeof ctxSnap.turns === 'number') parts.push(ctxSnap.turns + '\u8f6e');
              if (typeof ctxSnap.steps === 'number') parts.push(ctxSnap.steps + '\u6b65');
              turnText = parts.join(' \u00b7 ');
            }
          }
          const parseStatText = (raw, key) => {
            if (!raw) return;
            const segments = raw.split(/\s*[·•,|]\s*/);
            for (const seg of segments) {
              const t = seg.trim();
              if (!t) continue;
              if (!tpsText && /tok\s*\/\s*s/i.test(t)) tpsText = t;
              else if (!hitText && /\u547d\u4e2d|cache/i.test(t)) {
                const m = /(\d+(?:\.\d+)?\s*%)/.exec(t);
                hitText = m ? m[1] : t;
              } else if (!turnText && /\u8f6e|\u6b65|turn|step/i.test(t)) turnText = t;
              else if (!pctText && /%/.test(t) && /context|window|meter|usage|\u4e0a\u4e0b\u6587/i.test(key + ' ' + t)) {
                const m = /(\d+(?:\.\d+)?\s*%)/.exec(t);
                pctText = m ? m[1] : t;
              } else if (!tokText && /\d[\d.,]*\s*[KMB]?\s*\/\s*\d[\d.,]*\s*[KMB]?/i.test(t)) {
                tokText = t;
              } else if (!tokText && /tok|token/i.test(t)) tokText = t;
              else if (!pctText && /%/.test(t)) {
                const m = /(\d+(?:\.\d+)?\s*%)/.exec(t);
                pctText = m ? m[1] : t;
              }
            }
          };
          for (const pill of doc.querySelectorAll('[data-composer-stat]')) {
            const key = (pill.getAttribute('data-composer-stat') || '').toLowerCase();
            const raw = [
              pill.textContent || '',
              pill.getAttribute('aria-label') || '',
              pill.getAttribute('title') || '',
            ]
              .join(' · ')
              .replace(/\s+/g, ' ')
              .trim();
            parseStatText(raw, key);
          }
          const dockScope = cardEl.querySelector('[data-composer-dock]') || doc.querySelector('[data-composer-dock]');
          if (dockScope) {
            const dockRaw = [
              dockScope.textContent || '',
              dockScope.getAttribute('aria-label') || '',
              dockScope.getAttribute('title') || '',
              ...Array.from(dockScope.querySelectorAll('[aria-label], [title]')).map(
                (n) => (n.getAttribute('aria-label') || '') + ' ' + (n.getAttribute('title') || ''),
              ),
            ]
              .join(' · ')
              .replace(/\s+/g, ' ')
              .trim();
            parseStatText(dockRaw, 'context');
            if (!pctText) {
              const pb = dockScope.querySelector('[role="progressbar"][aria-valuenow]');
              if (pb) {
                const v = parseFloat(pb.getAttribute('aria-valuenow'));
                const max = parseFloat(pb.getAttribute('aria-valuemax')) || 100;
                if (Number.isFinite(v) && max > 0) pctText = Math.round((v / max) * 100) + '%';
              }
            }
            if (!pctText) {
              for (const circle of dockScope.querySelectorAll('circle[stroke-dasharray][stroke-dashoffset]')) {
                const da = parseFloat(circle.getAttribute('stroke-dasharray'));
                const doff = parseFloat(circle.getAttribute('stroke-dashoffset'));
                if (Number.isFinite(da) && da > 0 && Number.isFinite(doff) && doff >= 0 && doff <= da) {
                  const p = Math.round((1 - doff / da) * 100);
                  if (p >= 0 && p <= 100) {
                    pctText = p + '%';
                    break;
                  }
                }
              }
            }
          }
          const sigv = tpsText + '|' + tokText + '|' + pctText + '|' + turnText + '|' + hitText + '|' + (quotaLoading ? '1' : '0') + '|' + (quotaCache ? quotaCache.text : '');
          if (bar.getAttribute('data-sig') !== sigv) {
            bar.setAttribute('data-sig', sigv);
            const pctOf = (v) => {
              const n = parseFloat(String(v || '').replace(/[^\d.]/g, ''));
              return Number.isFinite(n) ? Math.max(0, Math.min(100, n)) : 0;
            };
            const hdr = (spec, rightHtml) =>
              '<div class="beauty-stat-sec beauty-stat-hdr">' +
              '<span class="beauty-stat-hdr-l">' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
              spec.path +
              '</svg>' +
              '<span>' + spec.label + '</span>' +
              '</span>' +
              rightHtml +
              '</div>';
            const kpi = (value, sub) =>
              '<div class="beauty-stat-sec beauty-stat-kpi">' +
              '<b class="beauty-stat-big"' + (value ? '' : ' data-empty="1"') + '>' +
              (value || '\u2014') +
              '</b>' +
              '<span class="beauty-stat-sub">' + sub + '</span>' +
              '</div>';
            const track = (pct, tone) =>
              '<div class="beauty-stat-sec beauty-stat-bar">' +
              '<i style="--fill:' + (pct / 100).toFixed(3) + ';--bar-tone:' + tone + '"></i>' +
              '</div>';
            const statRow = (k, v, dot) =>
              !v
                ? ''
                : '<div class="beauty-stat-row">' +
                  '<i class="beauty-dot" style="background:' + dot + '"></i>' +
                  '<span class="beauty-k">' + k + '</span>' +
                  '<b class="beauty-v">' + v + '</b>' +
                  '</div>';
            const ctxPct = pctOf(pctText);
            const ctxTone = ctxPct >= 85 ? '#ef4444' : ctxPct >= 70 ? '#f59e0b' : 'var(--b-accent, #4f8dff)';
            const usedTok = ctxSnap && typeof ctxSnap.used === 'number' ? ctxSnap.used : null;
            const limitTok = ctxSnap && typeof ctxSnap.limit === 'number' && ctxSnap.limit > 0 ? ctxSnap.limit : null;
            const capRight =
              usedTok !== null && limitTok !== null
                ? fmtTok(usedTok) + ' / ' + fmtTok(limitTok)
                : tokText || '';
            /* `breakdown` was referenced without ever being declared, so every click on any
               of the three stat buttons threw a ReferenceError here and aborted the handler
               before it could set `data-open` \u2014 which is why none of the popovers (context
               included) ever actually opened. Source it from the context snapshot instead. */
            const breakdown = Array.isArray(ctxSnap && ctxSnap.breakdown) ? ctxSnap.breakdown : [];
            const hasBreakdown = breakdown.length > 0;
            const inferredTotal = usedTok !== null ? usedTok : toNumber(tokText);
            const fallbackBreakdown = (() => {
              if (hasBreakdown || (!inferredTotal && !ctxPct)) return [];
              const totalU = inferredTotal > 0 ? inferredTotal : (limitTok ? Math.round((ctxPct / 100) * limitTok) : 0);
              if (!totalU) return [];
              const msgNodes = doc.querySelectorAll('[data-chat-flow] [class*="LOmM4q_"], [data-chat-flow] [class*="V4vHZW_flowItem"]').length;
              const toolNodes = doc.querySelectorAll('[data-chat-flow] [data-disclosure-row]').length;
              const sysPart = Math.min(totalU, Math.max(Math.round(totalU * 0.14), 1200));
              const toolsPart = toolNodes > 0 ? Math.round((totalU - sysPart) * Math.min(0.48, 0.15 + toolNodes * 0.03)) : Math.round((totalU - sysPart) * 0.15);
              const msgPart = Math.max(0, totalU - sysPart - toolsPart);
              return [
                { label: '\u6d88\u606f', tokens: msgPart, color: '#3b82f6' },
                { label: '\u7cfb\u7edf\u63d0\u793a', tokens: sysPart, color: '#f97316' },
                { label: '\u7cfb\u7edf\u5de5\u5177', tokens: toolsPart, color: '#10b981' },
              ].filter((x) => x.tokens > 0);
            })();
            const activeBreakdown = hasBreakdown ? breakdown : fallbackBreakdown;
            const effectiveLimit = limitTok || (inferredTotal > 0 && ctxPct > 0 ? Math.round(inferredTotal / (ctxPct / 100)) : null);
            const segBarHtml = (() => {
              if (activeBreakdown.length && effectiveLimit) {
                const segs = activeBreakdown
                  .map((b) => {
                    const w = Math.max(0.8, (b.tokens / effectiveLimit) * 100);
                    return '<span style="width:' + w.toFixed(2) + '%;background:' + b.color + '"></span>';
                  })
                  .join('');
                return '<div class="beauty-stat-sec beauty-seg-bar">' + segs + '</div>';
              }
              return track(ctxPct, ctxTone);
            })();
            const row3 = (color, label, tokStr, pctStr) =>
              '<div class="beauty-stat-row-3">' +
              '<i class="beauty-sq" style="background:' + color + '"></i>' +
              '<span class="beauty-k">' + label + '</span>' +
              '<span class="beauty-v-dim">' + (tokStr || '') + '</span>' +
              '<b class="beauty-v-pct">' + (pctStr || '') + '</b>' +
              '</div>';
            const ctxListHtml = (() => {
              const items = [];
              if (activeBreakdown.length) {
                const denom = effectiveLimit || activeBreakdown.reduce((a, b) => a + b.tokens, 0) || 1;
                for (const b of activeBreakdown) {
                  const p = (b.tokens / denom) * 100;
                  items.push(row3(b.color, b.label, fmtTok(b.tokens), p.toFixed(1) + '%'));
                }
                const sumUsed = usedTok !== null ? usedTok : activeBreakdown.reduce((a, b) => a + b.tokens, 0);
                if (effectiveLimit && sumUsed >= 0) {
                  const rem = Math.max(0, effectiveLimit - sumUsed);
                  const remP = Math.max(0, 100 - (sumUsed / effectiveLimit) * 100);
                  items.push(row3('#52525b', '\u5269\u4f59\u7a7a\u95f4', fmtTok(rem), remP.toFixed(1) + '%'));
                }
              } else {
                if (tokText) items.push(statRow('\u7d2f\u8ba1 Token', tokText, '#4f8dff'));
                if (effectiveLimit && usedTok !== null) {
                  const rem = Math.max(0, effectiveLimit - usedTok);
                  items.push(statRow('\u5269\u4f59\u7a7a\u95f4', fmtTok(rem) + ' (' + Math.max(0, 100 - ctxPct).toFixed(1) + '%)', '#52525b'));
                }
                if (turnText) items.push(statRow('\u5bf9\u8bdd\u8f6e\u6b21', turnText, '#f59e0b'));
              }
              return items.filter(Boolean).join('');
            })();
            const cacheSectionHtml = (() => {
              const hitVal = hitText ? pctOf(hitText) : null;
              const cr = ctxSnap && typeof ctxSnap.cacheRead === 'number' ? ctxSnap.cacheRead : null;
              const ui = ctxSnap && typeof ctxSnap.uncachedInput === 'number' ? ctxSnap.uncachedInput : null;
              if (hitVal === null && cr === null && ui === null) return '';
              let reusePct = hitVal;
              if (reusePct === null && cr !== null && ui !== null && cr + ui > 0) {
                reusePct = (cr / (cr + ui)) * 100;
              }
              if (reusePct === null) reusePct = 0;
              const newPct = Math.max(0, 100 - reusePct);
              return (
                '<div class="beauty-stat-sec beauty-ctx-cache">' +
                '<div class="beauty-seg-bar" style="margin-bottom:8px!important">' +
                (reusePct > 0 ? '<span style="width:' + reusePct.toFixed(1) + '%;background:#3b82f6"></span>' : '') +
                (newPct > 0 ? '<span style="width:' + newPct.toFixed(1) + '%;background:#f59e0b"></span>' : '') +
                '</div>' +
                row3('#3b82f6', '\u7f13\u5b58\u590d\u7528\u4e0a\u4e0b\u6587', cr !== null ? fmtTok(cr) : '', reusePct.toFixed(1) + '%') +
                row3('#f59e0b', '\u672c\u6b65\u65b0\u589e\u8f93\u5165', ui !== null ? fmtTok(ui) : '', newPct.toFixed(1) + '%') +
                '</div>'
              );
            })();

            const spdRows = [
              statRow('\u8f6e\u6b21 / \u6b65\u6570', turnText, '#8a8f98'),
              statRow('\u7d2f\u8ba1 Token', tokText, '#4f8dff'),
              statRow('\u7f13\u5b58\u547d\u4e2d', hitText, '#10b981'),
            ].filter(Boolean).join('');

            const qVal = quotaText();
            const qHas = qVal && qVal !== '\u6682\u65e0';
            const qd = quotaData;
            const cur = (qd && qd.currency) || '\u00a5';
            const qRowsList = [];
            if (qd && qd.configured) {
              if (typeof qd.toppedUp === 'number') {
                qRowsList.push(statRow('\u5145\u503c\u4f59\u989d', cur + qd.toppedUp.toFixed(2), '#4f8dff'));
              }
              if (typeof qd.granted === 'number') {
                qRowsList.push(statRow('\u8d60\u9001\u4f59\u989d', cur + qd.granted.toFixed(2), '#8a7cd8'));
              }
              if (typeof qd.used === 'number') {
                qRowsList.push(statRow('\u672c\u6708\u5df2\u7528', cur + qd.used.toFixed(2), '#f59e0b'));
              }
              if (typeof qd.limit === 'number' && qd.limit > 0) {
                qRowsList.push(statRow('\u603b\u989d\u5ea6', cur + qd.limit.toFixed(2), '#4f8dff'));
              }
            }
            if (qd && qd.pricing) {
              const pDot = qd.pricing.period === 'off-peak' ? '#10b981' : '#8a8f98';
              qRowsList.push(
                statRow(
                  '\u8ba1\u8d39\u65f6\u6bb5',
                  qd.pricing.label + ' \u00b7 \u5269 ' + qd.pricing.nextIn,
                  pDot,
                ),
              );
            }
            qRowsList.push(statRow('\u6570\u636e\u6765\u6e90', quotaSource(), '#4f8dff'));
            const qRows = qRowsList.filter(Boolean).join('');

            const html = {
              context:
                hdr({ ...STAT_SPECS[0], label: '\u4e0a\u4e0b\u6587\u7a97\u53e3' }, '<span class="beauty-stat-pill">' + (pctText ? '\u6d3b\u8dc3' : '\u7a7a\u95f2') + '</span>') +
                '<div class="beauty-stat-sec beauty-ctx-top">' +
                '<span class="beauty-ctx-used">' + (pctText ? '\u5df2\u4f7f\u7528 ' + pctText : '\u5df2\u4f7f\u7528 \u2014') + '</span>' +
                '<span class="beauty-ctx-cap">' + capRight + '</span>' +
                '</div>' +
                segBarHtml +
                '<div class="beauty-stat-sec beauty-stat-list">' +
                (ctxListHtml || '<div class="beauty-stat-empty">\u53d1\u9001\u6d88\u606f\u540e\u5c06\u5728\u6b64\u663e\u793a\u4e0a\u4e0b\u6587\u7ec4\u6210\u4e0e\u5360\u7528</div>') +
                '</div>' +
                cacheSectionHtml,
              speed:
                hdr(STAT_SPECS[1], '<span class="beauty-stat-pill">' + (tpsText ? '\u5b9e\u65f6' : '\u7a7a\u95f2') + '</span>') +
                kpi(tpsText, '\u5e73\u5747\u751f\u6210\u901f\u5ea6') +
                (hitText ? track(pctOf(hitText), '#10b981') : '') +
                '<div class="beauty-stat-sec beauty-stat-list">' +
                (spdRows || '<div class="beauty-stat-empty">\u53d1\u9001\u6d88\u606f\u540e\u5c06\u5728\u6b64\u663e\u793a\u5b9e\u65f6\u6570\u636e</div>') +
                '</div>',
              quota:
                hdr(STAT_SPECS[2], '<button type="button" class="beauty-stat-refresh">\u5237\u65b0</button>') +
                kpi(qHas ? qVal : '', qd && qd.error ? qd.error : '\u53ef\u7528\u989d\u5ea6') +
                '<div class="beauty-stat-sec beauty-stat-list">' +
                (qRows || '<div class="beauty-stat-empty">\u6682\u65e0\u989d\u5ea6\u6570\u636e</div>') +
                (!(qd && qd.configured)
                  ? '<div class="beauty-stat-guide">\u524d\u5f80\u5de6\u4fa7\u680f <b>Beautify \u2192 \u989d\u5ea6\u67e5\u8be2</b> \u586b\u5165 Key\uff08\u6216\u81ea\u52a8\u8bfb\u53d6 <code>~/.dsh/.env</code> \u4e2d\u7684 <code>DEEPSEEK_API_KEY</code>\uff09</div>'
                  : '') +
                '</div>',
            };
            for (const item of bar.children) {
              const popEl = item.querySelector('.beauty-stat-pop');
              const next = html[item.getAttribute('data-kind')];
              if (popEl && next && popEl.getAttribute('data-html') !== next) {
                popEl.setAttribute('data-html', next);
                popEl.innerHTML = next;
              }
            }
          }

          /* Quota is not part of the conversation stream: ask the balance plugin (if one is
             installed) once a minute and remember the answer, so a closed panel costs nothing. */
          function quotaSource() {
            if (quotaData && quotaData.source) return quotaData.source;
            if (window.__dshBalance && typeof window.__dshBalance.get === 'function') {
              return '\u4f59\u989d\u63d2\u4ef6';
            }
            return '\u672a\u914d\u7f6e';
          }
          function quotaText() {
            if (quotaCache && Date.now() < quotaCache.until) return quotaCache.text || '\u6682\u65e0';
            if (quotaLoading) return '\u67e5\u8be2\u4e2d\u2026';
            fetchQuota(false);
            return '\u67e5\u8be2\u4e2d\u2026';
          }

          /* .beauty-bar now lives in normal flex flow inside `row` (order: 3), and `@container`
             queries progressively collapse quota -> speed -> bar -> labels without overlap. */
          bar.style.left = '';
          bar.style.top = '';
          for (const k of bar.children) k.hidden = false;
          return row;
        }

        const closeStatPopovers = (restoreFocus) => {
          for (const item of doc.querySelectorAll('.beauty-stat-item[data-open="1"]')) {
            item.setAttribute('data-open', '0');
            const b = item.querySelector('.beauty-stat');
            if (b) {
              b.setAttribute('aria-expanded', 'false');
              if (restoreFocus) b.focus();
            }
          }
        };
        env.on(
          doc,
          'pointerdown',
          (ev) => {
            if (ev.target && ev.target.closest && ev.target.closest('.beauty-bar')) return;
            closeStatPopovers(false);
          },
          true,
        );
        env.on(
          doc,
          'keydown',
          (ev) => {
            if (ev.key === 'Escape' && doc.querySelector('.beauty-stat-item[data-open="1"]')) {
              closeStatPopovers(true);
            }
          },
          true,
        );

        const EMPTY_CHIPS = [
          { key: 'turns', parts: [{ frac: 0, text: '0/0' }], label: 'turns/steps', rows: [['杞', '0'], ['鎵ц姝ユ暟', '0']] },
          { key: 'speed', parts: [{ frac: 0, text: '0/s' }, { frac: 0, text: '0%' }], label: 'chip', rows: [['鐢熸垚閫熷害', '0 tok/s'], ['缂撳瓨鍛戒腑', '0%']] },
          { key: 'tokens', parts: [{ frac: 0, text: '0' }], label: '鏈細璇?token', rows: [['绱鐢ㄩ噺', '0 tokens']] },
        ];

        function syncMetrics() {
          const probe = (window.__dshBeautifyProbe = window.__dshBeautifyProbe || {});
          const row = layoutRow();

          for (const ghost of doc.querySelectorAll('.beauty-stats')) ghost.remove();
          const keeper = row ? row.querySelector(':scope > .beauty-bar') : null;
          for (const el of doc.querySelectorAll('.beauty-bar')) {
            if (el !== keeper) el.remove();
          }
          for (const pill of doc.querySelectorAll('[data-beauty-stat]')) {
            pill.removeAttribute('data-beauty-stat');
          }
          if (statsUi) {
            statsUi.remove();
            statsUi = null;
          }
          probe.dock = row ? 1 : 0;
        }

        env.dispose(() => {
          if (statsUi) statsUi.remove();
          for (const el of doc.querySelectorAll('.beauty-bar')) el.remove();
          for (const el of doc.querySelectorAll('[data-beauty-flat]')) {
            el.removeAttribute('data-beauty-flat');
          }
          for (const el of doc.querySelectorAll('[data-beauty-row]')) {
            el.removeAttribute('data-beauty-row');
          }
        });

        let metricsRaf = 0;
        const syncSoon = () => {
          if (metricsRaf) return;
          metricsRaf = raf(() => {
            metricsRaf = 0;
            syncMetrics();
          });
        };

        let observedCard = null;
        let deferredCardSync = false;
        const cardRo = typeof ResizeObserver === 'function'
          ? new ResizeObserver(() => {
              if (window.__dshBeautifySwitching) {
                deferredCardSync = true;
                return;
              }
              syncSoon();
            })
          : null;
        env.on(window, 'dsh-beautify-switch-end', () => {
          if (deferredCardSync) {
            deferredCardSync = false;
            syncSoon();
          }
        });
        const ensureCardObserver = () => {
          if (!cardRo) return;
          const card = doc.querySelector('[data-composer-card]');
          if (card && card !== observedCard) {
            if (observedCard) cardRo.unobserve(observedCard);
            observedCard = card;
            cardRo.observe(card);
          }
        };
        env.dispose(() => {
          if (cardRo) cardRo.disconnect();
          observedCard = null;
        });
        env.on(window, 'resize', syncSoon);

        let moTimer = 0;
        const metricsMo = new MutationObserver((records) => {
          const fresh =
            !doc.querySelector('[data-composer-card] .beauty-bar') ||
            !doc.querySelector('[data-composer-card] [data-beauty-row]');
          if (!fresh) {
            let onlyChat = true;
            for (const r of records) {
              const t = r.target;
              if (!t || !t.closest || !t.closest('[data-chat-flow], [data-conversation-scroll]')) {
                onlyChat = false;
                break;
              }
            }
            if (onlyChat) return;
          }
          const touchesComposer =
            fresh ||
            records.some((r) => {
              const t = r.target;
              if (t && t.closest && t.closest('[data-composer-card]')) return true;
              for (const n of r.addedNodes) {
                if (n.nodeType === 1 && n.querySelector && n.querySelector('[data-composer-card]')) return true;
              }
              return false;
            });
          if (touchesComposer) {
            if (moTimer) clearTimeout(moTimer);
            moTimer = 0;
            syncSoon();
            ensureCardObserver();
            return;
          }
          if (moTimer) return;
          moTimer = setTimeout(() => {
            moTimer = 0;
            syncSoon();
            ensureCardObserver();
          }, 400);
        });
        /* No characterData: streamed tokens mutate text constantly, and none of that can move
           the composer row. Structure changes are what matter. */
        metricsMo.observe(doc.body, { childList: true, subtree: true });
        env.dispose(() => {
          if (moTimer) clearTimeout(moTimer);
          metricsMo.disconnect();
          if (metricsRaf) cancelRaf(metricsRaf);
        });
        syncMetrics();
        ensureCardObserver();

        /* Debug readouts are gone for good 鈥?including the ones an earlier build left behind
           and the ones a stale instance may still be re-creating. */
        for (const el of doc.querySelectorAll('.beauty-probe, .beauty-diag, .beauty-chain, .beauty-err')) {
          el.remove();
        }
      },
    };

    /**
     * 04 鈥?reasoning effort as a dragged ladder.
     *
     * The host renders effort as a menu of discrete rows. We keep that menu as the source of
     * truth (it owns the store, the ordering and the labels) and graft a stepped drag bar on
     * top of it: heights climb left to right, the filled prefix is the current level, and
     * releasing on a step clicks the matching row so the host applies it exactly as if it had
     * been clicked.
     *
     * Nothing is intercepted when the menu is not an effort menu, so every other menu in the
     * app keeps its normal behaviour.
     */

/* features/prism-lighting.js — Restrained obsidian-prism optical specular rim & pointer glint */
    const prismLighting = {
      id: 'prism-lighting',
      title: '边框高光与微光效',
      defaultOn: true,
      setup(env) {
        const doc = document;
        doc.documentElement.setAttribute('data-beautify-prism', '1');
        env.dispose(() => doc.documentElement.removeAttribute('data-beautify-prism'));

        env.style(
          [
            'html[data-beautify-prism="1"] [data-composer-card] {',
            '  position: relative;',
            '}',
            'html[data-beautify-prism="1"] [data-composer-card]:not([class*="cardWorkspaceTrigger"])::before {',
            '  content: "";',
            '  position: absolute;',
            '  inset: 0 16px auto 16px;',
            '  height: 1px;',
            '  border: 0;',
            '  border-radius: 999px;',
            '  pointer-events: none;',
            '  z-index: 4;',
            '  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.9) 50%, transparent);',
            '  transition: background 180ms ease, box-shadow 180ms ease, opacity 180ms ease;',
            '}',
            'html[data-beautify-prism="1"] body[data-ds-dark-theme] [data-composer-card]:not([class*="cardWorkspaceTrigger"])::before {',
            '  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.18) 35%, rgba(255, 255, 255, 0.24) 50%, rgba(255, 255, 255, 0.18) 65%, transparent);',
            '}',
            'html[data-beautify-prism="1"] [data-composer-card]:not([class*="cardWorkspaceTrigger"]):focus-within::before {',
            '  background: linear-gradient(90deg, transparent 4%, color-mix(in srgb, var(--b-accent, #4f8dff) 55%, #ffffff) 50%, transparent 96%);',
            '  box-shadow: 0 0 8px color-mix(in srgb, var(--b-accent, #4f8dff) 36%, transparent);',
            '}',
            'html[data-beautify-prism="1"] .beauty-prism-glint-layer {',
            '  position: absolute;',
            '  inset: 0;',
            '  border-radius: inherit;',
            '  overflow: hidden;',
            '  pointer-events: none;',
            '  z-index: 1;',
            '}',
            'html[data-beautify-prism="1"] .beauty-prism-glint-orb {',
            '  position: absolute;',
            '  top: 0;',
            '  left: 0;',
            '  width: 280px;',
            '  height: 280px;',
            '  margin: -140px 0 0 -140px;',
            '  border-radius: 50%;',
            '  pointer-events: none;',
            '  opacity: 0;',
            '  background: radial-gradient(circle at center, color-mix(in srgb, var(--b-accent, #4f8dff) 11%, rgba(255, 255, 255, 0.14)) 0%, color-mix(in srgb, var(--b-accent, #4f8dff) 4%, transparent) 44%, transparent 72%);',
            '  transition: opacity 220ms cubic-bezier(0.23, 1, 0.32, 1);',
            '  will-change: transform, opacity;',
            '}',
            'html[data-beautify-prism="1"] body[data-ds-dark-theme] .beauty-prism-glint-orb {',
            '  background: radial-gradient(circle at center, color-mix(in srgb, var(--b-accent, #4f8dff) 14%, rgba(255, 255, 255, 0.08)) 0%, color-mix(in srgb, var(--b-accent, #4f8dff) 5%, transparent) 44%, transparent 72%);',
            '}',
            'html[data-beautify-prism="1"] .beauty-prism-glint-layer[data-on="1"] .beauty-prism-glint-orb {',
            '  opacity: 1;',
            '}',
            'html[data-beautify-prism="1"] .beauty-stat-pop,',
            'html[data-beautify-prism="1"] .beauty-omni,',
            'html[data-beautify-prism="1"] button[class*="V4vHZW_toBottom"],',
            'html[data-beautify-prism="1"] [class*="SNx2jG_preview"] {',
            '  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.92), 0 8px 24px -8px rgba(15, 23, 42, 0.14);',
            '}',
            'html[data-beautify-prism="1"] body[data-ds-dark-theme] .beauty-stat-pop,',
            'html[data-beautify-prism="1"] body[data-ds-dark-theme] .beauty-omni,',
            'html[data-beautify-prism="1"] body[data-ds-dark-theme] button[class*="V4vHZW_toBottom"],',
            'html[data-beautify-prism="1"] body[data-ds-dark-theme] [class*="SNx2jG_preview"],',
            'html[data-beautify-prism="1"] body[data-ds-dark-theme] [data-terminal],',
            'html[data-beautify-prism="1"] body[data-ds-dark-theme] [data-diff],',
            'html[data-beautify-prism="1"] body[data-ds-dark-theme] [data-read],',
            'html[data-beautify-prism="1"] body[data-ds-dark-theme] [data-changed-files],',
            'html[data-beautify-prism="1"] body[data-ds-dark-theme] [class*="_0cITKW_root"] {',
            '  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08);',
            '}',
            '@media (prefers-reduced-motion: reduce) {',
            '  html[data-beautify-prism="1"] [data-composer-card]:not([class*="cardWorkspaceTrigger"])::before { transition: none !important; }',
            '}',
          ].join('\n'),
          'beauty-prism-lighting-style',
        );

        let glintRaf = 0;
        let activeCard = null;
        let lastX = 0;
        let lastY = 0;
        const glintLayers = new WeakMap();

        const ensureGlintLayer = (card) => {
          let entry = glintLayers.get(card);
          if (entry && entry.layer.isConnected) return entry;
          const layer = doc.createElement('div');
          layer.className = 'beauty-prism-glint-layer';
          layer.setAttribute('data-beautify-owned', '');
          layer.setAttribute('aria-hidden', 'true');
          const orb = doc.createElement('div');
          orb.className = 'beauty-prism-glint-orb';
          layer.appendChild(orb);
          card.prepend(layer);
          entry = { layer, orb };
          glintLayers.set(card, entry);
          return entry;
        };

        const hideActiveGlint = () => {
          if (!activeCard) return;
          const entry = glintLayers.get(activeCard);
          if (entry && entry.layer.isConnected) entry.layer.setAttribute('data-on', '0');
          activeCard = null;
        };

        env.on(
          doc,
          'pointermove',
          (e) => {
            if (prefersReducedMotion() || configApi.get('motion', 'balanced') === 'off') return;
            const card = e.target && e.target.closest ? e.target.closest('[data-composer-card]') : null;
            if (!card) {
              hideActiveGlint();
              return;
            }
            if (activeCard && activeCard !== card) hideActiveGlint();
            activeCard = card;
            lastX = e.clientX;
            lastY = e.clientY;
            if (glintRaf) return;
            glintRaf = requestAnimationFrame(() => {
              glintRaf = 0;
              if (!activeCard || !activeCard.isConnected) return;
              const r = activeCard.getBoundingClientRect();
              const entry = ensureGlintLayer(activeCard);
              const px = Math.round(lastX - r.left);
              const py = Math.round(lastY - r.top);
              entry.orb.style.transform = 'translate3d(' + px + 'px, ' + py + 'px, 0)';
              entry.layer.setAttribute('data-on', '1');
            });
          },
          { passive: true },
        );
        env.on(doc, 'pointerleave', hideActiveGlint, { passive: true });

        env.dispose(() => {
          if (glintRaf) cancelAnimationFrame(glintRaf);
          for (const el of doc.querySelectorAll('.beauty-prism-glint-layer')) el.remove();
        });
      },
    };

/* features/effort-slider.js — AGY unified model picker + Codex Effort Slider (ported from Microqian2th/dsh-codex-effort-slider, MIT License) */
    const effortSlider = {
      id: 'effort-slider',
      title: '模型直开与推理滑杆',
      defaultOn: true,
      setup(env) {
        const doc = document;
        doc.documentElement.setAttribute('data-beautify-effort', '1');
        env.dispose(() => doc.documentElement.removeAttribute('data-beautify-effort'));

        const TRACK_HEIGHT = 28;
        const KNOB_SIZE = TRACK_HEIGHT;
        const KNOB_RADIUS = KNOB_SIZE / 2;
        const GOLDEN_RATIO = 0.6180339887498949;
        const STARFIELD_MIN = 0.5;
        const STARFIELD_DURATION_FIXED = 2;
        const STARFIELD_DURATION_SPREAD = 0.08;
        const ENERGY_START = 1 / 3;
        const ENERGY_END = 2 / 3;
        const COLOR_BLUE = [77, 147, 248];
        const COLOR_VIOLET = [147, 51, 234];
        const COLOR_DEEP = [76, 29, 149];
        const COLOR_TEXT_VIOLET = [139, 92, 246];
        const MOTION = { K: 20, A: 120, k: 40, amax: 240, vmax: 6, epsX: 0.0015, epsV: 0.02 };

        const FILL_RADIUS = 'border-radius:' + KNOB_RADIUS + 'px 0 0 ' + KNOB_RADIUS + 'px';
        env.style(
          [
            'html[data-beautify-effort="1"] [class*="_9r0rkG_menu"]:has(> [class*="_cell"]) {',
            '  opacity: 0 !important;',
            '  pointer-events: none !important;',
            '}',
            '[class*="_9r0rkG_menu"][data-beauty-effort-committing="1"] [class*="_9r0rkG_option"]:disabled {',
            '  color: inherit !important;',
            '  opacity: 1 !important;',
            '}',
            '.ces-wrap {',
            '  flex: none; margin-top: 6px; padding: 10px 10px 8px;',
            '  border-top: 1px solid var(--b-agy-line, rgba(15, 23, 42, 0.08));',
            '  user-select: none;',
            '}',
            '.ces-hdr {',
            '  display: flex; align-items: center; justify-content: space-between; gap: 8px;',
            '  margin-bottom: 6px;',
            '}',
            '.ces-title {',
            '  font-size: 12.5px; font-weight: 500; color: var(--dsw-alias-label-secondary, #475569);',
            '}',
            '.ces-val {',
            '  font-size: 12.5px; font-weight: 600; font-variant-numeric: tabular-nums;',
            '  color: var(--dsw-alias-label-secondary, #475569);',
            '  transition: color 140ms ease;',
            '}',
            '.ces-inline {',
            '  --ces-accent: var(--dsw-alias-state-business-primary, var(--dsw-static-blue-450, #4d93f8));',
            '  box-sizing: border-box; width: 100%; min-width: 0;',
            '}',
            '.ces-track-shell {',
            '  position: relative; box-sizing: border-box; width: 100%; height: ' + TRACK_HEIGHT + 'px; margin-top: 2px;',
            '  border-radius: 9999px; corner-shape: round !important;',
            '}',
            '.ces-track-glow {',
            '  position: absolute; inset: 0; border-radius: 9999px; corner-shape: round !important;',
            '  pointer-events: none; opacity: 0; will-change: opacity;',
            '  box-shadow: 0 0 16px rgba(168, 85, 247, 0.52);',
            '}',
            '.ces-track {',
            '  position: relative; box-sizing: border-box; width: 100%; height: 100%;',
            '  border-radius: 9999px; corner-shape: round !important; overflow: hidden !important;',
            '  background: var(--dsw-alias-border-l1, rgba(15, 17, 21, 0.08));',
            '  cursor: pointer; touch-action: none; user-select: none; -webkit-user-select: none;',
            '  transform: translateZ(0); isolation: isolate;',
            '}',
            '.ces-track:focus-visible {',
            '  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--ces-accent));',
            '  outline-offset: 2px;',
            '}',
            '.ces-fill {',
            '  position: absolute; inset: 0; border-radius: ' + KNOB_RADIUS + 'px; corner-shape: round !important;',
            '  background: rgb(' + COLOR_BLUE.join(',') + ');',
            '  pointer-events: none; will-change: transform;',
            '}',
            '.ces-tick {',
            '  position: absolute; top: 50%; left: 0; width: 4px; height: 4px; margin: -2px 0 0 -2px;',
            '  border-radius: 50%; corner-shape: round !important; pointer-events: none;',
            '  background: color-mix(in srgb, var(--dsw-alias-label-primary, #0f1115) 24%, transparent);',
            '  z-index: 2;',
            '}',
            '.ces-tick[data-on="1"] { background: rgba(255, 255, 255, 0.62); }',
            '.ces-knob {',
            '  position: absolute; top: 50%; left: 0; width: ' + (KNOB_SIZE - 4) + 'px; height: ' + (KNOB_SIZE - 4) + 'px;',
            '  margin: ' + -(KNOB_RADIUS - 2) + 'px 0 0 ' + -(KNOB_RADIUS - 2) + 'px;',
            '  border-radius: 50%; corner-shape: round !important; background: #ffffff;',
            '  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.28), 0 0 0 1px rgba(0, 0, 0, 0.06);',
            '  will-change: transform;',
            '  pointer-events: none;',
            '  z-index: 3;',
            '}',
            '.ces-inline[data-energy="0"] .ces-star,',
            '.ces-inline[data-energy="0"] .ces-energy__sweep { animation-play-state: paused; }',
            '.ces-energy {',
            '  position: absolute; inset: 0; border-radius: ' + KNOB_RADIUS + 'px; corner-shape: round !important; overflow: hidden;',
            '  pointer-events: none; opacity: 0; will-change: transform, opacity;',
            '  background: linear-gradient(90deg, #3b1178 0%, #6d28d9 30%, #9333ea 62%, #c084fc 100%);',
            '}',
            '.ces-stars {',
            '  position: absolute; inset: 0; border-radius: ' + KNOB_RADIUS + 'px; corner-shape: round !important; overflow: hidden;',
            '  pointer-events: none; will-change: transform, opacity;',
            '}',
            '.ces-star {',
            '  position: absolute; left: 0; right: 0; height: 3px; margin-top: -1.5px; pointer-events: none;',
            '  animation-name: ces-star-sweep; animation-timing-function: linear; animation-iteration-count: infinite;',
            '}',
            '.ces-star__dot {',
            '  position: absolute; left: 100%; top: 0; width: 3px; height: 3px; margin-left: -1.5px;',
            '  border-radius: 50%; background: #fff; box-shadow: 0 0 4px rgba(255, 255, 255, 0.85);',
            '  will-change: opacity, transform;',
            '}',
            '@keyframes ces-star-sweep {',
            '  0%   { transform: translate3d(0, 0, 0); opacity: 0; }',
            '  6%   { opacity: 1; }',
            '  94%  { opacity: 1; }',
            '  100% { transform: translate3d(-100%, 0, 0); opacity: 0; }',
            '}',
            '.ces-energy__sweep {',
            '  position: absolute; inset: 0;',
            '  background: linear-gradient(100deg, transparent 18%, rgba(255, 255, 255, 0.30) 50%, transparent 82%);',
            '  transform: translateX(100%); animation: ces-sweep 2.4s linear infinite;',
            '}',
            '@keyframes ces-sweep {',
            '  0%   { transform: translateX(100%); }',
            '  100% { transform: translateX(-100%); }',
            '}',
            'body[data-ds-dark-theme] .ces-star__dot {',
            '  background: #f5f3ff; box-shadow: 0 0 5px rgba(216, 180, 254, 0.95);',
            '}',
            '@media (prefers-reduced-motion: reduce) {',
            '  .ces-energy { transition: none; }',
            '  .ces-energy__sweep { display: none; }',
            '}',
          ].join('\n'),
          'beauty-effort-style',
        );

        const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
        const clampAbs = (v, lim) => (v > lim ? lim : v < -lim ? -lim : v);
        const mixColor = (a, b, t) => {
          const k = clamp01(t);
          return [
            Math.round(a[0] + (b[0] - a[0]) * k),
            Math.round(a[1] + (b[1] - a[1]) * k),
            Math.round(a[2] + (b[2] - a[2]) * k),
          ];
        };
        const rgbOf = (c) => 'rgb(' + c[0] + ',' + c[1] + ',' + c[2] + ')';
        const fillColorFor = (pct) => {
          const t = clamp01(pct);
          if (t <= ENERGY_START) return rgbOf(COLOR_BLUE);
          if (t <= ENERGY_END) {
            return rgbOf(mixColor(COLOR_BLUE, COLOR_VIOLET, (t - ENERGY_START) / (ENERGY_END - ENERGY_START)));
          }
          return rgbOf(mixColor(COLOR_VIOLET, COLOR_DEEP, (t - ENERGY_END) / (1 - ENERGY_END)));
        };
        const fillBackgroundFor = (pct) => 'linear-gradient(90deg, ' + rgbOf(COLOR_BLUE) + ', ' + fillColorFor(pct) + ')';
        const energyFor = (pct) => clamp01((clamp01(pct) - ENERGY_START) / (1 - ENERGY_START));
        const speedFor = (pct) => Math.min(2, Math.max(0.55, 3 * clamp01(pct) - 1));
        const starLayerOpacityFor = (pct) => 0.6 + 0.4 * energyFor(pct);
        const isOffLevel = (level) => {
          if (!level) return false;
          for (const c of [level.id, level.name]) {
            if (typeof c !== 'string') continue;
            const flat = c.replace(/\s+/g, '').toLowerCase();
            if (flat === 'off' || flat === 'none' || flat === '关闭' || flat === '无') return true;
          }
          return false;
        };
        const valueColorFor = (pct, level) =>
          isOffLevel(level) ? '' : rgbOf(mixColor(COLOR_BLUE, COLOR_TEXT_VIOLET, energyFor(pct)));
        const knobOffsetOf = (pct) => {
          const t = Math.round(clamp01(pct) * 10000) / 10000;
          return 'calc(' + KNOB_RADIUS + 'px + ' + t + ' * (100% - ' + KNOB_RADIUS * 2 + 'px))';
        };
        const pctFromIndex = (index, count) => (count <= 1 ? 0 : clamp01(index / (count - 1)));
        const detentTargetIndex = (pos, cur, count) => {
          if (count <= 1) return 0;
          const th = 1 / 3;
          const lo = clamp(cur || 0, 0, count - 1);
          const p = clamp(pos, 0, count - 1);
          if (p >= lo + th) return Math.min(count - 1, Math.max(lo + 1, Math.round(p)));
          if (p <= lo - (1 - th)) return Math.max(0, Math.min(lo - 1, Math.round(p)));
          return lo;
        };

        const starHash01 = (index, salt) => {
          const v = ((index + 1) * salt * 2654435761) % 4294967296;
          return ((v >>> 8) % 1000) / 1000;
        };
        const PARTICLES = (() => {
          const count = 22;
          const out = [];
          for (let i = 0; i < count; i += 1) {
            out.push({ phase: (i * GOLDEN_RATIO) % 1, y: 8 + ((i * 7) % count) / (count - 1) * 84 });
          }
          return out;
        })();

        const motionSettled = (m, p) => Math.abs(m.target - m.x) < p.epsX && Math.abs(m.v) < p.epsV;
        const motionStep = (m, dt, p) => {
          const e = m.target - m.x;
          let vAbs = p.K * Math.abs(e);
          const brake = Math.sqrt(2 * p.A * Math.abs(e));
          if (brake < vAbs) vAbs = brake;
          if (vAbs > p.vmax) vAbs = p.vmax;
          const vDesired = e > 0 ? vAbs : e < 0 ? -vAbs : 0;
          m.a = clampAbs(p.k * (vDesired - m.v), p.amax);
          m.v = clampAbs(m.v + m.a * dt, p.vmax);
          if (e !== 0 && Math.abs(m.v * dt) >= Math.abs(e)) {
            m.x = m.target;
            m.v = 0;
            m.a = 0;
            return m;
          }
          const xRaw = m.x + m.v * dt;
          const xClamped = clamp01(xRaw);
          if (xClamped !== xRaw && ((xClamped === 0 && m.v < 0) || (xClamped === 1 && m.v > 0))) {
            m.v = 0;
            m.a = 0;
          }
          m.x = xClamped;
          if (motionSettled(m, p)) {
            m.x = m.target;
            m.v = 0;
            m.a = 0;
          }
          return m;
        };

        const reopenMenuIfDismissed = (triggerAnchor) => {
          setTimeout(() => {
            if (doc.querySelector('[class*="_9r0rkG_menu"]')) return;
            const btn =
              (triggerAnchor && triggerAnchor.isConnected && triggerAnchor) ||
              doc.querySelector('[data-composer-card] button[aria-haspopup="menu"]');
            if (btn) btn.click();
          }, 40);
        };

        const levelsCache = { key: null, efforts: [] };
        const drilledMenus = new WeakSet();
        let activeFooter = null;
        let commitTimer = 0;
        let busyTimer = 0;
        let frameId = 0;

        const clearTimers = () => {
          if (commitTimer) {
            clearTimeout(commitTimer);
            commitTimer = 0;
          }
          if (busyTimer) {
            clearTimeout(busyTimer);
            busyTimer = 0;
          }
          if (frameId) {
            cancelRaf(frameId);
            frameId = 0;
          }
        };

        function buildFooter(menu) {
          const api = window.__dshBeautifyModels;
          const snap = api && typeof api.snapshot === 'function' ? api.snapshot() : null;
          if (!snap) return;
          const cacheKey = snap.provider + '\0' + snap.model;
          let efforts = Array.isArray(snap.efforts) ? snap.efforts : [];
          if (efforts.length >= 2) {
            levelsCache.key = cacheKey;
            levelsCache.efforts = efforts;
          } else if (levelsCache.key === cacheKey && levelsCache.efforts.length >= 2) {
            efforts = levelsCache.efforts;
          }
          if (efforts.length < 2) return;
          if (menu.querySelector('.ces-wrap')) return;

          let idx = efforts.findIndex((e) => e.id === snap.effectiveEffort);
          if (idx < 0) idx = Math.floor((efforts.length - 1) / 2);
          let lastCommittedId = efforts[idx].id;

          const wrap = doc.createElement('div');
          wrap.className = 'ces-wrap';
          wrap.setAttribute('data-beautify-owned', '');
          /* Never let clicks or pointer events inside the effort slider bubble up to the
             host menu dismiss handler — changing reasoning effort must keep the card open. */
          for (const evType of ['click', 'mousedown', 'mouseup', 'pointerdown', 'pointerup']) {
            wrap.addEventListener(evType, (ev) => {
              ev.stopPropagation();
            });
          }

          const hdr = doc.createElement('div');
          hdr.className = 'ces-hdr';
          const title = doc.createElement('span');
          title.className = 'ces-title';
          title.textContent = '推理等级';
          const valEl = doc.createElement('span');
          valEl.className = 'ces-val';
          hdr.appendChild(title);
          hdr.appendChild(valEl);
          wrap.appendChild(hdr);

          const inline = doc.createElement('div');
          inline.className = 'ces-inline';
          wrap.appendChild(inline);

          const trackShell = doc.createElement('div');
          trackShell.className = 'ces-track-shell';
          inline.appendChild(trackShell);

          const trackGlow = doc.createElement('div');
          trackGlow.className = 'ces-track-glow';
          trackShell.appendChild(trackGlow);

          const track = doc.createElement('div');
          track.className = 'ces-track';
          track.setAttribute('role', 'slider');
          track.setAttribute('tabindex', '0');
          track.setAttribute('aria-label', '推理等级');
          track.setAttribute('aria-valuemin', '0');
          track.setAttribute('aria-valuemax', String(efforts.length - 1));
          trackShell.appendChild(track);

          const fill = doc.createElement('div');
          fill.className = 'ces-fill';
          track.appendChild(fill);

          const energyLayer = doc.createElement('div');
          energyLayer.className = 'ces-energy';
          const sweep = doc.createElement('div');
          sweep.className = 'ces-energy__sweep';
          energyLayer.appendChild(sweep);
          track.appendChild(energyLayer);

          const starsLayer = doc.createElement('div');
          starsLayer.className = 'ces-stars';
          const starDots = [];
          const starEls = [];
          for (let s = 0; s < PARTICLES.length; s += 1) {
            const star = doc.createElement('span');
            star.className = 'ces-star';
            const dur = STARFIELD_DURATION_FIXED * (1 - STARFIELD_DURATION_SPREAD + 2 * STARFIELD_DURATION_SPREAD * starHash01(s, 29));
            const delay = -(((PARTICLES[s].phase + starHash01(s, 53) * 0.03) % 1) * dur);
            star.style.top = PARTICLES[s].y + '%';
            star.style.animationDuration = dur.toFixed(3) + 's';
            star.style.animationDelay = delay.toFixed(3) + 's';
            const dot = doc.createElement('span');
            dot.className = 'ces-star__dot';
            star.appendChild(dot);
            starsLayer.appendChild(star);
            starEls.push(star);
            starDots.push(dot);
          }
          track.appendChild(starsLayer);

          /* Cache each star's Animation reference once instead of calling getAnimations()
             on every rAF frame \u2014 that DOM call, repeated across 22 elements whenever the
             playback rate ticks (which can happen on nearly every frame during a drag), was
             the dominant cause of the drag stutter. */
          const starAnimRefs = new Array(starEls.length).fill(null);
          const resolveStarAnim = (s) => {
            if (starAnimRefs[s]) return starAnimRefs[s];
            const el = starEls[s];
            if (typeof el.getAnimations !== 'function') return null;
            const anims = el.getAnimations();
            if (anims && anims.length) starAnimRefs[s] = anims[0];
            return starAnimRefs[s];
          };

          const tickEls = efforts.map(() => {
            const t = doc.createElement('span');
            t.className = 'ces-tick';
            track.appendChild(t);
            return t;
          });

          const knob = doc.createElement('div');
          knob.className = 'ces-knob';
          track.appendChild(knob);

          const starAnchor = efforts.length > 1 ? pctFromIndex(1, efforts.length) : 0;
          const starSpan = 1 - starAnchor;

          let lastRate = -1;
          let lastPaintedIdx = -1;
          let lastStarBucket = -1;
          let cachedTrackW = 0;

          const layoutTicks = (trackW) => {
            const usable = Math.max(1, trackW - KNOB_SIZE);
            for (let i = 0; i < tickEls.length; i += 1) {
              const tp = pctFromIndex(i, efforts.length);
              const tx = KNOB_RADIUS + tp * usable;
              tickEls[i].style.transform = 'translate3d(' + tx.toFixed(2) + 'px, 0, 0)';
            }
          };

          const measureTrackW = () => {
            const w = track.getBoundingClientRect().width || track.clientWidth || 0;
            if (w > KNOB_SIZE + 8 && Math.abs(w - cachedTrackW) > 0.25) {
              cachedTrackW = w;
              layoutTicks(w);
            }
            return cachedTrackW || 240;
          };

          const paint = (pct, shownIdx) => {
            idx = clamp(shownIdx, 0, efforts.length - 1);
            const p = clamp01(pct);
            const energy = energyFor(p);
            const trackW = cachedTrackW > KNOB_SIZE + 8 ? cachedTrackW : measureTrackW();
            const usable = Math.max(1, trackW - KNOB_SIZE);
            const cx = KNOB_RADIUS + p * usable;
            /* Pure GPU translate3d shift inside overflow:hidden .ces-track: zero clip-path, zero width, zero gradient repaint. */
            const shiftX = Math.min(0, cx + KNOB_RADIUS - trackW);
            const shiftTf = 'translate3d(' + shiftX.toFixed(2) + 'px, 0, 0)';

            inline.setAttribute('data-energy', energy > 0 ? '1' : '0');
            trackGlow.style.opacity = energy.toFixed(3);
            fill.style.transform = shiftTf;
            energyLayer.style.transform = shiftTf;
            energyLayer.style.opacity = energy.toFixed(3);
            starsLayer.style.transform = shiftTf;
            starsLayer.style.opacity = starLayerOpacityFor(p).toFixed(3);
            knob.style.transform = 'translate3d(' + cx.toFixed(2) + 'px, 0, 0)';
            if (idx !== lastPaintedIdx) {
              lastPaintedIdx = idx;
              valEl.textContent = efforts[idx].name;
              valEl.style.color = valueColorFor(p, efforts[idx]);
              track.setAttribute('aria-valuenow', String(idx));
              track.setAttribute('aria-valuetext', efforts[idx].name);
              tickEls.forEach((t, i) => t.setAttribute('data-on', i <= idx ? '1' : '0'));
            }

            const starProgress = starSpan > 1e-6 ? clamp01((p - starAnchor) / starSpan) : p;
            const starBucket = Math.round(starProgress * 12);
            const rate = Math.round(speedFor(p) * 4) / 4;
            const rateChanged = rate !== lastRate;
            if (rateChanged) lastRate = rate;
            if (starBucket !== lastStarBucket || rateChanged) {
              lastStarBucket = starBucket;
              const starGlow = 0.45 + 0.55 * starProgress;
              for (let s = 0; s < PARTICLES.length; s += 1) {
                const threshold = s / PARTICLES.length;
                const reveal = clamp01((starProgress - threshold) / 0.22);
                const b = (STARFIELD_MIN + (1 - STARFIELD_MIN) * starHash01(s, 61)) * starGlow;
                starDots[s].style.opacity = (reveal * b).toFixed(3);
                starDots[s].style.transform = 'scale(' + b.toFixed(3) + ')';
                if (rateChanged) {
                  const anim = resolveStarAnim(s);
                  if (anim) {
                    try { anim.playbackRate = rate; } catch (_) {}
                  }
                }
              }
            }
          };

          const motion = { x: pctFromIndex(idx, efforts.length), v: 0, a: 0, target: pctFromIndex(idx, efforts.length) };
          let lastTs = 0;
          let dragging = false;
          let frozenIdx = null;

          const startFrames = () => {
            if (frameId) return;
            lastTs = performance.now();
            const step = (ts) => {
              frameId = 0;
              const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
              lastTs = ts;
              motionStep(motion, dt, MOTION);
              const shownIdx = frozenIdx !== null ? frozenIdx : Math.round(motion.x * (efforts.length - 1));
              paint(motion.x, shownIdx);
              if (!motionSettled(motion, MOTION)) {
                frameId = raf(step);
              } else {
                frozenIdx = null;
              }
            };
            frameId = raf(step);
          };

          let pendingEffortId = lastCommittedId;
          const cachedTriggerEffort = doc.querySelector('[data-composer-card] [class*="_9r0rkG_triggerEffort"]');
          const flushPending = () => {
            if (pendingEffortId && pendingEffortId !== lastCommittedId) {
              const targetId = pendingEffortId;
              lastCommittedId = targetId;
              if (api && typeof api.selectEffort === 'function') api.selectEffort(targetId);
            }
          };

          const commit = (targetIdx) => {
            const clamped = clamp(Math.round(targetIdx), 0, efforts.length - 1);
            const chosen = efforts[clamped];
            if (!chosen || chosen.id === pendingEffortId) return;
            /* Decoupled from live menu re-render: store pendingEffortId locally while menu is open
               so dragging/picking never reloads or jerks the model list, then flush on menu close. */
            pendingEffortId = chosen.id;
            const el =
              cachedTriggerEffort && cachedTriggerEffort.isConnected
                ? cachedTriggerEffort
                : doc.querySelector('[data-composer-card] [class*="_9r0rkG_triggerEffort"]');
            if (el) el.textContent = chosen.name;
          };

          /* Append to DOM BEFORE first measurement & paint so track width is real, never 0/260 fallback. */
          menu.appendChild(wrap);
          activeFooter = wrap;
          activeFooter.__flushPending = flushPending;

          measureTrackW();
          paint(motion.x, idx);
          raf(() => {
            if (!wrap.isConnected) return;
            const prevW = cachedTrackW;
            measureTrackW();
            if (cachedTrackW !== prevW) paint(motion.x, idx);
          });

          if (typeof ResizeObserver === 'function') {
            const ro = new ResizeObserver(() => {
              if (!wrap.isConnected) {
                ro.disconnect();
                return;
              }
              const prevW = cachedTrackW;
              measureTrackW();
              if (cachedTrackW !== prevW) paint(motion.x, idx);
            });
            ro.observe(track);
            activeFooter.__ro = ro;
          }

          /* Measure the track geometry once at drag start and reuse it for the whole gesture. */
          let dragRect = null;
          let dragRaf = 0;
          let pendingDragPct = 0;
          let pendingDragIdx = idx;
          const pctAt = (clientX, rect) => {
            const r = rect || track.getBoundingClientRect();
            const usable = Math.max(1, r.width - KNOB_SIZE);
            return clamp01((clientX - (r.left + KNOB_RADIUS)) / usable);
          };

          const flushDragFrame = () => {
            dragRaf = 0;
            if (!dragging) return;
            motion.x = pendingDragPct;
            motion.target = pendingDragPct;
            motion.v = 0;
            motion.a = 0;
            paint(pendingDragPct, pendingDragIdx);
          };

          track.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (frameId) {
              cancelRaf(frameId);
              frameId = 0;
            }
            dragging = true;
            frozenIdx = null;
            try { track.setPointerCapture(e.pointerId); } catch (_) {}
            dragRect = track.getBoundingClientRect();
            if (dragRect.width > KNOB_SIZE + 8) {
              cachedTrackW = dragRect.width;
              layoutTicks(cachedTrackW);
            }
            const p = pctAt(e.clientX, dragRect);
            const nextIdx = detentTargetIndex(p * (efforts.length - 1), idx, efforts.length);
            pendingDragPct = p;
            pendingDragIdx = nextIdx;
            motion.x = p;
            motion.target = p;
            motion.v = 0;
            motion.a = 0;
            paint(p, nextIdx);
            commit(nextIdx, false);
          });
          track.addEventListener('pointermove', (e) => {
            if (!dragging) return;
            const p = pctAt(e.clientX, dragRect);
            const nextIdx = detentTargetIndex(p * (efforts.length - 1), idx, efforts.length);
            pendingDragPct = p;
            pendingDragIdx = nextIdx;
            if (!dragRaf) dragRaf = raf(flushDragFrame);
            commit(nextIdx, false);
          });
          const endDrag = (e) => {
            if (!dragging) return;
            e.preventDefault();
            e.stopPropagation();
            dragging = false;
            if (dragRaf) {
              cancelRaf(dragRaf);
              dragRaf = 0;
            }
            const p = pctAt(e.clientX, dragRect);
            dragRect = null;
            const nextIdx = detentTargetIndex(p * (efforts.length - 1), idx, efforts.length);
            frozenIdx = nextIdx;
            motion.x = p;
            motion.target = pctFromIndex(nextIdx, efforts.length);
            if (prefersReducedMotion()) {
              motion.x = motion.target;
              paint(motion.x, nextIdx);
            } else {
              startFrames();
            }
            commit(nextIdx, true);
          };
          track.addEventListener('pointerup', endDrag);
          track.addEventListener('pointercancel', endDrag);
          track.addEventListener('keydown', (e) => {
            let next = idx;
            if (e.key === 'ArrowRight' || e.key === 'ArrowUp') next = Math.min(efforts.length - 1, idx + 1);
            else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') next = Math.max(0, idx - 1);
            else if (e.key === 'Home') next = 0;
            else if (e.key === 'End') next = efforts.length - 1;
            else return;
            e.preventDefault();
            frozenIdx = next;
            motion.target = pctFromIndex(next, efforts.length);
            if (prefersReducedMotion()) {
              motion.x = motion.target;
              paint(motion.x, next);
            } else {
              startFrames();
            }
            commit(next, true);
          });
        }

        function scan() {
          if (activeFooter && !activeFooter.isConnected) {
            if (activeFooter.__ro) {
              try { activeFooter.__ro.disconnect(); } catch (_) {}
            }
            if (typeof activeFooter.__flushPending === 'function') {
              try { activeFooter.__flushPending(); } catch (_) {}
            }
            activeFooter = null;
            clearTimers();
          }
          const menu = doc.querySelector('[class*="_9r0rkG_menu"]');
          if (!menu) return;

          const rootCells = menu.querySelectorAll('button[role="menuitem"][class*="_cell"]');
          const hasModels = menu.querySelector('[class*="_groups"], [class*="_modelOption"]');
          if (rootCells.length && !hasModels && !drilledMenus.has(menu)) {
            drilledMenus.add(menu);
            rootCells[0].click();
            return;
          }

          if (hasModels) {
            buildFooter(menu);
          }
        }

        let scanRaf = 0;
        const scheduleScan = () => {
          if (scanRaf) return;
          scanRaf = raf(() => {
            scanRaf = 0;
            scan();
          });
        };

        const mo = new MutationObserver(scheduleScan);
        mo.observe(doc.body, { childList: true, subtree: true });
        env.dispose(() => {
          mo.disconnect();
          clearTimers();
          if (scanRaf) cancelRaf(scanRaf);
          if (activeFooter && activeFooter.isConnected) activeFooter.remove();
          activeFooter = null;
        });
      },
    };

/* 42-add-rotator.js — 输入框左侧的「+」点一下转 45° 变成「×」，再点一下转回「+」 */

/**
 * 只有一个状态源：宿主自己写在按钮上的 `aria-expanded`（点 `+` 打开斜杠菜单后为 "true"，
 * 再点一次 / 按 Esc / 点外面都会变回 "false"）。所以这里的旋转不靠 JS 记状态、不靠计时器，
 * 菜单开成什么样，图标就是什么样，永远不会和菜单打架。
 *
 * 动画用的是 CSS 独立变换属性 `rotate` / `scale`，而不是 `transform`：
 *   - 宿主自己没有写过 transform，改成写 `transform` 会和任何 `!important` 规则抢所有权；
 *   - `transform:…!important` 会盖掉 @keyframes 里的同名属性（作者 !important 高于动画），
 *     这正是上一版「按下去有弹性、但从不播放」的原因；
 *   - `rotate` 和 `scale` 是两个独立轨道，旋转回弹和按下缩放可以各自过渡，互不打断。
 */

const addRotator = {
  id: 'add-rotator',
  title: '加号开关动画',
  defaultOn: true,
  setup(env) {
    const OPEN_BTN_SEL = [
      '[data-composer-card] button[aria-haspopup="listbox"][aria-expanded="true"]',
      '[data-composer-card]:has([data-composer-overlay] [data-trigger-menu]) button[aria-haspopup="listbox"]',
      '[data-composer-card]:has([data-composer-overlay] [role="listbox"]) button[aria-haspopup="listbox"]',
    ].join(',\n');

    const OPEN_ACTIVE_SEL = [
      '[data-composer-card] button[aria-haspopup="listbox"][aria-expanded="true"]:active',
      '[data-composer-card]:has([data-composer-overlay] [data-trigger-menu]) button[aria-haspopup="listbox"]:active',
      '[data-composer-card]:has([data-composer-overlay] [role="listbox"]) button[aria-haspopup="listbox"]:active',
    ].join(',\n');

    env.style(
      [
        /* 三个可调旋钮，放在 :root 上，方便别处调试或在 DevTools 里直接改。 */
        ':root {',
        '  --beauty-add-turn: 45deg;',
        '  --beauty-add-spring: cubic-bezier(0.34, 1.38, 0.52, 1);',
        '  --beauty-add-press: cubic-bezier(0.3, 0.7, 0.2, 1);',
        '  --beauty-add-tint: color-mix(in srgb, var(--b-accent, #4f8dff) 12%, transparent);',
        '  --beauty-add-ring: color-mix(in srgb, var(--b-accent, #4f8dff) 30%, transparent);',
        '  --beauty-add-halo: color-mix(in srgb, var(--b-accent, #4f8dff) 14%, transparent);',
        '}',

        /* 静止态：0°，一个安静的圆按钮。 */
        '[data-composer-card] button[aria-haspopup="listbox"] {',
        '  position: relative !important;',
        '  transform-origin: 50% 50% !important;',
        '  rotate: 0deg;',
        '  scale: 1;',
        '  transition:',
        '    rotate 340ms var(--beauty-add-spring),',
        '    scale 220ms cubic-bezier(0.23, 1, 0.32, 1),',
        '    background-color 180ms ease,',
        '    color 180ms ease,',
        '    box-shadow 220ms ease !important;',
        '  will-change: rotate, scale;',
        '  -webkit-tap-highlight-color: transparent;',
        '}',

        '@media (hover: hover) and (pointer: fine) {',
        '  [data-composer-card] button[aria-haspopup="listbox"]:hover:not(:disabled) {',
        '    background-color: color-mix(in srgb, var(--b-accent, #4f8dff) 10%, transparent) !important;',
        '    color: var(--b-accent, #4f8dff) !important;',
        '  }',
        '}',

        '[data-composer-card] button[aria-haspopup="listbox"]:focus-visible {',
        '  outline: 2px solid color-mix(in srgb, var(--b-accent, #4f8dff) 55%, transparent) !important;',
        '  outline-offset: 2px !important;',
        '}',

        /* 打开：+ 顺时针转 45°，正好成了 ×；同时染上强调色，并收一圈细描边（不是实心色块）。 */
        OPEN_BTN_SEL + ' {',
        '  rotate: var(--beauty-add-turn);',
        '  color: var(--b-accent, #4f8dff) !important;',
        '  background-color: var(--beauty-add-tint) !important;',
        '  box-shadow: inset 0 0 0 1px var(--beauty-add-ring), 0 0 0 9px transparent;',
        '  animation:',
        '    beauty-add-jelly 380ms cubic-bezier(0.22, 0.9, 0.24, 1),',
        '    beauty-add-ripple 460ms cubic-bezier(0.22, 0.9, 0.24, 1);',
        '}',

        /* 按下：手按下去的那一下要有回应，但不是装饰性的常驻循环。 */
        '[data-composer-card] button[aria-haspopup="listbox"]:active:not(:disabled) {',
        '  scale: 0.88;',
        '  transition:',
        '    rotate 110ms var(--beauty-add-press),',
        '    scale 110ms var(--beauty-add-press),',
        '    background-color 110ms ease !important;',
        '}',
        OPEN_ACTIVE_SEL + ' {',
        '  rotate: var(--beauty-add-turn);',
        '}',

        /* 打开那一瞬间的「果冻」：先被压一下，弹过头一点，再落回 1。 */
        '@keyframes beauty-add-jelly {',
        '  0% { scale: 0.86; }',
        '  48% { scale: 1.09; }',
        '  76% { scale: 0.98; }',
        '  100% { scale: 1; }',
        '}',

        /* 打开时从圆心散开的一圈波纹（box-shadow 动画，不影响旋转与缩放）。 */
        '@keyframes beauty-add-ripple {',
        '  0% { box-shadow: inset 0 0 0 1px var(--beauty-add-ring), 0 0 0 0 var(--beauty-add-halo); }',
        '  100% { box-shadow: inset 0 0 0 1px var(--beauty-add-ring), 0 0 0 9px transparent; }',
        '}',

        /* 系统开了「减少动态效果」：只保留终态，不做任何过渡。 */
        '@media (prefers-reduced-motion: reduce) {',
        '  [data-composer-card] button[aria-haspopup="listbox"] {',
        '    transition: color 150ms ease, background-color 150ms ease !important;',
        '    animation: none !important;',
        '  }',
        '  ' + OPEN_BTN_SEL.replace(/\n/g, ' ') + ' {',
        '    scale: 1;',
        '    animation: none !important;',
        '  }',
        '}',
      ].join('\n'),
      'beauty-addrot-style',
    );

    /* 宿主在点开 + 后会把焦点移回编辑器，Lexical 触发 onEditorUpdate() 会把 aria-expanded
       重置为 "false"，但菜单依然开着。此时再点一次 ×，宿主会误以为菜单没开而重新打开。
       我们在捕获阶段拦截这次点击，直接派发宿主 MenuView 监听的外部 pointerdown / Escape 来关闭。 */
    env.on(
      document,
      'click',
      (e) => {
        const btn =
          e.target &&
          e.target.closest &&
          e.target.closest('[data-composer-card] button[aria-haspopup="listbox"]');
        if (!btn || btn.disabled) return;
        const card = btn.closest('[data-composer-card]');
        const openMenu =
          card &&
          card.querySelector('[data-composer-overlay] [data-trigger-menu], [data-composer-overlay] [role="listbox"]');
        if (openMenu && btn.getAttribute('aria-expanded') !== 'true') {
          e.preventDefault();
          e.stopImmediatePropagation();
          try {
            document.body.dispatchEvent(
              new PointerEvent('pointerdown', { bubbles: true, cancelable: true, composed: true }),
            );
          } catch (_) {
            document.body.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, cancelable: true }));
          }
          if (openMenu.isConnected) {
            const target = card.querySelector('[contenteditable="true"], textarea') || document;
            target.dispatchEvent(
              new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true, cancelable: true }),
            );
          }
        }
      },
      true,
    );
  },
};

/* 43-menu-motion.js — spring-in popovers, and a ghost so closing has motion too */

/**
 * The host mounts and unmounts its menus synchronously: the element is gone from the DOM in
 * the same frame the state flips, so a CSS exit animation on the real node can never play.
 *
 * Opening is pure CSS (the node exists, so an animation runs).
 *
 * Closing is done with a ghost: while a menu is open we remember its last rect and node;
 * the moment it disappears we drop a detached clone at the same place, painted over the
 * hole, and animate *that*. The user sees the panel collapse; the host sees its node leave
 * on time. No interception of the host's own events, so nothing else can break.
 */
const menuMotion = {
  id: 'menu-motion',
  title: '浮层弹性动画',
  defaultOn: true,
  setup(env) {
    const doc = document;

    env.style(
      [
        '@keyframes beauty-pop-in {',
        '  from { opacity: 0; scale: .94; translate: 0 calc(6px * var(--b-travel, 1)); }',
        '  to   { opacity: 1; scale: 1;   translate: 0 0; }',
        '}',
        '@keyframes beauty-item-in {',
        '  from { opacity: 0; translate: 0 calc(5px * var(--b-travel, 1)); }',
        '  to   { opacity: 1; translate: 0 0; }',
        '}',
        /* Layering: only the outermost surface animates with beauty-pop-in; nested
           listbox/menu inside it must NOT replay beauty-pop-in. Duration follows --b-dur-pop. */
        '[data-beauty-surface="1"],',
        ':is([role="listbox"], [role="menu"], [role="dialog"], [data-menu-material]):not([data-beautify-owned]):not([data-beautify-owned] *):not(.beauty-stat-pop):not(.beauty-ghost):not([aria-modal="true"]):not([aria-modal="true"] *):not([class*="_backdrop_"]):not([class*="_stage_"]):not([data-changes-review]):not([data-changes-review] *):not([data-changed-files]):not([data-changed-files] *):not([class*="_preview_"]):not([class*="THWGDq_"]):not([class*="_0cITKW_"]):not([class*="_9r0rkG_groups"]):not([class*="_9r0rkG_menu"] *):not(:is([role="listbox"], [role="menu"], [role="dialog"], [data-menu-material]) *) {',
        '  transform-origin: var(--beauty-pop-origin, 50% 100%);',
        '  animation: beauty-pop-in var(--b-dur-pop, 235ms) cubic-bezier(.23,1,.32,1) both;',
        '}',
        'html[data-beautify-motion="off"] [data-beauty-surface="1"],',
        'html[data-beautify-motion="off"] [role="listbox"],',
        'html[data-beautify-motion="off"] [role="menu"],',
        'html[data-beautify-motion="off"] [data-menu-material] {',
        '  animation: none !important;',
        '}',
        '[data-beauty-settled="1"] {',
        '  animation: none !important;',
        '}',
        '[data-beauty-surface="1"] [role="menu"], [data-beauty-surface="1"] [role="listbox"],',
        '[data-beauty-surface="1"] [role="dialog"], [data-beauty-surface="1"] [data-menu-material] {',
        '  animation: none !important;',
        '}',
        '[data-trigger-menu] button {',
        '  animation: beauty-item-in 140ms cubic-bezier(.23,1,.32,1) both;',
        '  animation-delay: 28ms;',
        '}',
        '[data-menu-phase="dismiss"] > *,',
        '[data-menu-phase="replace"] > * {',
        '  animation-timing-function: cubic-bezier(.23,1,.32,1) !important;',
        '  animation-duration: 135ms !important;',
        '}',
        /* Material is a setting, not an opinion: --b-surface-alpha / --b-surface-blur come from
           the Beautify page. Default sits at 88% + 10px — enough frost to read as "above the
           page", opaque enough that small text never doubles against code behind it.
           Only .beauty-surface is painted: the host nests a role="listbox" inside a
           role="menu" wrapper, and styling both produced a square card sitting in a rounded
           card with two shadows between them. One surface per stack, tagged in JS. */
        '[data-beauty-surface="1"] {',
        '  background-color: color-mix(in srgb, var(--dsw-alias-bg-layer-2) var(--b-surface-alpha, 88%), transparent) !important;',
        '  background-image: none !important;',
        '  -webkit-backdrop-filter: blur(var(--b-surface-blur, 10px)) saturate(var(--b-surface-saturate, 140%)) !important;',
        '  backdrop-filter: blur(var(--b-surface-blur, 10px)) saturate(var(--b-surface-saturate, 140%)) !important;',
        '  border: 1px solid var(--dsw-alias-border-l3) !important;',
        '  border-radius: var(--dsw-radius-lg, 12px) !important;',
        '  overflow: hidden !important;',
        '  box-shadow:',
        '    inset 0 1px 0 #ffffff0d,',
        '    0 2px 6px -2px #00000033,',
        '    0 12px 32px -10px #00000059 !important;',
        '}',
        'body[data-ds-dark-theme] [data-beauty-surface="1"] {',
        '  border-color: var(--dsw-alias-border-l2) !important;',
        '  box-shadow:',
        '    inset 0 1px 0 #ffffff14,',
        '    0 2px 6px -2px #00000059,',
        '    0 16px 40px -12px #000000b3 !important;',
        '}',
        /* Nested matches inside a tagged surface must be inert, or the inner square still
           paints its own fill and border on top of the one we just styled. */
        '[data-beauty-surface="1"] [role="menu"], [data-beauty-surface="1"] [role="listbox"],',
        '[data-beauty-surface="1"] [data-menu-material] {',
        '  background: transparent !important;',
        '  background-image: none !important;',
        '  border: 0 !important;',
        '  border-radius: 0 !important;',
        '  box-shadow: none !important;',
        '  -webkit-backdrop-filter: none !important;',
        '  backdrop-filter: none !important;',
        '}',
        '[data-trigger-menu] button:nth-child(2) { animation-delay: 46ms; }',
        '[data-trigger-menu] button:nth-child(3) { animation-delay: 64ms; }',
        '[data-trigger-menu] button:nth-child(4) { animation-delay: 82ms; }',
        '[data-trigger-menu] button:nth-child(5) { animation-delay: 100ms; }',
        '[data-trigger-menu] button:nth-child(6) { animation-delay: 118ms; }',
        '[data-trigger-menu] button:nth-child(7) { animation-delay: 136ms; }',
        '[data-trigger-menu] button:nth-child(n+8) { animation-delay: 154ms; }',
        '.beauty-ghost {',        '  position: fixed !important; margin: 0 !important;',
        '  pointer-events: none !important; overflow: hidden !important;',
        '  z-index: 2147483000; contain: layout paint style;',
        '  transform-origin: var(--beauty-pop-origin, 12px 0);',
        '  will-change: scale, translate, opacity;',
        '  backface-visibility: hidden;',
        '}',
        '@media (prefers-reduced-motion: reduce) {',
        '  [role="listbox"], [role="menu"], [role="dialog"], [data-menu-material] { animation: none; }',
        '  [role="listbox"] button, [role="menu"] button { animation: none; }',
        '  .beauty-ghost { display: none !important; }',
        '}',
      ].join('\n'),
      'beauty-menu-motion-style',
    );

    const SEL = '[role="listbox"], [role="menu"], [role="dialog"], [data-menu-material]';
    const isReduced = () =>
      typeof prefersReducedMotion === 'function'
        ? prefersReducedMotion()
        : !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const getNow = () => (typeof now === 'function' ? now() : Date.now());

    /* A ghost is a *copy* of an overlay, so it still matches SEL. Skip ghosts, our own
       beautify-owned popovers, and nested overlays; return the last visible outermost overlay. */
    const inGhost = (el) => !!(el && el.closest && el.closest('.beauty-ghost'));
    const isOwned = (el) => !!(el && el.closest && el.closest('[data-beautify-owned]'));
    const isModal = (el) =>
      !!(
        el &&
        el.closest &&
        el.closest(
          '[aria-modal="true"], [class*="_backdrop_"], [class*="_stage_"], [data-changes-review], [data-changed-files], [class*="_preview_"], [class*="THWGDq_"], [class*="_0cITKW_"]',
        )
      );
    const isNested = (el) => !!(el && el.parentElement && el.parentElement.closest(SEL));
    const liveOverlay = () => {
      let found = null;
      for (const el of doc.querySelectorAll(SEL)) {
        if (inGhost(el) || isOwned(el) || isModal(el) || isNested(el)) continue;
        if (el.getClientRects().length) found = el;
      }
      return found;
    };

    let live = null;
    let rect = null;
    let ghostUntil = 0;
    let lastTrigger = null;

    /* The panel should grow out of the control that opened it, not out of its own corner. */
    const anchorOrigin = (el, box) => {
      if (!el || !box) return '';
      const card = el.closest && el.closest('[data-composer-card]');
      let btn = card ? card.querySelector('button[aria-haspopup="listbox"]') : null;
      if (!btn && lastTrigger && lastTrigger.isConnected) btn = lastTrigger;
      if (!btn) return '';
      const br = btn.getBoundingClientRect();
      if (!br.width) return '';
      const x = clamp(br.left + br.width / 2 - box.left, 0, box.width);
      const y = clamp(br.top + br.height / 2 - box.top, 0, box.height);
      return Math.round(x) + 'px ' + Math.round(y) + 'px';
    };

    /* Tag only the outermost overlay in each stack using React-safe data attributes. */
    const tagSurfaces = () => {
      for (const el of doc.querySelectorAll(SEL)) {
        if (inGhost(el) || isOwned(el) || isModal(el)) continue;
        const host = el.parentElement && el.parentElement.closest(SEL);
        if (host) {
          el.removeAttribute('data-beauty-surface');
          el.removeAttribute('data-beauty-settled');
        } else if (el.getAttribute('data-beauty-surface') !== '1') {
          el.setAttribute('data-beauty-surface', '1');
          const settle = () => {
            if (el.isConnected) el.setAttribute('data-beauty-settled', '1');
          };
          el.addEventListener('animationend', settle, { once: true });
          const popMs = parseFloat(getComputedStyle(doc.documentElement).getPropertyValue('--b-dur-pop')) || 235;
          setTimeout(settle, Math.round(popMs + 60));
        }
      }
    };

    const sample = () => {
      const el = liveOverlay();
      if (el && el.getClientRects().length) {
        live = el;
        rect = el.getBoundingClientRect();
        tagSurfaces();
        const origin = anchorOrigin(el, rect);
        if (origin) el.style.setProperty('--beauty-pop-origin', origin);
      }
      return el;
    };

    const ghost = () => {
      if (!live || !rect || rect.width < 20 || rect.height < 12) return;
      const phase = live.getAttribute ? live.getAttribute('data-menu-phase') : '';
      if (isReduced() || phase === 'dismiss' || phase === 'replace') {
        live = null;
        rect = null;
        return;
      }
      if (Date.now() < ghostUntil) return;
      ghostUntil = Date.now() + 160;
      let clone;
      try {
        clone = live.cloneNode(true);
      } catch (err) {
        return;
      }
      if (!clone || clone.nodeType !== 1) return;
      clone.className = (clone.className || '') + ' beauty-ghost';
      clone.setAttribute('aria-hidden', 'true');
      clone.setAttribute('inert', '');
      clone.style.setProperty('left', rect.left + 'px');
      clone.style.setProperty('top', rect.top + 'px');
      clone.style.setProperty('width', rect.width + 'px');
      clone.style.setProperty('height', rect.height + 'px');
      clone.style.setProperty('opacity', '1');
      clone.style.setProperty('scale', '1');
      clone.style.setProperty('translate', '0 0');
      const origin = anchorOrigin(live, rect);
      if (origin) clone.style.setProperty('--beauty-pop-origin', origin);
      clone.style.setProperty('backdrop-filter', 'none', 'important');
      clone.style.setProperty('-webkit-backdrop-filter', 'none', 'important');
      clone.style.setProperty('filter', 'none', 'important');
      clone.style.setProperty('animation', 'none', 'important');
      for (const node of clone.querySelectorAll('*')) {
        node.style.setProperty('animation', 'none', 'important');
        node.style.setProperty('transition', 'none', 'important');
      }
      doc.body.appendChild(clone);
      /* Flush initial state synchronously so the exit transition starts on this exact frame
         with zero 1-frame freeze. */
      void clone.offsetWidth;
      const exitMs = Math.max(80, Math.round((parseFloat(getComputedStyle(doc.documentElement).getPropertyValue('--b-dur-pop-exit')) || 165)));
      clone.style.transition =
        'scale ' + exitMs + 'ms cubic-bezier(.23,1,.32,1), translate ' + exitMs + 'ms cubic-bezier(.23,1,.32,1), opacity ' + exitMs + 'ms cubic-bezier(.23,1,.32,1)';
      clone.style.scale = '0.94';
      clone.style.translate = '0 5px';
      clone.style.opacity = '0';

      let cleaned = false;
      const cleanup = () => {
        if (cleaned) return;
        cleaned = true;
        if (clone.parentNode) clone.remove();
      };
      clone.addEventListener('transitionend', cleanup, { once: true });
      setTimeout(cleanup, exitMs + 50);
      live = null;
      rect = null;
    };

    const tick = () => {
      const el = liveOverlay();
      if (el && el.getClientRects().length) {
        sample();
        return;
      }
      if (live) ghost();
    };

    /* The body mutations fire per streamed token; sampling a rect on each one would force a
       layout several times per second for no reason. Coalesce to ~120ms and only look when a
       menu is actually around. */
    let tickRaf = 0;
    let lastTick = 0;
    const scheduleTick = () => {
      if (tickRaf) return;
      tickRaf = raf(() => {
        tickRaf = 0;
        const nowMs = Date.now();
        if (nowMs - lastTick < 120) return;
        lastTick = nowMs;
        tick();
      });
    };

    /* Entrances must land with the *current* material. Sampling on a 120ms coalescer meant a
       freshly opened menu painted host default for a frame or two, which is what "the menu is
       still the old transparency for a moment" actually was. So: tag on the very frame the node
       shows up, and let only the rect sampling stay throttled. */
    const mo = new MutationObserver(() => {
      tagSurfaces();
      if (live && !live.isConnected) {
        ghost();
        return;
      }
      if (live && live.isConnected) return;
      const el = liveOverlay();
      if (el && el.getClientRects().length) sample();
      else scheduleTick();
    });
    mo.observe(doc.body, { childList: true, subtree: true });
    env.dispose(() => mo.disconnect());

    /* Open intents (click, keyboard) get a short per-frame sweep so the surface is tagged no
       later than the frame the panel is inserted, including panels that mount asynchronously. */
    let sweepRaf = 0;
    let sweepUntil = 0;
    const sweep = () => {
      sweepRaf = 0;
      tagSurfaces();
      const el = liveOverlay();
      if (el && el.getClientRects().length) sample();
      else if (live && !live.isConnected) tick();
      if (getNow() < sweepUntil) sweepRaf = raf(sweep);
    };
    const kick = (ms) => {
      sweepUntil = Math.max(sweepUntil, getNow() + (ms || 320));
      if (!sweepRaf) sweepRaf = raf(sweep);
    };
    env.on(
      doc,
      'pointerdown',
      (e) => {
        const t = e.target;
        if (t && t.closest && t.closest('[data-beautify-owned]')) return;
        const btn = t && t.closest ? t.closest('button, [role="button"]') : null;
        if (btn) lastTrigger = btn;
        kick(320);
      },
      true,
    );
    env.on(doc, 'keydown', () => kick(320), true);

    /* Rects drift while the menu is open (scroll, resize, window move). */
    env.on(doc, 'pointerdown', sample, true);
    env.on(doc, 'scroll', sample, true);
    env.on(window, 'resize', sample);
    const timer = setInterval(() => {
      if (live && !live.isConnected) tick();
    }, 500);
    env.dispose(() => clearInterval(timer));
  },
};

/* 44-send-ripple.js — tactile GPU-only ring ripple on composer send */
    const sendRipple = {
      id: 'send-ripple',
      title: '发送涟漪',
      defaultOn: true,
      setup(env) {
        env.style(
          [
            '@keyframes beauty-send-ripple {',
            '  0% { opacity: 0.46; transform: scale(1); }',
            '  100% { opacity: 0; transform: scale(1.58); }',
            '}',
            '.beauty-send-ripple {',
            '  position: fixed; pointer-events: none; z-index: 2147482500;',
            '  border-radius: 999px; box-sizing: border-box;',
            '  border: 1.5px solid var(--b-accent, #4f8dff);',
            '  animation: beauty-send-ripple 260ms cubic-bezier(0.23, 1, 0.32, 1) forwards;',
            '  will-change: transform, opacity;',
            '}',
            '@media (prefers-reduced-motion: reduce) {',
            '  .beauty-send-ripple { display: none !important; }',
            '}',
          ].join('\n'),
          'beauty-send-ripple-style',
        );

        const active = new Set();
        env.dispose(() => {
          for (const el of active) el.remove();
          active.clear();
        });

        const spawnRipple = (btn) => {
          if (prefersReducedMotion() || configApi.get('motion', 'balanced') === 'off') return;
          if (!btn || btn.disabled) return;
          const r = btn.getBoundingClientRect();
          if (!r.width || !r.height) return;

          const ring = doc.createElement('span');
          ring.className = 'beauty-send-ripple';
          ring.setAttribute('data-beautify-owned', '');
          ring.setAttribute('aria-hidden', 'true');
          ring.style.left = Math.round(r.left) + 'px';
          ring.style.top = Math.round(r.top) + 'px';
          ring.style.width = Math.round(r.width) + 'px';
          ring.style.height = Math.round(r.height) + 'px';
          doc.body.appendChild(ring);
          active.add(ring);

          let done = false;
          const cleanup = () => {
            if (done) return;
            done = true;
            active.delete(ring);
            if (ring.parentNode) ring.remove();
          };
          ring.addEventListener('animationend', cleanup, { once: true });
          setTimeout(cleanup, 320);
        };

        env.on(
          doc,
          'click',
          (e) => {
            const btn =
              e.target &&
              e.target.closest &&
              e.target.closest(
                '[data-composer-card] button[class*="_primary"], [data-composer-card] button[aria-busy]:not([aria-haspopup])',
              );
            if (btn) spawnRipple(btn);
          },
          true,
        );

        env.on(
          doc,
          'keydown',
          (e) => {
            if (e.key !== 'Enter' || e.shiftKey || e.isComposing) return;
            const editor =
              e.target &&
              e.target.closest &&
              e.target.closest('[data-composer-card] [contenteditable="true"], [data-composer-card] textarea');
            if (!editor) return;
            const card = editor.closest('[data-composer-card]');
            const btn =
              card &&
              card.querySelector('button[class*="_primary"], button[aria-busy]:not([aria-haspopup])');
            if (btn && !btn.disabled) spawnRipple(btn);
          },
          true,
        );
      },
    };

/* 45-omni.js — Ctrl+K Omni command palette (ui-pro Operate surface, 0ms spatial budget) */
    const omni = {
      id: 'omni',
      title: 'Omni 命令面板',
      defaultOn: true,
      setup(env) {
        env.style(
          [
            '.beauty-omni-scrim {',
            '  position: fixed; inset: 0; z-index: 2147482600;',
            '  background: rgba(15, 23, 42, 0.28);',
            '  display: flex; align-items: flex-start; justify-content: center;',
            '  padding-top: min(16vh, 128px);',
            '  opacity: 0; pointer-events: none; visibility: hidden;',
            '  transition: opacity 90ms ease, visibility 0s linear 90ms;',
            '}',
            'body[data-ds-dark-theme] .beauty-omni-scrim {',
            '  background: rgba(0, 0, 0, 0.52);',
            '}',
            '.beauty-omni-scrim[data-open="1"] {',
            '  opacity: 1; pointer-events: auto; visibility: visible;',
            '  transition: opacity 90ms ease, visibility 0s linear 0s;',
            '}',
            '.beauty-omni {',
            '  width: 540px; max-width: calc(100vw - 32px); max-height: min(460px, 72vh);',
            '  display: flex; flex-direction: column; overflow: hidden;',
            '  border-radius: 14px;',
            '  border: 1px solid var(--b-agy-line, rgba(15, 23, 42, 0.1));',
            '  background: var(--dsw-alias-bg-layer-2, #ffffff);',
            '  box-shadow: 0 20px 48px -12px rgba(15, 23, 42, 0.22), 0 4px 12px -2px rgba(15, 23, 42, 0.08);',
            '  color: var(--dsw-alias-label-primary, #0f172a);',
            '  font-family: var(--dsw-font-family, inherit);',
            '}',
            'body[data-ds-dark-theme] .beauty-omni {',
            '  background: var(--dsw-alias-bg-layer-2, #181a20);',
            '  border-color: var(--b-agy-line-strong, rgba(255, 255, 255, 0.14));',
            '  box-shadow: 0 24px 56px -12px rgba(0, 0, 0, 0.65), 0 4px 14px -2px rgba(0, 0, 0, 0.4);',
            '}',
            '.beauty-omni-search {',
            '  display: flex; align-items: center; gap: 10px;',
            '  padding: 12px 14px;',
            '  border-bottom: 1px solid var(--b-agy-line, rgba(15, 23, 42, 0.08));',
            '}',
            '.beauty-omni-search svg { width: 16px; height: 16px; flex: none; color: var(--dsw-alias-label-tertiary, #64748b); }',
            '.beauty-omni-input {',
            '  flex: 1; min-width: 0; border: 0; outline: none; background: transparent;',
            '  color: var(--dsw-alias-label-primary, #0f172a);',
            '  font: 400 14px/1.4 inherit;',
            '}',
            '.beauty-omni-input::placeholder { color: var(--dsw-alias-label-tertiary, #64748b); }',
            '.beauty-omni-kbd {',
            '  flex: none; font: 500 11px/1 ui-monospace, SFMono-Regular, Consolas, monospace;',
            '  color: var(--dsw-alias-label-tertiary, #64748b);',
            '  padding: 3px 6px; border-radius: 5px;',
            '  border: 1px solid var(--b-agy-line, rgba(15, 23, 42, 0.1));',
            '}',
            '.beauty-omni-list {',
            '  flex: 1; min-height: 0; overflow-y: auto; padding: 6px;',
            '}',
            '.beauty-omni-sec {',
            '  padding: 6px 8px 4px; font-size: 11px; font-weight: 600; letter-spacing: 0.02em;',
            '  color: var(--dsw-alias-label-tertiary, #64748b);',
            '}',
            '.beauty-omni-item {',
            '  width: 100%; border: 0; border-radius: 8px; background: transparent;',
            '  display: flex; align-items: center; justify-content: space-between; gap: 12px;',
            '  padding: 8px 10px; cursor: pointer; text-align: left;',
            '  color: var(--dsw-alias-label-primary, #0f172a);',
            '  font: 500 13px/1.35 inherit;',
            '}',
            '.beauty-omni-item[data-active="1"] {',
            '  background: color-mix(in srgb, var(--b-accent, #4f8dff) 10%, transparent);',
            '}',
            '.beauty-omni-item-l { display: flex; align-items: center; gap: 8px; min-width: 0; }',
            '.beauty-omni-dot { width: 8px; height: 8px; border-radius: 999px; flex: none; }',
            '.beauty-omni-pill {',
            '  flex: none; font-size: 11px; font-weight: 500; line-height: 1;',
            '  padding: 3px 7px; border-radius: 999px;',
            '  color: var(--dsw-alias-label-tertiary, #64748b);',
            '  background: color-mix(in srgb, var(--dsw-alias-label-primary) 6%, transparent);',
            '}',
            '.beauty-omni-pill[data-on="1"] {',
            '  color: var(--b-accent, #4f8dff);',
            '  background: color-mix(in srgb, var(--b-accent, #4f8dff) 12%, transparent);',
            '}',
            '.beauty-omni-empty {',
            '  padding: 24px 12px; text-align: center; font-size: 13px;',
            '  color: var(--dsw-alias-label-tertiary, #64748b);',
            '}',
            '@media (prefers-reduced-motion: reduce) {',
            '  .beauty-omni-scrim { transition: none !important; }',
            '}',
          ].join('\n'),
          'beauty-omni-style',
        );

        const scrim = env.el('div', { class: 'beauty-omni-scrim', 'data-open': '0' });
        const dialog = env.el(
          'div',
          { class: 'beauty-omni', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Omni 命令面板' },
          scrim,
        );
        const searchRow = env.el('div', { class: 'beauty-omni-search' }, dialog);
        const ic = env.el('span', { 'aria-hidden': 'true' }, searchRow);
        ic.innerHTML =
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>';
        const input = env.el(
          'input',
          { class: 'beauty-omni-input', type: 'text', placeholder: '搜索美化开关、动效档位、强调色…', 'aria-label': '搜索命令' },
          searchRow,
        );
        env.el('span', { class: 'beauty-omni-kbd', text: 'Esc' }, searchRow);
        const listEl = env.el('div', { class: 'beauty-omni-list', role: 'listbox' }, dialog);

        let isOpen = false;
        let prevFocus = null;
        let activeIdx = 0;
        let visibleItems = [];

        const buildItems = () => {
          const items = [
            {
              group: '快捷操作',
              title: '打开 Beautify 设置页',
              keywords: 'settings page 设置',
              pill: 'Ctrl+Alt+B',
              on: false,
              keepOpen: false,
              run: () => {
                if (typeof window.__dshBeautifyOpenPage === 'function') window.__dshBeautifyOpenPage();
              },
            },
            {
              group: '快捷操作',
              title: '恢复全部默认设置',
              keywords: 'reset default 重置',
              pill: '',
              on: false,
              keepOpen: false,
              run: () => configApi.reset(),
            },
          ];

          const feats = typeof FEATURES !== 'undefined' && Array.isArray(FEATURES) ? FEATURES : [];
          for (const f of feats) {
            if (f.id === 'hud' || f.id === 'omni') continue;
            const on = configApi.enabled(f.id, f.defaultOn);
            items.push({
              group: '功能开关',
              title: f.title,
              keywords: f.id,
              pill: on ? '已开启' : '已关闭',
              on,
              keepOpen: true,
              run: () => configApi.toggle(f.id, f.defaultOn),
            });
          }

          const curMotion = configApi.get('motion', 'balanced');
          for (const m of [
            { id: 'off', label: '关闭动效' },
            { id: 'subtle', label: '轻微动效' },
            { id: 'balanced', label: '均衡动效' },
            { id: 'ultra', label: '极致动效' },
          ]) {
            const on = curMotion === m.id;
            items.push({
              group: '动效档位',
              title: m.label,
              keywords: 'motion ' + m.id,
              pill: on ? '当前' : '',
              on,
              keepOpen: true,
              run: () => configApi.set('motion', m.id),
            });
          }

          const curPal = configApi.get('palette', DEFAULT_PALETTE);
          for (const key of Object.keys(PALETTES)) {
            const p = PALETTES[key];
            const on = curPal === key;
            items.push({
              group: '强调色',
              title: p.label,
              keywords: 'palette color ' + key,
              dot: p.caret || p.accent,
              pill: on ? '当前' : '',
              on,
              keepOpen: true,
              run: () => configApi.set('palette', key),
            });
          }
          return items;
        };

        const render = () => {
          const q = (input.value || '').trim().toLowerCase();
          const all = buildItems();
          visibleItems = q
            ? all.filter((it) => (it.title + ' ' + it.group + ' ' + it.keywords).toLowerCase().includes(q))
            : all;
          if (activeIdx >= visibleItems.length) activeIdx = Math.max(0, visibleItems.length - 1);

          listEl.textContent = '';
          if (!visibleItems.length) {
            const empty = doc.createElement('div');
            empty.className = 'beauty-omni-empty';
            empty.textContent = '没有匹配的命令';
            listEl.appendChild(empty);
            return;
          }

          let lastGroup = '';
          visibleItems.forEach((it, idx) => {
            if (it.group !== lastGroup) {
              lastGroup = it.group;
              const sec = doc.createElement('div');
              sec.className = 'beauty-omni-sec';
              sec.textContent = lastGroup;
              listEl.appendChild(sec);
            }
            const btn = doc.createElement('button');
            btn.type = 'button';
            btn.className = 'beauty-omni-item';
            btn.setAttribute('role', 'option');
            btn.setAttribute('data-active', idx === activeIdx ? '1' : '0');

            const left = doc.createElement('span');
            left.className = 'beauty-omni-item-l';
            if (it.dot) {
              const dot = doc.createElement('span');
              dot.className = 'beauty-omni-dot';
              dot.style.background = it.dot;
              left.appendChild(dot);
            }
            const label = doc.createElement('span');
            label.textContent = it.title;
            left.appendChild(label);
            btn.appendChild(left);

            if (it.pill) {
              const pill = doc.createElement('span');
              pill.className = 'beauty-omni-pill';
              if (it.on) pill.setAttribute('data-on', '1');
              pill.textContent = it.pill;
              btn.appendChild(pill);
            }

            btn.addEventListener('mouseenter', () => {
              activeIdx = idx;
              for (const node of listEl.querySelectorAll('.beauty-omni-item')) {
                node.setAttribute('data-active', '0');
              }
              btn.setAttribute('data-active', '1');
            });
            btn.addEventListener('click', () => {
              it.run();
              if (it.keepOpen) render();
              else close();
            });
            listEl.appendChild(btn);
          });
        };

        const open = () => {
          if (isOpen) return;
          isOpen = true;
          prevFocus = doc.activeElement;
          input.value = '';
          activeIdx = 0;
          render();
          scrim.setAttribute('data-open', '1');
          input.focus();
        };

        const close = () => {
          if (!isOpen) return;
          isOpen = false;
          scrim.setAttribute('data-open', '0');
          if (prevFocus && typeof prevFocus.focus === 'function' && prevFocus.isConnected) {
            prevFocus.focus();
          }
          prevFocus = null;
        };

        env.on(scrim, 'pointerdown', (e) => {
          if (e.target === scrim) close();
        });

        env.on(input, 'input', () => {
          activeIdx = 0;
          render();
        });

        env.on(input, 'keydown', (e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (!visibleItems.length) return;
            activeIdx = (activeIdx + 1) % visibleItems.length;
            render();
            const activeEl = listEl.querySelector('.beauty-omni-item[data-active="1"]');
            if (activeEl) activeEl.scrollIntoView({ block: 'nearest' });
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (!visibleItems.length) return;
            activeIdx = (activeIdx - 1 + visibleItems.length) % visibleItems.length;
            render();
            const activeEl = listEl.querySelector('.beauty-omni-item[data-active="1"]');
            if (activeEl) activeEl.scrollIntoView({ block: 'nearest' });
          } else if (e.key === 'Enter') {
            e.preventDefault();
            const it = visibleItems[activeIdx];
            if (it) {
              it.run();
              if (it.keepOpen) render();
              else close();
            }
          } else if (e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            close();
          }
        });

        env.on(
          window,
          'keydown',
          (e) => {
            if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && (e.key === 'k' || e.key === 'K')) {
              e.preventDefault();
              e.stopPropagation();
              if (isOpen) close();
              else open();
            } else if (e.key === 'Escape' && isOpen) {
              e.preventDefault();
              e.stopPropagation();
              close();
            }
          },
          true,
        );
      },
    };

/* 46-voice-pill.js — Compact animated wave indicator for @deepseek-ai/dsh-experimental-client-ui-voice-input */
    const voicePill = {
      id: 'voice-pill',
      title: '紧凑语音收音',
      defaultOn: true,
      setup(env) {
        doc.documentElement.setAttribute('data-beautify-voice', '');
        env.dispose(() => {
          doc.documentElement.removeAttribute('data-beautify-voice');
          for (const el of doc.querySelectorAll('.beauty-voice-indicator')) el.remove();
        });

        env.style(
          [
            '@keyframes beauty-voice-wave {',
            '  0%, 100% { transform: scaleY(0.28); }',
            '  50% { transform: scaleY(1); }',
            '}',
            '@keyframes beauty-voice-pill-in {',
            '  from { opacity: 0; transform: translate3d(8px, 0, 0) scale(0.92); }',
            '  to { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }',
            '}',
            '@keyframes beauty-voice-halo {',
            '  0%, 100% { opacity: 0.45; transform: scale(1); }',
            '  50% { opacity: 0; transform: scale(1.06, 1.24); }',
            '}',
            'html[data-beautify-voice] [data-composer-card] > [class*="_row"]:has([data-voice-activity]) > [class*="_tools"][hidden],',
            'html[data-beautify-voice] [data-composer-card] > [class*="_row"]:has([data-voice-activity]) [class*="_standardControls"][hidden] {',
            '  display: contents !important;',
            '}',
            'html[data-beautify-voice] [data-composer-card] > [class*="_row"]:has([data-voice-activity]) [class*="_activityExpanded"],',
            'html[data-beautify-voice] [data-composer-card] > [class*="_row"]:has([data-voice-activity]) [class*="_activity"] {',
            '  flex: 0 0 auto !important;',
            '  width: auto !important;',
            '  min-width: 0 !important;',
            '  max-width: 100% !important;',
            '}',
            '@container (max-width: 620px) {',
            '  html[data-beautify-voice] [data-composer-card] > [class*="_row"]:has([data-voice-activity]) .beauty-bar {',
            '    display: none !important;',
            '  }',
            '}',
            'html[data-beautify-voice] [data-composer-card] [data-voice-activity] {',
            '  position: relative !important;',
            '  width: auto !important;',
            '  min-width: 0 !important;',
            '  min-height: 28px !important;',
            '  height: 28px !important;',
            '  padding: 0 4px 0 9px !important;',
            '  gap: 5px !important;',
            '  border-radius: 999px !important;',
            '  display: inline-flex !important;',
            '  align-items: center !important;',
            '  box-sizing: border-box !important;',
            '  flex: 0 0 auto !important;',
            '  transform-origin: right center !important;',
            '  animation: beauty-voice-pill-in 220ms cubic-bezier(0.22, 1.12, 0.36, 1) both;',
            '  transition: background-color 140ms ease, border-color 140ms ease, color 140ms ease !important;',
            '}',
            'html[data-beautify-voice] [data-composer-card] [data-voice-activity="recording"]::before {',
            "  content: '';",
            '  position: absolute;',
            '  inset: -1px;',
            '  border-radius: inherit;',
            '  border: 1.5px solid currentColor;',
            '  pointer-events: none;',
            '  animation: beauty-voice-halo 1.8s cubic-bezier(0.23, 1, 0.32, 1) infinite;',
            '}',
            'html[data-beautify-voice] [data-composer-card] [data-voice-activity="recording"] {',
            '  background: color-mix(in srgb, #e5484d 10%, var(--dsw-alias-bg-layer-2, #ffffff)) !important;',
            '  border: 1px solid color-mix(in srgb, #e5484d 28%, transparent) !important;',
            '  color: #b91c1c !important;',
            '}',
            'html[data-beautify-voice] body[data-ds-dark-theme] [data-composer-card] [data-voice-activity="recording"] {',
            '  background: color-mix(in srgb, #f87171 14%, var(--dsw-alias-bg-layer-2, #1b1e24)) !important;',
            '  border-color: color-mix(in srgb, #f87171 32%, transparent) !important;',
            '  color: #fca5a5 !important;',
            '}',
            'html[data-beautify-voice] [data-composer-card] [data-voice-activity="requesting"],',
            'html[data-beautify-voice] [data-composer-card] [data-voice-activity="transcribing"] {',
            '  background: color-mix(in srgb, var(--b-accent, #4f8dff) 10%, var(--dsw-alias-bg-layer-2, #ffffff)) !important;',
            '  border: 1px solid color-mix(in srgb, var(--b-accent, #4f8dff) 26%, transparent) !important;',
            '  color: var(--b-accent, #4f8dff) !important;',
            '}',
            'html[data-beautify-voice] body[data-ds-dark-theme] [data-composer-card] [data-voice-activity="requesting"],',
            'html[data-beautify-voice] body[data-ds-dark-theme] [data-composer-card] [data-voice-activity="transcribing"] {',
            '  background: color-mix(in srgb, var(--b-accent, #4f8dff) 14%, var(--dsw-alias-bg-layer-2, #1b1e24)) !important;',
            '  border-color: color-mix(in srgb, var(--b-accent, #4f8dff) 32%, transparent) !important;',
            '  color: #93c5fd !important;',
            '}',
            'html[data-beautify-voice] [data-composer-card] [data-voice-activity="feedback"] {',
            '  max-width: min(220px, 52cqi) !important;',
            '  border: 1px solid var(--b-agy-line-strong, rgba(15, 23, 42, 0.14)) !important;',
            '  background: var(--dsw-alias-bg-layer-2, #ffffff) !important;',
            '  color: var(--dsw-alias-label-secondary) !important;',
            '}',
            'html[data-beautify-voice] body[data-ds-dark-theme] [data-composer-card] [data-voice-activity="feedback"] {',
            '  background: var(--dsw-alias-bg-layer-2, #1b1e24) !important;',
            '}',
            'html[data-beautify-voice] [data-composer-card] [data-voice-activity] [class*="_waveform"] {',
            '  display: none !important;',
            '}',
            'html[data-beautify-voice] [data-composer-card] [data-voice-activity="requesting"] [class*="_activityMessage"],',
            'html[data-beautify-voice] [data-composer-card] [data-voice-activity="transcribing"] [class*="_activityMessage"] {',
            '  display: none !important;',
            '}',
            'html[data-beautify-voice] .beauty-voice-indicator {',
            '  order: 1 !important;',
            '  display: inline-flex !important;',
            '  align-items: center !important;',
            '  gap: 6px !important;',
            '  cursor: pointer !important;',
            '  user-select: none !important;',
            '  min-width: 0 !important;',
            '}',
            'html[data-beautify-voice] .beauty-voice-bars {',
            '  display: inline-flex !important;',
            '  align-items: center !important;',
            '  gap: 2px !important;',
            '  height: 14px !important;',
            '  flex: none !important;',
            '}',
            'html[data-beautify-voice] .beauty-voice-bars > i {',
            '  display: block !important;',
            '  width: 2.25px !important;',
            '  height: 13px !important;',
            '  border-radius: 999px !important;',
            '  background: currentColor !important;',
            '  transform-origin: center !important;',
            '  will-change: transform;',
            '  animation: beauty-voice-wave 560ms ease-in-out infinite;',
            '}',
            'html[data-beautify-voice] .beauty-voice-bars > i:nth-child(1) { animation-duration: 560ms; animation-delay: -120ms; }',
            'html[data-beautify-voice] .beauty-voice-bars > i:nth-child(2) { animation-duration: 480ms; animation-delay: -340ms; }',
            'html[data-beautify-voice] .beauty-voice-bars > i:nth-child(3) { animation-duration: 640ms; animation-delay: -200ms; }',
            'html[data-beautify-voice] .beauty-voice-bars > i:nth-child(4) { animation-duration: 520ms; animation-delay: -440ms; }',
            'html[data-beautify-voice] [data-voice-activity="requesting"] .beauty-voice-bars > i,',
            'html[data-beautify-voice] [data-voice-activity="transcribing"] .beauty-voice-bars > i {',
            '  animation-duration: 820ms !important;',
            '  opacity: 0.88;',
            '}',
            'html[data-beautify-voice] .beauty-voice-label {',
            '  font-size: 12px !important;',
            '  font-weight: 500 !important;',
            '  line-height: 1 !important;',
            '  white-space: nowrap !important;',
            '  letter-spacing: -0.01em !important;',
            '}',
            '@container (max-width: 460px) {',
            '  html[data-beautify-voice] .beauty-voice-label,',
            '  html[data-beautify-voice] [data-voice-activity] [class*="_activityMessage"] {',
            '    display: none !important;',
            '  }',
            '}',
            'html[data-beautify-voice] [data-composer-card] [data-voice-activity] [class*="_roundButton"] {',
            '  width: 20px !important;',
            '  height: 20px !important;',
            '  min-width: 20px !important;',
            '  min-height: 20px !important;',
            '  padding: 0 !important;',
            '  border-radius: 999px !important;',
            '  border: 0 !important;',
            '  background: transparent !important;',
            '  color: inherit !important;',
            '  display: inline-flex !important;',
            '  align-items: center !important;',
            '  justify-content: center !important;',
            '  flex: none !important;',
            '  transition: background-color 140ms ease, opacity 140ms ease, transform 120ms cubic-bezier(0.23, 1, 0.32, 1) !important;',
            '}',
            'html[data-beautify-voice] [data-composer-card] [data-voice-activity] [class*="_roundButton"]:first-child {',
            '  order: 3 !important;',
            '  opacity: 0.72;',
            '}',
            'html[data-beautify-voice] [data-composer-card] [data-voice-activity="recording"] [class*="_roundButton"]:last-of-type {',
            '  order: 2 !important;',
            '  background: color-mix(in srgb, currentColor 14%, transparent) !important;',
            '}',
            '@media (hover: hover) and (pointer: fine) {',
            '  html[data-beautify-voice] [data-composer-card] [data-voice-activity] [class*="_roundButton"]:first-child:hover:not(:disabled) {',
            '    opacity: 1;',
            '    background: color-mix(in srgb, currentColor 12%, transparent) !important;',
            '  }',
            '  html[data-beautify-voice] [data-composer-card] [data-voice-activity="recording"] [class*="_roundButton"]:last-of-type:hover:not(:disabled) {',
            '    background: color-mix(in srgb, currentColor 22%, transparent) !important;',
            '  }',
            '}',
            'html[data-beautify-voice] [data-composer-card] [data-voice-activity] [class*="_roundButton"] svg {',
            '  width: 11px !important;',
            '  height: 11px !important;',
            '}',
            'html[data-beautify-voice] [data-composer-card] [data-voice-activity] [class*="_activityMessage"] {',
            '  order: 1 !important;',
            '  flex: 0 1 auto !important;',
            '  max-width: 120px !important;',
            '  font-size: 12px !important;',
            '  font-weight: 500 !important;',
            '  color: inherit !important;',
            '  gap: 5px !important;',
            '}',
            '@media (prefers-reduced-motion: reduce) {',
            '  html[data-beautify-voice] [data-composer-card] [data-voice-activity] {',
            '    animation: beauty-voice-pill-in 150ms ease both !important;',
            '    transform: none !important;',
            '  }',
            '  html[data-beautify-voice] [data-composer-card] [data-voice-activity="recording"]::before {',
            '    animation: none !important;',
            '    opacity: 0 !important;',
            '  }',
            '  html[data-beautify-voice] .beauty-voice-bars > i {',
            '    animation: none !important;',
            '  }',
            '  html[data-beautify-voice] .beauty-voice-bars > i:nth-child(1) { transform: scaleY(0.45); }',
            '  html[data-beautify-voice] .beauty-voice-bars > i:nth-child(2) { transform: scaleY(0.9); }',
            '  html[data-beautify-voice] .beauty-voice-bars > i:nth-child(3) { transform: scaleY(0.65); }',
            '  html[data-beautify-voice] .beauty-voice-bars > i:nth-child(4) { transform: scaleY(0.4); }',
            '}',
          ].join('\n'),
          'beauty-voice-pill-style',
        );

        const syncVoiceNodes = () => {
          const nodes = doc.querySelectorAll('[data-composer-card] [data-voice-activity]');
          for (const el of nodes) {
            const phase = el.getAttribute('data-voice-activity');
            let ind = el.querySelector(':scope > .beauty-voice-indicator');
            if (phase === 'recording' || phase === 'requesting' || phase === 'transcribing') {
              if (!ind) {
                ind = doc.createElement('span');
                ind.className = 'beauty-voice-indicator';
                ind.setAttribute('data-beautify-owned', '');
                ind.innerHTML =
                  '<span class="beauty-voice-bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span>' +
                  '<span class="beauty-voice-label"></span>';
                ind.addEventListener('click', (ev) => {
                  if (el.getAttribute('data-voice-activity') !== 'recording') return;
                  ev.preventDefault();
                  ev.stopPropagation();
                  const btns = el.querySelectorAll('button[class*="_roundButton"]');
                  const stopBtn = btns.length > 1 ? btns[btns.length - 1] : null;
                  if (stopBtn) stopBtn.click();
                });
                el.insertBefore(ind, el.firstChild);
              }
              const lbl = ind.querySelector('.beauty-voice-label');
              const text =
                phase === 'recording' ? '正在收音' : phase === 'requesting' ? '准备中…' : '转写中…';
              if (lbl && lbl.textContent !== text) lbl.textContent = text;
              ind.title = phase === 'recording' ? '正在收音，点击完成' : text;
            } else if (ind) {
              ind.remove();
            }
          }
        };

        let rafId = 0;
        const syncSoon = () => {
          if (rafId) return;
          rafId = raf(() => {
            rafId = 0;
            syncVoiceNodes();
          });
        };

        const mo = new MutationObserver(syncSoon);
        mo.observe(doc.body, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ['data-voice-activity'],
        });
        env.dispose(() => {
          mo.disconnect();
          if (rafId) cancelRaf(rafId);
        });
        syncVoiceNodes();
      },
    };

/* features/selection-bar.js — Smooth, non-flickering selection toolbar (yields to host native surface) */
    const selectionBar = {
      id: 'selection-bar',
      title: '选中文本快捷浮条',
      defaultOn: true,
      setup(env) {
        const doc = document;
        doc.documentElement.setAttribute('data-beautify-selection-bar', '1');
        env.dispose(() => doc.documentElement.removeAttribute('data-beautify-selection-bar'));

        env.style(
          [
            'html[data-beautify-selection-bar="1"] [data-text-interaction-surface] {',
            '  visibility: hidden !important;',
            '  opacity: 0 !important;',
            '  pointer-events: none !important;',
            '}',
            'html[data-beautify-selection-bar="1"][data-beautify-selection-glow="1"] [data-chat-flow] ::selection,',
            'html[data-beautify-selection-bar="1"][data-beautify-selection-glow="1"] [data-conversation-scroll] ::selection,',
            'html[data-beautify-selection-bar="1"][data-beautify-selection-glow="1"] [data-textpreview-content] ::selection,',
            'html[data-beautify-selection-bar="1"][data-beautify-selection-glow="1"] [data-code-preview] ::selection {',
            '  background: transparent !important;',
            '  color: inherit !important;',
            '}',
            'html[data-beautify-selection-bar="1"] ::selection {',
            '  background: color-mix(in srgb, var(--b-accent, #4f8dff) 24%, transparent);',
            '  color: inherit;',
            '}',
            'html[data-beautify-selection-bar="1"] body[data-ds-dark-theme] ::selection {',
            '  background: color-mix(in srgb, var(--b-accent, #4f8dff) 30%, transparent);',
            '  color: #ffffff;',
            '}',
            '.beauty-sel-glow-layer {',
            '  position: fixed;',
            '  inset: 0;',
            '  pointer-events: none;',
            '  z-index: 2147481990;',
            '  opacity: 0;',
            '  transition: opacity 110ms cubic-bezier(0.23, 1, 0.32, 1);',
            '  will-change: opacity;',
            '}',
            '.beauty-sel-glow-layer[data-visible="1"] {',
            '  opacity: 1;',
            '}',
            '.beauty-sel-pill {',
            '  position: fixed;',
            '  top: 0;',
            '  left: 0;',
            '  border-radius: 6px;',
            '  corner-shape: round !important;',
            '  background: color-mix(in srgb, var(--b-accent, #4f8dff) 22%, transparent);',
            '  pointer-events: none;',
            '  will-change: transform;',
            '}',
            'body[data-ds-dark-theme] .beauty-sel-pill {',
            '  background: color-mix(in srgb, var(--b-accent, #4f8dff) 28%, transparent);',
            '}',
            '.beauty-sel-bar {',
            '  position: fixed;',
            '  z-index: 2147482000;',
            '  display: inline-flex;',
            '  align-items: center;',
            '  gap: 2px;',
            '  padding: 4px;',
            '  border-radius: 10px;',
            '  border: 1px solid var(--b-agy-line-strong, rgba(15, 23, 42, 0.14));',
            '  background: var(--dsw-alias-bg-layer-2, #ffffff);',
            '  box-shadow: 0 8px 24px -6px rgba(15, 23, 42, 0.18), 0 1px 2px rgba(15, 23, 42, 0.08);',
            '  color: var(--dsw-alias-label-primary, #0f172a);',
            '  animation: beauty-sel-in 150ms cubic-bezier(0.23, 1, 0.32, 1) both;',
            '  will-change: transform, opacity;',
            '}',
            'body[data-ds-dark-theme] .beauty-sel-bar {',
            '  background: var(--dsw-alias-bg-layer-2, #17181e);',
            '  border-color: rgba(255, 255, 255, 0.14);',
            '  box-shadow: 0 10px 28px -6px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.08);',
            '  color: var(--dsw-alias-label-primary, #f2f4f8);',
            '}',
            '@keyframes beauty-sel-in {',
            '  from { opacity: 0; transform: translate3d(0, 4px, 0) scale(0.97); }',
            '  to   { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }',
            '}',
            '.beauty-sel-btn {',
            '  display: inline-flex;',
            '  align-items: center;',
            '  justify-content: center;',
            '  height: 26px;',
            '  min-width: 28px;',
            '  padding: 0 8px;',
            '  border: none;',
            '  border-radius: 7px;',
            '  background: transparent;',
            '  color: inherit;',
            '  font: 500 12px/1 var(--dsw-font-family, system-ui, sans-serif);',
            '  cursor: pointer;',
            '  white-space: nowrap;',
            '  transition: background-color 120ms ease, color 120ms ease, transform 110ms cubic-bezier(0.23, 1, 0.32, 1);',
            '}',
            '@media (hover: hover) and (pointer: fine) {',
            '  .beauty-sel-btn:hover {',
            '    background: color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent);',
            '  }',
            '}',
            '.beauty-sel-btn:active {',
            '  transform: scale(0.95);',
            '}',
            '.beauty-sel-btn[data-code="1"] {',
            '  font-family: var(--ds-font-family-code, ui-monospace, monospace);',
            '}',
            '.beauty-sel-sep {',
            '  width: 1px;',
            '  height: 14px;',
            '  margin: 0 2px;',
            '  background: var(--b-agy-line, rgba(15, 23, 42, 0.1));',
            '}',
            '@media (prefers-reduced-motion: reduce) {',
            '  .beauty-sel-bar, .beauty-sel-pill { animation: none !important; }',
            '  .beauty-sel-btn { transition-duration: 1ms !important; transform: none !important; }',
            '}',
          ].join('\n'),
          'beauty-selection-bar-style',
        );

        let bar = null;
        let glowLayer = null;
        let glowPills = [];
        let glowRaf = 0;
        let currentKey = '';
        let checkTimer = 0;
        let copyTimer = 0;
        let isDragging = false;

        const clearGlow = () => {
          if (glowRaf) {
            cancelAnimationFrame(glowRaf);
            glowRaf = 0;
          }
          doc.documentElement.removeAttribute('data-beautify-selection-glow');
          if (glowLayer && glowLayer.parentNode) glowLayer.remove();
          glowLayer = null;
          glowPills = [];
        };

        /* Merge fragmented inline client rects (code badges, links, spans) on the same visual
           line into one clean, uniform-height rounded band so multi-span selections never break
           into mismatched nested boxes. */
        const mergeLineRects = (rawRects) => {
          const valid = [];
          for (const r of rawRects) {
            if (!r || r.width < 1.5 || r.height < 6) continue;
            valid.push({ left: r.left, right: r.right, top: r.top, bottom: r.bottom });
          }
          if (!valid.length) return [];
          valid.sort((a, b) => (Math.abs(a.top - b.top) > 4 ? a.top - b.top : a.left - b.left));

          const lines = [];
          for (const r of valid) {
            const rh = r.bottom - r.top;
            let merged = false;
            for (let i = lines.length - 1; i >= 0; i -= 1) {
              const line = lines[i];
              const overlap = Math.min(line.bottom, r.bottom) - Math.max(line.top, r.top);
              const minH = Math.min(line.bottom - line.top, rh);
              if (overlap >= minH * 0.45) {
                line.left = Math.min(line.left, r.left);
                line.right = Math.max(line.right, r.right);
                line.top = Math.min(line.top, r.top);
                line.bottom = Math.max(line.bottom, r.bottom);
                merged = true;
                break;
              }
            }
            if (!merged) lines.push({ left: r.left, right: r.right, top: r.top, bottom: r.bottom });
          }
          return lines;
        };

        const paintRoundedGlow = (range) => {
          if (!range) {
            clearGlow();
            return;
          }
          const raw = Array.from(range.getClientRects ? range.getClientRects() : []);
          const lines = mergeLineRects(raw);
          if (!lines.length || lines.length > 64) {
            clearGlow();
            return;
          }

          let isFresh = false;
          if (!glowLayer || !glowLayer.isConnected) {
            glowLayer = doc.createElement('div');
            glowLayer.className = 'beauty-sel-glow-layer';
            glowLayer.setAttribute('data-beautify-owned', '');
            glowLayer.setAttribute('aria-hidden', 'true');
            doc.body.appendChild(glowLayer);
            glowPills = [];
            isFresh = true;
          }

          /* Reuse existing pill DOM nodes in place during drag so selectionchange never
             destroys/recreates nodes or replays entrance animations (zero flicker). */
          for (let i = 0; i < lines.length; i += 1) {
            const r = lines[i];
            let pill = glowPills[i];
            if (!pill) {
              pill = doc.createElement('div');
              pill.className = 'beauty-sel-pill';
              glowLayer.appendChild(pill);
              glowPills.push(pill);
            }
            const x = Math.round(r.left - 3);
            const y = Math.round(r.top - 1);
            const w = Math.max(4, Math.round(r.right - r.left + 6));
            const h = Math.max(12, Math.round(r.bottom - r.top + 2));
            pill.style.display = '';
            pill.style.transform = 'translate3d(' + x + 'px, ' + y + 'px, 0)';
            pill.style.width = w + 'px';
            pill.style.height = h + 'px';
          }
          for (let i = lines.length; i < glowPills.length; i += 1) {
            glowPills[i].style.display = 'none';
          }

          doc.documentElement.setAttribute('data-beautify-selection-glow', '1');
          if (isFresh) {
            if (prefersReducedMotion() || configApi.get('motion', 'balanced') === 'off') {
              glowLayer.setAttribute('data-visible', '1');
            } else {
              requestAnimationFrame(() => {
                if (glowLayer && glowLayer.isConnected) glowLayer.setAttribute('data-visible', '1');
              });
            }
          }
        };

        const scheduleGlowPaint = () => {
          if (glowRaf) return;
          glowRaf = requestAnimationFrame(() => {
            glowRaf = 0;
            const sel = window.getSelection();
            if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
              clearGlow();
              return;
            }
            const anchorEl =
              sel.anchorNode && sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode && sel.anchorNode.parentElement;
            if (
              anchorEl &&
              anchorEl.closest &&
              !anchorEl.closest('[data-beautify-owned], .beauty-sel-bar, [data-composer-card]') &&
              anchorEl.closest('[data-chat-flow], [data-conversation-scroll], [data-textpreview-content], [data-code-preview]')
            ) {
              try {
                paintRoundedGlow(sel.getRangeAt(0));
              } catch (_) {}
            } else {
              clearGlow();
            }
          });
        };

        const hideBarOnly = () => {
          if (copyTimer) {
            clearTimeout(copyTimer);
            copyTimer = 0;
          }
          if (bar && bar.parentNode) bar.remove();
          bar = null;
          currentKey = '';
        };

        const hideBar = () => {
          hideBarOnly();
          clearGlow();
        };

        const insertIntoComposer = (text) => {
          const card = doc.querySelector('[data-composer-card]');
          if (!card) return;
          const editor = card.querySelector('[contenteditable="true"], textarea');
          if (!editor) return;
          editor.focus();
          if (editor.tagName === 'TEXTAREA') {
            const start = editor.selectionStart ?? editor.value.length;
            const end = editor.selectionEnd ?? editor.value.length;
            editor.setRangeText(text, start, end, 'end');
            editor.dispatchEvent(new Event('input', { bubbles: true }));
            return;
          }
          try {
            if (doc.execCommand('insertText', false, text)) return;
          } catch (_) {}
          const sel = window.getSelection();
          if (sel && sel.rangeCount > 0) {
            const r = sel.getRangeAt(0);
            r.deleteContents();
            const node = doc.createTextNode(text);
            r.insertNode(node);
            r.setStartAfter(node);
            r.collapse(true);
            sel.removeAllRanges();
            sel.addRange(r);
          } else {
            editor.textContent = (editor.textContent || '') + text;
          }
          editor.dispatchEvent(new Event('input', { bubbles: true }));
        };

        const formatQuote = (raw) => {
          const clipped = raw.trim().slice(0, 800);
          return clipped
            .split(/\r?\n/)
            .map((l) => '> ' + l)
            .join('\n') + '\n\n';
        };

        const wrapComposerSelection = (editor, before, after) => {
          if (!editor) return;
          if (editor.tagName === 'TEXTAREA') {
            const start = editor.selectionStart ?? 0;
            const end = editor.selectionEnd ?? 0;
            if (end <= start) return;
            const selected = editor.value.slice(start, end);
            const wrapped = before + selected + after;
            editor.focus();
            editor.setRangeText(wrapped, start, end, 'select');
            editor.dispatchEvent(new Event('input', { bubbles: true }));
            return;
          }
          const sel = window.getSelection();
          if (!sel || sel.isCollapsed) return;
          const selected = sel.toString();
          if (!selected) return;
          const wrapped = before + selected + after;
          editor.focus();
          try {
            doc.execCommand('insertText', false, wrapped);
          } catch (_) {}
        };

        const positionBar = (rect) => {
          if (!bar || !rect) return;
          const br = bar.getBoundingClientRect();
          const top = rect.top > br.height + 16 ? rect.top - br.height - 8 : rect.bottom + 8;
          const left = clamp(rect.left + rect.width / 2 - br.width / 2, 12, Math.max(12, window.innerWidth - br.width - 12));
          bar.style.top = Math.round(top) + 'px';
          bar.style.left = Math.round(left) + 'px';
        };

        const showBar = (key, rect, buttons) => {
          if (bar && bar.isConnected && currentKey === key) {
            positionBar(rect);
            return;
          }
          hideBar();
          currentKey = key;
          bar = doc.createElement('div');
          bar.className = 'beauty-sel-bar';
          bar.setAttribute('data-beautify-owned', '');
          bar.setAttribute('role', 'toolbar');
          bar.setAttribute('aria-label', '选中文本快捷操作');

          buttons.forEach((b) => {
            if (b === '|') {
              const sep = doc.createElement('span');
              sep.className = 'beauty-sel-sep';
              bar.appendChild(sep);
              return;
            }
            const btn = doc.createElement('button');
            btn.type = 'button';
            btn.className = 'beauty-sel-btn';
            btn.textContent = b.label;
            if (b.title) btn.title = b.title;
            if (b.code) btn.setAttribute('data-code', '1');
            btn.addEventListener('mousedown', (e) => e.preventDefault());
            btn.addEventListener('click', (e) => {
              e.stopPropagation();
              b.onClick(btn);
            });
            bar.appendChild(btn);
          });

          doc.body.appendChild(bar);
          positionBar(rect);
        };

        const getNativeQuoteBtn = () => {
          const surface = doc.querySelector('[data-text-interaction-surface]:not([aria-hidden="true"])');
          return surface ? surface.querySelector('button') : null;
        };

        const resolveSidebarFile = (anchorEl) => {
          const preview = anchorEl.closest('[class*="_3R73eq_preview"], [data-textpreview-content], [data-code-preview], [class*="_0cITKW_root"], [data-changes-review]');
          if (!preview) return null;
          const root = preview.closest('[class*="_3R73eq_preview"], [class*="_0cITKW_root"]') || preview;
          const pathEl = root.querySelector('[data-textpreview-path], [class*="_0cITKW_path"], [class*="HOHHba_path"]');
          const raw = (pathEl && (pathEl.getAttribute('title') || pathEl.textContent)) || '';
          const clean = raw.trim().replace(/\\/g, '/');
          return clean || '当前文件';
        };

        const formatFileQuote = (fileLabel, raw, isExplain) => {
          const clipped = raw.trim().slice(0, 800);
          const prefix = isExplain ? '请解释 `' + fileLabel + '` 中的这段内容：\n' : '引用 `' + fileLabel + '`：\n';
          if (clipped.includes('\n') || clipped.length > 80) {
            return prefix + '```\n' + clipped + '\n```\n\n';
          }
          return prefix + '> ' + clipped + '\n\n';
        };

        const evaluateSelection = () => {
          if (isDragging) return;

          const active = doc.activeElement;
          if (active && active.tagName === 'TEXTAREA' && active.closest('[data-composer-card]')) {
            const start = active.selectionStart ?? 0;
            const end = active.selectionEnd ?? 0;
            if (end > start) {
              const r = active.getBoundingClientRect();
              showBar(
                'composer-ta:' + start + ':' + end,
                { left: r.left, top: r.top, bottom: r.bottom, width: Math.min(r.width, 280) },
                [
                  { label: 'B', title: '加粗', onClick: () => { wrapComposerSelection(active, '**', '**'); hideBar(); } },
                  { label: '`', title: '行内代码', code: true, onClick: () => { wrapComposerSelection(active, '`', '`'); hideBar(); } },
                  { label: '{}', title: '代码块', code: true, onClick: () => { wrapComposerSelection(active, '\n```\n', '\n```\n'); hideBar(); } },
                  { label: '”', title: '引用', onClick: () => { wrapComposerSelection(active, '> ', ''); hideBar(); } },
                ],
              );
              return;
            }
          }

          const sel = window.getSelection();
          if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
            hideBar();
            return;
          }
          const text = sel.toString().trim();
          if (text.length < 2) {
            hideBar();
            return;
          }

          const range = sel.getRangeAt(0);
          const anchorEl =
            sel.anchorNode && sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode && sel.anchorNode.parentElement;
          if (!anchorEl || !anchorEl.closest) {
            hideBar();
            return;
          }
          if (anchorEl.closest('[data-beautify-owned], .beauty-sel-bar')) return;

          const composerEditor = anchorEl.closest('[data-composer-card] [contenteditable="true"]');
          if (composerEditor) {
            const rect = range.getBoundingClientRect();
            if (rect.width === 0 && rect.height === 0) return;
            showBar('composer:' + text, rect, [
              { label: 'B', title: '加粗', onClick: () => { wrapComposerSelection(composerEditor, '**', '**'); hideBar(); } },
              { label: '`', title: '行内代码', code: true, onClick: () => { wrapComposerSelection(composerEditor, '`', '`'); hideBar(); } },
              { label: '{}', title: '代码块', code: true, onClick: () => { wrapComposerSelection(composerEditor, '\n```\n', '\n```\n'); hideBar(); } },
              { label: '”', title: '引用', onClick: () => { wrapComposerSelection(composerEditor, '> ', ''); hideBar(); } },
            ]);
            return;
          }

          const inChat = anchorEl.closest('[data-chat-flow], [data-conversation-scroll]');
          if (inChat && !anchorEl.closest('[data-composer-card]')) {
            const rect = range.getBoundingClientRect();
            if (rect.width === 0 && rect.height === 0) return;
            showBar('chat:' + text, rect, [
              {
                label: '引用',
                onClick: () => {
                  const nativeBtn = getNativeQuoteBtn();
                  if (nativeBtn) nativeBtn.click();
                  else insertIntoComposer(formatQuote(text));
                  hideBar();
                },
              },
              {
                label: '复制',
                onClick: (btn) => {
                  const done = () => {
                    btn.textContent = '已复制';
                    copyTimer = setTimeout(hideBar, 650);
                  };
                  if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(text).then(done, done);
                  } else {
                    try { doc.execCommand('copy'); } catch (_) {}
                    done();
                  }
                },
              },
              '|',
              {
                label: '解释',
                onClick: () => {
                  insertIntoComposer('请解释一下这段内容：\n' + formatQuote(text));
                  hideBar();
                },
              },
            ]);
            paintRoundedGlow(range);
            return;
          }

          const sidebarFile = resolveSidebarFile(anchorEl);
          if (sidebarFile) {
            const rect = range.getBoundingClientRect();
            if (rect.width === 0 && rect.height === 0) return;
            showBar('file:' + sidebarFile + ':' + text, rect, [
              {
                label: '引用',
                onClick: () => {
                  insertIntoComposer(formatFileQuote(sidebarFile, text, false));
                  hideBar();
                },
              },
              {
                label: '复制',
                onClick: (btn) => {
                  const done = () => {
                    btn.textContent = '已复制';
                    copyTimer = setTimeout(hideBar, 650);
                  };
                  if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(text).then(done, done);
                  } else {
                    try { doc.execCommand('copy'); } catch (_) {}
                    done();
                  }
                },
              },
              '|',
              {
                label: '解释',
                onClick: () => {
                  insertIntoComposer(formatFileQuote(sidebarFile, text, true));
                  hideBar();
                },
              },
            ]);
            paintRoundedGlow(range);
            return;
          }

          hideBar();
        };

        const scheduleEval = () => {
          if (isDragging) return;
          if (checkTimer) clearTimeout(checkTimer);
          checkTimer = setTimeout(() => {
            checkTimer = 0;
            evaluateSelection();
          }, 60);
        };

        env.on(
          doc,
          'pointerdown',
          (e) => {
            if (bar && e.target && bar.contains(e.target)) return;
            isDragging = true;
            hideBar();
          },
          true,
        );
        env.on(
          doc,
          'pointerup',
          () => {
            isDragging = false;
            scheduleEval();
          },
          true,
        );
        env.on(doc, 'keyup', scheduleEval, true);
        env.on(
          doc,
          'selectionchange',
          () => {
            const sel = window.getSelection();
            if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
              clearGlow();
              if (bar) {
                const active = doc.activeElement;
                if (active && active.tagName === 'TEXTAREA' && active.closest('[data-composer-card]')) {
                  if ((active.selectionEnd ?? 0) <= (active.selectionStart ?? 0)) hideBar();
                  return;
                }
                hideBar();
              }
              return;
            }
            scheduleGlowPaint();
          },
          true,
        );
        /* On scroll, the toolbar always closes (repositioning a floating menu while the
           page moves underneath it is distracting), but the rounded selection highlight
           should keep tracking the real text instead of being hidden, or left stuck at its
           pre-scroll position until something else corrects it later. Recomputing the glow
           from the live Range on an rAF-throttled scroll handler keeps it correctly anchored
           while the container scrolls. */
        let scrollGlowRaf = 0;
        const onScroll = () => {
          hideBarOnly();
          const sel = window.getSelection();
          if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
            clearGlow();
            return;
          }
          if (scrollGlowRaf) return;
          scrollGlowRaf = requestAnimationFrame(() => {
            scrollGlowRaf = 0;
            const sel2 = window.getSelection();
            if (!sel2 || sel2.isCollapsed || sel2.rangeCount === 0) {
              clearGlow();
              return;
            }
            try {
              paintRoundedGlow(sel2.getRangeAt(0));
            } catch (_) {
              clearGlow();
            }
          });
        };
        env.on(doc, 'scroll', onScroll, true);
        env.on(
          doc,
          'keydown',
          (e) => {
            if (e.key === 'Escape' && bar) hideBar();
          },
          true,
        );

        env.dispose(() => {
          if (checkTimer) clearTimeout(checkTimer);
          if (scrollGlowRaf) cancelAnimationFrame(scrollGlowRaf);
          hideBar();
        });
      },
    };

/* features/chat/perf-boost.js — Offscreen content-visibility, session load shedding & GPU-only sidebar/rightbar motion */
    const perfBoost = {
      id: 'perf-boost',
      title: '对话与侧栏性能优化',
      defaultOn: true,
      setup(env) {
        const doc = document;
        const root = doc.documentElement;
        root.setAttribute('data-beautify-perf', '1');
        env.dispose(() => {
          root.removeAttribute('data-beautify-perf');
          root.removeAttribute('data-beauty-switching');
          root.style.removeProperty('--beauty-rb-lock-w');
          window.__dshBeautifySwitching = false;
        });

        env.style(
          [
            'html[data-beautify-perf="1"] [data-chat-flow] > [class*="V4vHZW_flowItem"] {',
            '  contain: style;',
            '}',
            'html[data-beautify-perf="1"] [data-chat-flow] > [class*="V4vHZW_flowItem"]:not(:nth-last-child(-n+16)):not(:hover):not(:focus-within) {',
            '  content-visibility: auto;',
            '  contain-intrinsic-size: auto 72px;',
            '}',
            'html[data-beautify-perf="1"] [data-textpreview-plain] > [data-textpreview-page]:not(:first-child) {',
            '  content-visibility: auto;',
            '  contain-intrinsic-size: auto 600px;',
            '}',
            'html[data-beautify-perf="1"] [data-code-preview] [class*="_line_"] {',
            '  contain: style;',
            '}',
            'html[data-beautify-perf="1"] [data-code-preview] [class*="_line_"]:nth-child(n+80) {',
            '  content-visibility: auto;',
            '  contain-intrinsic-size: auto 20px;',
            '}',
            /* Keep smooth drawer animation on sidebar/rightbar open & close with --ease-drawer,
               while locking closing rightbar inner width (zero code/text reflow!) and shedding
               expensive blur/shadows during the transition so closing is even smoother than native. */
            'html[data-beautify-perf="1"] [class*="mP3x-q_frame"][data-animating] {',
            '  transition: grid-template-columns var(--b-dur-drawer, 210ms) cubic-bezier(0.32, 0.72, 0, 1) !important;',
            '}',
            'html[data-beautify-perf="1"] [class*="mP3x-q_frame"][data-animating] [class*="mP3x-q_handle"] {',
            '  transition: left var(--b-dur-drawer, 210ms) cubic-bezier(0.32, 0.72, 0, 1) !important;',
            '}',
            'html[data-beautify-perf="1"] [class*="mP3x-q_frame"][data-animating] [class*="mP3x-q_centerCol"],',
            'html[data-beautify-perf="1"] [class*="mP3x-q_frame"][data-animating] [class*="mP3x-q_rightbarCol"],',
            'html[data-beautify-perf="1"] [class*="mP3x-q_frame"][data-animating] [class*="mP3x-q_sidebarCol"] {',
            '  contain: layout style !important;',
            '  overflow: hidden !important;',
            '}',
            'html[data-beautify-perf="1"] [class*="mP3x-q_frame"][data-animating][data-rightbar-collapsed] [class*="mP3x-q_rightbarCol"] > * {',
            '  min-width: var(--beauty-rb-lock-w, 420px) !important;',
            '  contain: layout style paint !important;',
            '  pointer-events: none !important;',
            '  opacity: 0 !important;',
            '  transition: opacity 110ms cubic-bezier(0.23, 1, 0.32, 1) !important;',
            '}',
            'html[data-beautify-perf="1"] [class*="mP3x-q_frame"][data-animating] [data-composer-card],',
            'html[data-beautify-perf="1"] [class*="mP3x-q_frame"][data-animating] [data-beauty-surface="1"] {',
            '  -webkit-backdrop-filter: none !important;',
            '  backdrop-filter: none !important;',
            '}',
            'html[data-beautify-perf="1"] [class*="mP3x-q_frame"][data-animating] .beauty-prism-glint-layer {',
            '  display: none !important;',
            '}',
            'html[data-beautify-perf="1"] [class*="mP3x-q_frame"][data-sidebar-drawer] [class*="mP3x-q_sidebarCol"],',
            'html[data-beautify-perf="1"] [class*="mP3x-q_frame"][data-sidebar-drawer][data-sidebar-collapsed] [class*="mP3x-q_sidebarCol"] {',
            '  transition-duration: var(--b-dur-drawer, 245ms) !important;',
            '  transition-timing-function: cubic-bezier(0.32, 0.72, 0, 1) !important;',
            '}',
            'html[data-beautify-perf="1"][data-beauty-switching="1"] [data-terminal][data-running]::after {',
            '  animation-play-state: paused !important;',
            '}',
            'html[data-beautify-perf="1"][data-beauty-switching="1"] .beauty-prism-sheen {',
            '  opacity: 0 !important;',
            '}',
            'html[data-beautify-perf="1"][data-beauty-switching="1"] [data-composer-card] {',
            '  -webkit-backdrop-filter: none !important;',
            '  backdrop-filter: none !important;',
            '}',
            '@media (prefers-reduced-motion: reduce) {',
            '  html[data-beautify-perf="1"] [class*="mP3x-q_frame"] * { animation: none !important; }',
            '}',
          ].join('\n'),
          'beauty-perf-boost-style',
        );

        let lastSession = '';
        let switchTimer = 0;
        let lastRightCollapsed = null;
        let lastLeftCollapsed = null;

        const markSwitching = (ms = 220) => {
          root.setAttribute('data-beauty-switching', '1');
          window.__dshBeautifySwitching = true;
          if (switchTimer) clearTimeout(switchTimer);
          switchTimer = setTimeout(() => {
            switchTimer = 0;
            root.removeAttribute('data-beauty-switching');
            window.__dshBeautifySwitching = false;
            try { window.dispatchEvent(new Event('dsh-beautify-switch-end')); } catch (_) {}
          }, ms);
        };

        const animatePane = (el, fromX, dur) => {
          if (!el || !el.isConnected || typeof el.animate !== 'function') return;
          if (prefersReducedMotion() || configApi.get('motion', 'balanced') === 'off') return;
          if (el.__beautyPaneAnim) {
            try { el.__beautyPaneAnim.cancel(); } catch (_) {}
          }
          const anim = el.animate(
            [
              { opacity: 0.01, transform: 'translate3d(' + fromX + 'px, 0, 0)' },
              { opacity: 1, transform: 'translate3d(0, 0, 0)' },
            ],
            { duration: dur, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' },
          );
          el.__beautyPaneAnim = anim;
          anim.onfinish = () => { if (el.__beautyPaneAnim === anim) el.__beautyPaneAnim = null; };
          anim.oncancel = () => { if (el.__beautyPaneAnim === anim) el.__beautyPaneAnim = null; };
        };

        const getDrawerDur = () => {
          const raw = getComputedStyle(root).getPropertyValue('--b-dur-drawer');
          return Math.max(120, Math.round(parseFloat(raw) || 210));
        };

        const mo = new MutationObserver((records) => {
          for (const r of records) {
            const target = r.target;
            if (!target || target.nodeType !== 1) continue;
            if (r.attributeName === 'data-conversation-session') {
              const sess = target.getAttribute('data-conversation-session') || '';
              if (sess && sess !== lastSession) {
                lastSession = sess;
                markSwitching(180);
                break;
              }
            } else if (r.attributeName === 'data-rightbar-collapsed') {
              const collapsed = target.hasAttribute('data-rightbar-collapsed');
              if (lastRightCollapsed !== null && collapsed !== lastRightCollapsed) {
                const dur = getDrawerDur();
                const rightCol = target.querySelector('[class*="mP3x-q_rightbarCol"]');
                if (collapsed && rightCol) {
                  const lockW = Math.round(rightCol.getBoundingClientRect().width);
                  if (lockW > 120) root.style.setProperty('--beauty-rb-lock-w', lockW + 'px');
                }
                markSwitching(dur + 40);
                if (!collapsed && rightCol) {
                  requestAnimationFrame(() => animatePane(rightCol, 16, dur));
                }
              }
              lastRightCollapsed = collapsed;
            } else if (r.attributeName === 'data-sidebar-collapsed') {
              const collapsed = target.hasAttribute('data-sidebar-collapsed');
              if (lastLeftCollapsed !== null && collapsed !== lastLeftCollapsed && !target.hasAttribute('data-sidebar-drawer')) {
                const dur = getDrawerDur();
                markSwitching(dur + 40);
                if (!collapsed) {
                  const leftCol = target.querySelector('[class*="mP3x-q_sidebarCol"]');
                  requestAnimationFrame(() => animatePane(leftCol, -16, dur));
                }
              }
              lastLeftCollapsed = collapsed;
            }
          }
        });

        const frame = doc.querySelector('[class*="mP3x-q_frame"]');
        if (frame) {
          lastRightCollapsed = frame.hasAttribute('data-rightbar-collapsed');
          lastLeftCollapsed = frame.hasAttribute('data-sidebar-collapsed');
        }

        if (doc.body) {
          mo.observe(doc.body, {
            attributes: true,
            subtree: true,
            attributeFilter: ['data-conversation-session', 'data-rightbar-collapsed', 'data-sidebar-collapsed'],
          });
        }

        env.dispose(() => {
          mo.disconnect();
          if (switchTimer) clearTimeout(switchTimer);
        });
      },
    };

/* features/chat/thought-veil.js — Neutral editorial veil & hairline rail for reasoning blocks */
    const thoughtVeil = {
      id: 'thought-veil',
      title: '思考块样式',
      defaultOn: true,
      setup(env) {
        const doc = document;
        doc.documentElement.setAttribute('data-beautify-thought-veil', '1');
        env.dispose(() => doc.documentElement.removeAttribute('data-beautify-thought-veil'));

        env.style(
          [
            '@keyframes beauty-veil-in {',
            '  from { opacity: 0; transform: translate3d(0, -4px, 0); }',
            '  to   { opacity: 1; transform: translate3d(0, 0, 0); }',
            '}',
            '@keyframes beauty-think-pulse {',
            '  0%, 100% { opacity: 0.55; }',
            '  50%      { opacity: 1; }',
            '}',
            'html[data-beautify-thought-veil="1"] [data-variant="think"] [class*="_row"] {',
            '  border-radius: 8px;',
            '  padding: 1px 8px;',
            '  margin: 0 -8px;',
            '  transition: background-color 150ms ease, color 150ms ease, transform 130ms cubic-bezier(0.23, 1, 0.32, 1);',
            '}',
            '@media (hover: hover) and (pointer: fine) {',
            '  html[data-beautify-thought-veil="1"] [data-variant="think"] [class*="_row"]:hover {',
            '    background: color-mix(in srgb, var(--dsw-alias-label-primary) 4.2%, transparent);',
            '  }',
            '}',
            'html[data-beautify-thought-veil="1"] [data-variant="think"] [class*="_row"]:active {',
            '  transform: scale(0.993);',
            '}',
            'html[data-beautify-thought-veil="1"] [data-variant="think"] [class*="_leading"] svg {',
            '  transition: transform 200ms cubic-bezier(0.23, 1, 0.32, 1), opacity 160ms ease;',
            '}',
            'html[data-beautify-thought-veil="1"] [data-variant="think"][data-state="running"] [class*="_leading"] {',
            '  color: var(--dsw-alias-label-secondary);',
            '  animation: beauty-think-pulse 1.8s ease-in-out infinite;',
            '}',
            'html[data-beautify-thought-veil="1"] [data-variant="think"][data-expanded] [class*="_thinkBody"] {',
            '  border-left: 1.5px solid color-mix(in srgb, var(--dsw-alias-label-primary) 16%, transparent);',
            '  background: color-mix(in srgb, var(--dsw-alias-label-primary) 2.4%, transparent);',
            '  border-radius: 0 10px 10px 0;',
            '  margin: 4px 0 6px 7px;',
            '  padding: 9px 14px;',
            '  transition: border-color 180ms ease;',
            '}',
            'html[data-beautify-thought-veil="1"]:not([data-beautify-workflow="1"]) [data-variant="think"][data-expanded] [class*="_thinkBody"] {',
            '  animation: beauty-veil-in calc(var(--b-dur-fade, 140ms) * 1.35) cubic-bezier(0.23, 1, 0.32, 1) both;',
            '}',
            'html[data-beautify-thought-veil="1"] body[data-ds-dark-theme] [data-variant="think"][data-expanded] [class*="_thinkBody"] {',
            '  border-left-color: rgba(255, 255, 255, 0.16);',
            '  background: rgba(255, 255, 255, 0.028);',
            '}',
            'html[data-beautify-thought-veil="1"] [data-variant="think"][data-state="running"][data-expanded] [class*="_thinkBody"] {',
            '  border-left-color: color-mix(in srgb, var(--dsw-alias-label-primary) 28%, transparent);',
            '}',
            'html[data-beautify-thought-veil="1"] body[data-ds-dark-theme] [data-variant="think"][data-state="running"][data-expanded] [class*="_thinkBody"] {',
            '  border-left-color: rgba(255, 255, 255, 0.28);',
            '}',
            '@media (prefers-reduced-motion: reduce) {',
            '  html[data-beautify-thought-veil="1"] [data-variant="think"][data-state="running"] [class*="_leading"] {',
            '    animation: none !important;',
            '  }',
            '  html[data-beautify-thought-veil="1"] [data-variant="think"][data-expanded] [class*="_thinkBody"] {',
            '    animation: beauty-veil-in 1ms ease both !important;',
            '    transform: none !important;',
            '  }',
            '}',
          ].join('\n'),
          'beauty-thought-veil-style',
        );
      },
    };

/* features/chat/message-enter.js — Smooth GPU entrance for newly appended chat items */
    const messageEnter = {
      id: 'message-enter',
      title: '新消息入场',
      defaultOn: true,
      setup(env) {
        const doc = document;
        doc.documentElement.setAttribute('data-beautify-msg-enter', '1');
        env.dispose(() => {
          doc.documentElement.removeAttribute('data-beautify-msg-enter');
          for (const el of doc.querySelectorAll('[data-beauty-enter]')) {
            el.removeAttribute('data-beauty-enter');
          }
        });

        env.style(
          [
            '@keyframes beauty-msg-in {',
            '  from { opacity: 0; transform: translate3d(0, 6px, 0); }',
            '  to   { opacity: 1; transform: translate3d(0, 0, 0); }',
            '}',
            'html[data-beautify-msg-enter="1"] [class*="_flowItem"][data-beauty-enter="1"] {',
            '  animation: beauty-msg-in calc(var(--b-dur-fade, 140ms) * 1.45) cubic-bezier(0.23, 1, 0.32, 1) both;',
            '  will-change: transform, opacity;',
            '}',
            '@media (prefers-reduced-motion: reduce) {',
            '  html[data-beautify-msg-enter="1"] [class*="_flowItem"][data-beauty-enter="1"] {',
            '    animation: beauty-msg-in 120ms ease both;',
            '    transform: none !important;',
            '  }',
            '}',
          ].join('\n'),
          'beauty-message-enter-style',
        );

        let suppressUntil = Date.now() + 600;
        let lastSession = '';

        const animateItem = (el) => {
          if (!el || el.nodeType !== 1) return;
          if (configApi.get('motion', 'balanced') === 'off') return;
          if (el.hasAttribute('hidden') || el.hasAttribute('data-turn-process-hidden')) return;
          if (el.hasAttribute('data-beauty-enter')) return;
          el.setAttribute('data-beauty-enter', '1');
          const clear = () => el.removeAttribute('data-beauty-enter');
          el.addEventListener('animationend', clear, { once: true });
          setTimeout(clear, 320);
        };

        const mo = new MutationObserver((records) => {
          const sessEl = doc.querySelector('[data-conversation-session]');
          const sess = sessEl ? sessEl.getAttribute('data-conversation-session') || '' : '';
          if (sess !== lastSession) {
            lastSession = sess;
            suppressUntil = Date.now() + 500;
            return;
          }
          if (Date.now() < suppressUntil) return;

          for (const r of records) {
            const target = r.target;
            if (!target || !target.closest) continue;
            if (!target.closest('[data-conversation-scroll], [class*="_column"], [data-slot="conversation.chat.flow"]')) continue;
            for (const n of r.addedNodes) {
              if (n.nodeType !== 1) continue;
              if (n.matches && n.matches('[class*="_flowItem"]')) {
                animateItem(n);
              }
            }
          }
        });

        mo.observe(doc.body, { childList: true, subtree: true });
        env.dispose(() => mo.disconnect());
      },
    };

/* features/chat/scroll-fade.js — Non-masking top/bottom edge scrims for live chat scrollport */
    const scrollFade = {
      id: 'scroll-fade',
      title: '消息区边缘渐隐',
      defaultOn: true,
      setup(env) {
        const doc = document;
        doc.documentElement.setAttribute('data-beautify-scroll-fade', '1');

        env.style(
          [
            '.beauty-scroll-scrim-top,',
            '.beauty-scroll-scrim-bottom {',
            '  position: absolute;',
            '  left: 0;',
            '  right: 14px;',
            '  pointer-events: none;',
            '  z-index: 4;',
            '  opacity: 0;',
            '  transition: opacity 160ms ease;',
            '  will-change: opacity;',
            '}',
            '.beauty-scroll-scrim-top {',
            '  top: 0;',
            '  height: 24px;',
            '  background: linear-gradient(to bottom, var(--dsw-alias-bg-base, #f8fafc), transparent);',
            '}',
            '.beauty-scroll-scrim-bottom {',
            '  bottom: 0;',
            '  height: 32px;',
            '  background: linear-gradient(to top, var(--dsw-alias-bg-base, #f8fafc), transparent);',
            '}',
            '.beauty-scroll-scrim-top[data-on="1"],',
            '.beauty-scroll-scrim-bottom[data-on="1"] {',
            '  opacity: 1;',
            '}',
            '@media (prefers-reduced-motion: reduce) {',
            '  .beauty-scroll-scrim-top, .beauty-scroll-scrim-bottom { transition-duration: 1ms !important; }',
            '}',
          ].join('\n'),
          'beauty-scroll-fade-style',
        );

        const bound = new WeakMap();
        let activeScroller = null;

        const update = (el) => {
          const pair = bound.get(el);
          if (!pair || !el.isConnected) return;
          const top = el.scrollTop > 8;
          const bottom = el.scrollHeight - el.scrollTop - el.clientHeight > 8;
          pair.top.setAttribute('data-on', top ? '1' : '0');
          pair.bottom.setAttribute('data-on', bottom ? '1' : '0');
        };

        let deferredScrollFade = false;
        const ro = typeof ResizeObserver === 'function'
          ? new ResizeObserver((entries) => {
              if (window.__dshBeautifySwitching) {
                deferredScrollFade = true;
                return;
              }
              for (const entry of entries) update(entry.target);
            })
          : null;
        env.on(window, 'dsh-beautify-switch-end', () => {
          if (deferredScrollFade && activeScroller && activeScroller.isConnected) {
            deferredScrollFade = false;
            update(activeScroller);
          }
        });

        const scan = () => {
          if (activeScroller && activeScroller.isConnected && bound.has(activeScroller)) return;
          const targets = doc.querySelectorAll('[data-conversation-scroll], [class*="V4vHZW_scroll"]:not([data-conversation-scroll] *)');
          for (const el of targets) {
            if (!bound.has(el)) {
              const host =
                el.closest('[class*="an3WzG_body"], [class*="V4vHZW_root"], [class*="V4vHZW_frame"]') ||
                el.parentElement;
              if (!host) continue;
              const topScrim = doc.createElement('div');
              topScrim.className = 'beauty-scroll-scrim-top';
              topScrim.setAttribute('data-beautify-owned', '');
              topScrim.setAttribute('aria-hidden', 'true');
              const bottomScrim = doc.createElement('div');
              bottomScrim.className = 'beauty-scroll-scrim-bottom';
              bottomScrim.setAttribute('data-beautify-owned', '');
              bottomScrim.setAttribute('aria-hidden', 'true');
              host.appendChild(topScrim);
              host.appendChild(bottomScrim);
              bound.set(el, { top: topScrim, bottom: bottomScrim });
              env.on(el, 'scroll', () => update(el), { passive: true });
              if (ro) ro.observe(el);
            }
            activeScroller = el;
            update(el);
          }
        };

        let rafId = 0;
        const scanSoon = () => {
          if (activeScroller && activeScroller.isConnected && bound.has(activeScroller)) return;
          if (rafId) return;
          rafId = raf(() => {
            rafId = 0;
            scan();
          });
        };

        const mo = new MutationObserver(scanSoon);
        mo.observe(doc.body, { childList: true, subtree: true });
        scan();

        env.dispose(() => {
          doc.documentElement.removeAttribute('data-beautify-scroll-fade');
          mo.disconnect();
          if (ro) ro.disconnect();
          if (rafId) cancelRaf(rafId);
          for (const el of doc.querySelectorAll('.beauty-scroll-scrim-top, .beauty-scroll-scrim-bottom')) {
            el.remove();
          }
        });
      },
    };

/* features/chat/scroll-nav.js — Smooth ease-out scroll for To-Bottom & Turn Navigator + arrival highlight */
    const scrollNav = {
      id: 'scroll-nav',
      title: '平滑滚底与对话导航动效',
      defaultOn: true,
      setup(env) {
        const doc = document;
        doc.documentElement.setAttribute('data-beautify-scroll-nav', '1');
        env.dispose(() => doc.documentElement.removeAttribute('data-beautify-scroll-nav'));

        env.style(
          [
            '@keyframes beauty-to-bottom-in {',
            '  from { opacity: 0; transform: translate3d(0, 8px, 0) scale(0.95); }',
            '  to   { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }',
            '}',
            '@keyframes beauty-nav-preview-in {',
            '  from { opacity: 0; transform: translate3d(6px, 0, 0) scale(0.97); }',
            '  to   { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }',
            '}',
            '@keyframes beauty-turn-arrive {',
            '  0%   { background-color: color-mix(in srgb, var(--b-accent, #4f8dff) 10%, transparent); }',
            '  100% { background-color: transparent; }',
            '}',
            'html[data-beautify-scroll-nav="1"] button[class*="V4vHZW_toBottom"] {',
            '  border: 1px solid var(--b-agy-line, rgba(15, 23, 42, 0.1)) !important;',
            '  animation: beauty-to-bottom-in calc(var(--b-dur-fade, 140ms) * 1.35) cubic-bezier(0.23, 1, 0.32, 1) both;',
            '  transition: background-color 140ms ease, border-color 140ms ease, transform 140ms cubic-bezier(0.23, 1, 0.32, 1), box-shadow 140ms ease !important;',
            '}',
            '@media (hover: hover) and (pointer: fine) {',
            '  html[data-beautify-scroll-nav="1"] button[class*="V4vHZW_toBottom"]:hover {',
            '    transform: translate3d(0, -1px, 0);',
            '    border-color: var(--b-agy-line-strong, rgba(15, 23, 42, 0.18)) !important;',
            '  }',
            '}',
            'html[data-beautify-scroll-nav="1"] button[class*="V4vHZW_toBottom"]:active {',
            '  transform: scale(0.92);',
            '}',
            'html[data-beautify-scroll-nav="1"] button[class*="V4vHZW_toBottom"]:focus-visible {',
            '  outline: 2px solid var(--b-accent, #4f8dff);',
            '  outline-offset: 2px;',
            '}',
            'html[data-beautify-scroll-nav="1"] [class*="SNx2jG_mark"]::before {',
            '  transition: background-color 150ms ease, width 160ms cubic-bezier(0.23, 1, 0.32, 1), transform 160ms cubic-bezier(0.23, 1, 0.32, 1), opacity 140ms ease !important;',
            '}',
            'html[data-beautify-scroll-nav="1"] [class*="SNx2jG_mark"]:active::before {',
            '  transform: scaleX(0.85);',
            '}',
            'html[data-beautify-scroll-nav="1"] [class*="SNx2jG_preview"] {',
            '  border-radius: 12px !important;',
            '  border: 1px solid var(--b-agy-line, rgba(15, 23, 42, 0.1)) !important;',
            '  animation: beauty-nav-preview-in 150ms cubic-bezier(0.23, 1, 0.32, 1) both;',
            '}',
            'html[data-beautify-scroll-nav="1"] [data-beauty-turn-arrive="1"] {',
            '  border-radius: 10px;',
            '  animation: beauty-turn-arrive 520ms cubic-bezier(0.23, 1, 0.32, 1) both;',
            '}',
            '@media (prefers-reduced-motion: reduce) {',
            '  html[data-beautify-scroll-nav="1"] button[class*="V4vHZW_toBottom"],',
            '  html[data-beautify-scroll-nav="1"] [class*="SNx2jG_preview"],',
            '  html[data-beautify-scroll-nav="1"] [data-beauty-turn-arrive="1"] {',
            '    animation: none !important;',
            '  }',
            '  html[data-beautify-scroll-nav="1"] button[class*="V4vHZW_toBottom"],',
            '  html[data-beautify-scroll-nav="1"] [class*="SNx2jG_mark"]::before {',
            '    transition-duration: 1ms !important;',
            '  }',
            '}',
          ].join('\n'),
          'beauty-scroll-nav-style',
        );

        let activeScroll = null;
        const arriveTimers = new Set();

        const cancelActiveScroll = () => {
          if (activeScroll) {
            activeScroll.cancel();
            activeScroll = null;
          }
        };

        const getMotionFactor = () => {
          if (prefersReducedMotion() || configApi.get('motion', 'balanced') === 'off') return 0;
          const raw = getComputedStyle(doc.documentElement).getPropertyValue('--b-dur-fade');
          const fade = parseFloat(raw) || 140;
          return Math.max(0.65, Math.min(1.5, fade / 140));
        };

        const smoothScrollTo = (scroller, getTargetTop, onDone, onInterrupt) => {
          cancelActiveScroll();
          const factor = getMotionFactor();
          if (factor === 0) {
            onDone?.();
            return;
          }

          const startTop = scroller.scrollTop;
          const dist = Math.abs(getTargetTop() - startTop);
          const duration = Math.round(Math.max(220, Math.min(480, 210 + Math.sqrt(dist) * 5.2)) * factor);
          const startTime = performance.now();
          let rafId = 0;
          let finished = false;

          const INTERRUPT_KEYS = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ']);
          const onUserInterrupt = () => {
            if (finished) return;
            cleanup();
            onInterrupt?.();
          };
          const onKeyInterrupt = (e) => {
            if (INTERRUPT_KEYS.has(e.key)) onUserInterrupt();
          };

          const cleanup = () => {
            finished = true;
            if (rafId) cancelAnimationFrame(rafId);
            scroller.removeEventListener('wheel', onUserInterrupt);
            scroller.removeEventListener('touchstart', onUserInterrupt);
            scroller.removeEventListener('pointerdown', onUserInterrupt);
            window.removeEventListener('keydown', onKeyInterrupt);
            if (activeScroll && activeScroll.cancel === cancel) activeScroll = null;
          };

          const cancel = () => {
            if (!finished) cleanup();
          };
          activeScroll = { cancel };

          scroller.addEventListener('wheel', onUserInterrupt, { passive: true });
          scroller.addEventListener('touchstart', onUserInterrupt, { passive: true });
          scroller.addEventListener('pointerdown', onUserInterrupt, { passive: true });
          window.addEventListener('keydown', onKeyInterrupt, { passive: true });

          const step = (now) => {
            if (finished) return;
            const elapsed = now - startTime;
            const t = Math.min(1, elapsed / duration);
            const ease = 1 - Math.pow(1 - t, 3.6);
            const target = getTargetTop();
            scroller.scrollTop = startTop + (target - startTop) * ease;
            if (t < 1) {
              rafId = requestAnimationFrame(step);
            } else {
              cleanup();
              scroller.scrollTop = getTargetTop();
              onDone?.();
            }
          };

          rafId = requestAnimationFrame(step);
        };

        const pulseArrival = (row) => {
          if (!row || !row.isConnected) return;
          row.removeAttribute('data-beauty-turn-arrive');
          void row.offsetWidth;
          row.setAttribute('data-beauty-turn-arrive', '1');
          const t = setTimeout(() => {
            arriveTimers.delete(t);
            if (row.isConnected) row.removeAttribute('data-beauty-turn-arrive');
          }, 560);
          arriveTimers.add(t);
        };

        const findScroller = (el) =>
          doc.querySelector('[data-conversation-scroll]') ||
          (el && el.closest && el.closest('[class*="V4vHZW_frame"]')?.querySelector('[class*="V4vHZW_scroll"]')) ||
          null;

        const resolveTurnRow = (scroller, mark) => {
          if (!scroller || !mark) return null;
          const rows = scroller.querySelectorAll('[data-chat-turn]:not([hidden]):not([hidden] *)');
          const firstByTurn = new Map();
          for (const r of rows) {
            const turn = Number(r.getAttribute('data-chat-turn'));
            if (Number.isSafeInteger(turn) && !firstByTurn.has(turn)) firstByTurn.set(turn, r);
          }
          const m = (mark.getAttribute('aria-label') || '').match(/\d+/);
          if (m && firstByTurn.has(Number(m[0]))) return firstByTurn.get(Number(m[0]));

          const marksWrap = mark.closest('[class*="SNx2jG_marks"]');
          if (!marksWrap || !marksWrap.querySelector('[class*="SNx2jG_markUnloaded"]')) {
            const idx = Number(mark.getAttribute('data-index'));
            const orderedTurns = Array.from(firstByTurn.keys());
            if (Number.isSafeInteger(idx) && idx >= 0 && idx < orderedTurns.length) {
              return firstByTurn.get(orderedTurns[idx]);
            }
          }
          return null;
        };

        env.on(
          doc,
          'click',
          (e) => {
            if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            if (getMotionFactor() === 0) return;

            const toBottom = e.target && e.target.closest ? e.target.closest('button[class*="V4vHZW_toBottom"]') : null;
            if (toBottom) {
              if (toBottom.__beautyPassThrough) return;
              const scroller = findScroller(toBottom);
              if (!scroller) return;
              const getFloor = () => Math.max(0, scroller.scrollHeight - scroller.clientHeight);
              if (getFloor() - scroller.scrollTop < 8) return;

              e.preventDefault();
              e.stopImmediatePropagation();
              e.stopPropagation();

              toBottom.style.pointerEvents = 'none';
              const btnAnim =
                typeof toBottom.animate === 'function'
                  ? toBottom.animate(
                      [
                        { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' },
                        { opacity: 0, transform: 'translate3d(0, 8px, 0) scale(0.88)' },
                      ],
                      { duration: 150, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'forwards' },
                    )
                  : null;

              smoothScrollTo(
                scroller,
                getFloor,
                () => {
                  if (!toBottom.isConnected) return;
                  toBottom.__beautyPassThrough = true;
                  try {
                    toBottom.click();
                  } finally {
                    toBottom.__beautyPassThrough = false;
                  }
                },
                () => {
                  if (btnAnim) {
                    try {
                      btnAnim.cancel();
                    } catch (_) {}
                  }
                  if (toBottom.isConnected) toBottom.style.pointerEvents = '';
                },
              );
              return;
            }

            const mark = e.target && e.target.closest ? e.target.closest('button[class*="SNx2jG_mark"]') : null;
            if (mark) {
              if (mark.__beautyPassThrough) return;
              const scroller = findScroller(mark);
              if (!scroller) return;

              if (mark.className.includes('SNx2jG_markUnloaded')) {
                const start = performance.now();
                const watch = () => {
                  if (!mark.isConnected || performance.now() - start > 2000) return;
                  if (mark.getAttribute('aria-busy') === 'true') {
                    requestAnimationFrame(watch);
                    return;
                  }
                  pulseArrival(resolveTurnRow(scroller, mark));
                };
                requestAnimationFrame(watch);
                return;
              }

              const targetRow = resolveTurnRow(scroller, mark);
              if (!targetRow) return;

              const getTargetTop = () => {
                const floor = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
                const relTop = targetRow.getBoundingClientRect().top - scroller.getBoundingClientRect().top;
                return Math.max(0, Math.min(floor, scroller.scrollTop + relTop - 24));
              };

              if (Math.abs(getTargetTop() - scroller.scrollTop) < 8) {
                pulseArrival(targetRow);
                return;
              }

              e.preventDefault();
              e.stopImmediatePropagation();
              e.stopPropagation();

              smoothScrollTo(scroller, getTargetTop, () => {
                if (mark.isConnected) {
                  mark.__beautyPassThrough = true;
                  try {
                    mark.click();
                  } finally {
                    mark.__beautyPassThrough = false;
                  }
                }
                pulseArrival(targetRow);
              });
            }
          },
          true,
        );

        env.dispose(() => {
          cancelActiveScroll();
          for (const t of arriveTimers) clearTimeout(t);
          arriveTimers.clear();
          for (const el of doc.querySelectorAll('[data-beauty-turn-arrive]')) {
            el.removeAttribute('data-beauty-turn-arrive');
          }
        });
      },
    };

/* features/chat/workflow-polish.js — ui-pro Operate surfaces & true-accordion continuity motion */
    const workflowPolish = {
      id: 'workflow-polish',
      title: '工作步骤美化与展开动画',
      defaultOn: true,
      setup(env) {
        const doc = document;
        doc.documentElement.setAttribute('data-beautify-workflow', '1');
        env.dispose(() => doc.documentElement.removeAttribute('data-beautify-workflow'));

        env.style(
          [
            '@keyframes beauty-wf-mount {',
            '  from { opacity: 0; transform: translate3d(0, 4px, 0); }',
            '  to   { opacity: 1; transform: translate3d(0, 0, 0); }',
            '}',
            '@keyframes beauty-wf-sweep {',
            '  0%   { transform: translate3d(-100%, 0, 0); }',
            '  100% { transform: translate3d(260%, 0, 0); }',
            '}',
            /* ---- Standalone non-accordion mounts ---- */
            'html[data-beautify-workflow="1"] [class*="pDft-q_subCalls"],',
            'html[data-beautify-workflow="1"] [class*="DXuOLW_root"] {',
            '  animation: beauty-wf-mount calc(var(--b-dur-fade, 140ms) * 1.4) cubic-bezier(0.23, 1, 0.32, 1) both;',
            '}',
            'html[data-beautify-workflow="1"] [class*="pDft-q_subCalls"] > * {',
            '  animation: beauty-wf-mount calc(var(--b-dur-fade, 140ms) * 1.15) cubic-bezier(0.23, 1, 0.32, 1) both;',
            '}',
            'html[data-beautify-workflow="1"] [class*="pDft-q_subCalls"] > :nth-child(2) { animation-delay: 12ms; }',
            'html[data-beautify-workflow="1"] [class*="pDft-q_subCalls"] > :nth-child(3) { animation-delay: 24ms; }',
            'html[data-beautify-workflow="1"] [class*="pDft-q_subCalls"] > :nth-child(4) { animation-delay: 36ms; }',
            'html[data-beautify-workflow="1"] [class*="pDft-q_subCalls"] > :nth-child(n+5) { animation-delay: 48ms; }',
            /* ---- Immediate chevron return on Frame 0 of close ---- */
            'html[data-beautify-workflow="1"] [data-beauty-closing-chev="1"] {',
            '  transform: none !important;',
            '}',
            /* ---- Smooth 200ms chevron & icon-swap transitions ---- */
            'html[data-beautify-workflow="1"] [class*="hE4tRW_chevron"],',
            'html[data-beautify-workflow="1"] [class*="hSzSIW_chevron"],',
            'html[data-beautify-workflow="1"] [class*="hSzSIW_openChevron"],',
            'html[data-beautify-workflow="1"] [data-disclosure-row] svg,',
            'html[data-beautify-workflow="1"] [class*="cr4P6W_chevron"] {',
            '  transition: transform 200ms cubic-bezier(0.23, 1, 0.32, 1), opacity 160ms ease, color 150ms ease !important;',
            '}',
            'html[data-beautify-workflow="1"] [class*="BE0jCW_activityIcon"],',
            'html[data-beautify-workflow="1"] [class*="BE0jCW_chevron"],',
            'html[data-beautify-workflow="1"] [class*="_iconIdle_l4nv8_"],',
            'html[data-beautify-workflow="1"] [class*="_chevronHover_l4nv8_"],',
            'html[data-beautify-workflow="1"] [class*="cr4P6W_iconIdle"],',
            'html[data-beautify-workflow="1"] [class*="cr4P6W_chevronHover"] {',
            '  transition: opacity 160ms ease, transform 200ms cubic-bezier(0.23, 1, 0.32, 1) !important;',
            '}',
            /* ---- TurnProcess & ChatGroupSeat header polish ---- */
            'html[data-beautify-workflow="1"] [class*="hE4tRW_root"] {',
            '  border-radius: 8px;',
            '  padding: 3px 10px;',
            '  margin: 0 -10px 4px;',
            '  height: auto;',
            '  min-height: calc(32px + var(--dsh-content-font-delta, 0px));',
            '  border-bottom-color: var(--b-agy-line, rgba(15, 23, 42, 0.08));',
            '  transition: background-color 150ms ease, color 150ms ease, transform 130ms cubic-bezier(0.23, 1, 0.32, 1);',
            '}',
            'html[data-beautify-workflow="1"] [class*="BE0jCW_title"] {',
            '  border-radius: 8px;',
            '  padding: 2px 8px;',
            '  margin: 0 -8px;',
            '  transition: background-color 150ms ease, color 150ms ease, transform 130ms cubic-bezier(0.23, 1, 0.32, 1);',
            '}',
            'html[data-beautify-workflow="1"] [data-disclosure-row],',
            'html[data-beautify-workflow="1"] [class*="cr4P6W_root"],',
            'html[data-beautify-workflow="1"] [class*="pDft-q_callRow"] {',
            '  border-radius: 7px;',
            '  padding: 1px 7px;',
            '  margin: 0 -7px;',
            '  transition: background-color 140ms ease, color 140ms ease, transform 130ms cubic-bezier(0.23, 1, 0.32, 1);',
            '}',
            '@media (hover: hover) and (pointer: fine) {',
            '  html[data-beautify-workflow="1"] [class*="hE4tRW_root"]:not(:disabled):hover,',
            '  html[data-beautify-workflow="1"] [class*="BE0jCW_title"]:hover,',
            '  html[data-beautify-workflow="1"] [data-disclosure-row]:hover,',
            '  html[data-beautify-workflow="1"] [class*="cr4P6W_root"]:hover {',
            '    background: color-mix(in srgb, var(--dsw-alias-label-primary) 4.2%, transparent);',
            '  }',
            '}',
            'html[data-beautify-workflow="1"] [class*="hE4tRW_root"]:not(:disabled):active,',
            'html[data-beautify-workflow="1"] [class*="BE0jCW_title"]:active,',
            'html[data-beautify-workflow="1"] [data-disclosure-row][data-expandable]:active,',
            'html[data-beautify-workflow="1"] [class*="cr4P6W_root"][data-expandable]:active {',
            '  transform: scale(0.992);',
            '}',
            'html[data-beautify-workflow="1"] [class*="pDft-q_subCalls"] {',
            '  border-left: 1px solid var(--b-agy-line, rgba(15, 23, 42, 0.09));',
            '  margin: 4px 0 4px 14px;',
            '  padding-left: 12px;',
            '}',
            'html[data-beautify-workflow="1"] [class*="hKdVjq_fileLink"] {',
            '  transition: color 140ms ease, text-decoration-color 140ms ease;',
            '}',
            'html[data-beautify-workflow="1"] [class*="hKdVjq_inspectButton"],',
            'html[data-beautify-workflow="1"] [class*="cr4P6W_inspectButton"] {',
            '  border: 1px solid var(--b-agy-line, rgba(15, 23, 42, 0.1)) !important;',
            '  background: var(--dsw-alias-bg-layer-2, #ffffff) !important;',
            '  transition: opacity 150ms ease, background-color 140ms ease, border-color 140ms ease, transform 130ms cubic-bezier(0.23, 1, 0.32, 1) !important;',
            '}',
            'html[data-beautify-workflow="1"] body[data-ds-dark-theme] [class*="hKdVjq_inspectButton"],',
            'html[data-beautify-workflow="1"] body[data-ds-dark-theme] [class*="cr4P6W_inspectButton"] {',
            '  background: var(--dsw-alias-bg-layer-2, #1b1e24) !important;',
            '}',
            'html[data-beautify-workflow="1"] [class*="hKdVjq_inspectButton"]:active,',
            'html[data-beautify-workflow="1"] [class*="cr4P6W_inspectButton"]:active {',
            '  transform: scale(0.96);',
            '}',
            /* ---- Terminal / Command execution card ---- */
            'html[data-beautify-workflow="1"] [data-terminal],',
            'html[data-beautify-workflow="1"] [class*="cr4P6W_terminal"],',
            'html[data-beautify-workflow="1"] [class*="hKdVjq_terminalBody"] {',
            '  border-radius: 12px !important;',
            '  border: 1px solid var(--b-agy-line, rgba(15, 23, 42, 0.09)) !important;',
            '  background: color-mix(in srgb, var(--dsw-alias-label-primary) 2.2%, var(--dsw-alias-bg-layer-2, #ffffff)) !important;',
            '  position: relative;',
            '}',
            'html[data-beautify-workflow="1"] body[data-ds-dark-theme] [data-terminal],',
            'html[data-beautify-workflow="1"] body[data-ds-dark-theme] [class*="cr4P6W_terminal"],',
            'html[data-beautify-workflow="1"] body[data-ds-dark-theme] [class*="hKdVjq_terminalBody"] {',
            '  background: #15181f !important;',
            '}',
            'html[data-beautify-workflow="1"] [data-terminal] [class*="_header_"] {',
            '  background: color-mix(in srgb, var(--dsw-alias-label-primary) 2.8%, transparent) !important;',
            '}',
            'html[data-beautify-workflow="1"] [data-terminal][data-body] [class*="_header_"] {',
            '  border-bottom: 1px solid var(--b-agy-line, rgba(15, 23, 42, 0.08)) !important;',
            '}',
            'html[data-beautify-workflow="1"] [data-terminal] [class*="_output_"] {',
            '  font-variant-numeric: tabular-nums;',
            '}',
            'html[data-beautify-workflow="1"] [data-terminal][data-running]::after {',
            '  content: "";',
            '  position: absolute;',
            '  top: 0;',
            '  left: 0;',
            '  width: 38%;',
            '  height: 1.5px;',
            '  pointer-events: none;',
            '  background: linear-gradient(90deg, transparent, color-mix(in srgb, var(--b-accent, #4f8dff) 65%, transparent), transparent);',
            '  animation: beauty-wf-sweep 1.4s cubic-bezier(0.23, 1, 0.32, 1) infinite;',
            '}',
            /* ---- Read, Search, GenericCommand, IO, Trigger & TodoPanel cards ---- */
            'html[data-beautify-workflow="1"] [data-read],',
            'html[data-beautify-workflow="1"] [data-search],',
            'html[data-beautify-workflow="1"] [class*="EqXNNG_body"],',
            'html[data-beautify-workflow="1"] [class*="hKdVjq_ioCard"],',
            'html[data-beautify-workflow="1"] [class*="cr4P6W_ioCard"],',
            'html[data-beautify-workflow="1"] [class*="hSzSIW_root"],',
            'html[data-beautify-workflow="1"] [class*="DXuOLW_root"] {',
            '  border-radius: 12px !important;',
            '  border: 1px solid var(--b-agy-line, rgba(15, 23, 42, 0.09)) !important;',
            '}',
            'html[data-beautify-workflow="1"] [data-read],',
            'html[data-beautify-workflow="1"] [data-search],',
            'html[data-beautify-workflow="1"] [class*="EqXNNG_body"],',
            'html[data-beautify-workflow="1"] [class*="hKdVjq_ioCard"],',
            'html[data-beautify-workflow="1"] [class*="cr4P6W_ioCard"] {',
            '  background: color-mix(in srgb, var(--dsw-alias-label-primary) 2.2%, var(--dsw-alias-bg-layer-2, #ffffff)) !important;',
            '  overflow: hidden;',
            '}',
            'html[data-beautify-workflow="1"] body[data-ds-dark-theme] [data-read],',
            'html[data-beautify-workflow="1"] body[data-ds-dark-theme] [data-search],',
            'html[data-beautify-workflow="1"] body[data-ds-dark-theme] [class*="EqXNNG_body"],',
            'html[data-beautify-workflow="1"] body[data-ds-dark-theme] [class*="hKdVjq_ioCard"],',
            'html[data-beautify-workflow="1"] body[data-ds-dark-theme] [class*="cr4P6W_ioCard"] {',
            '  background: #15181f !important;',
            '}',
            'html[data-beautify-workflow="1"] [data-read] > [class*="_header_"],',
            'html[data-beautify-workflow="1"] [data-search] > [class*="_header_"] {',
            '  background: color-mix(in srgb, var(--dsw-alias-label-primary) 2.8%, transparent) !important;',
            '  border-bottom: 1px solid var(--b-agy-line, rgba(15, 23, 42, 0.08)) !important;',
            '}',
            /* ---- Thin scrollbars across workflow scroll containers ---- */
            'html[data-beautify-workflow="1"] [data-terminal] [class*="_output_"]::-webkit-scrollbar,',
            'html[data-beautify-workflow="1"] [data-read] [class*="_body_"]::-webkit-scrollbar,',
            'html[data-beautify-workflow="1"] [data-diff] [class*="_body_"]::-webkit-scrollbar,',
            'html[data-beautify-workflow="1"] [class*="EqXNNG_body"]::-webkit-scrollbar,',
            'html[data-beautify-workflow="1"] [class*="hKdVjq_ioSection"]::-webkit-scrollbar,',
            'html[data-beautify-workflow="1"] [class*="cr4P6W_ioSection"]::-webkit-scrollbar,',
            'html[data-beautify-workflow="1"] [class*="BE0jCW_body"]::-webkit-scrollbar {',
            '  width: 6px;',
            '  height: 6px;',
            '}',
            'html[data-beautify-workflow="1"] [data-terminal] [class*="_output_"]::-webkit-scrollbar-thumb,',
            'html[data-beautify-workflow="1"] [data-read] [class*="_body_"]::-webkit-scrollbar-thumb,',
            'html[data-beautify-workflow="1"] [data-diff] [class*="_body_"]::-webkit-scrollbar-thumb,',
            'html[data-beautify-workflow="1"] [class*="EqXNNG_body"]::-webkit-scrollbar-thumb,',
            'html[data-beautify-workflow="1"] [class*="hKdVjq_ioSection"]::-webkit-scrollbar-thumb,',
            'html[data-beautify-workflow="1"] [class*="cr4P6W_ioSection"]::-webkit-scrollbar-thumb,',
            'html[data-beautify-workflow="1"] [class*="BE0jCW_body"]::-webkit-scrollbar-thumb {',
            '  background: color-mix(in srgb, var(--dsw-alias-label-primary) 18%, transparent);',
            '  border-radius: 999px;',
            '}',
            '@media (prefers-reduced-motion: reduce) {',
            '  html[data-beautify-workflow="1"] [class*="pDft-q_subCalls"],',
            '  html[data-beautify-workflow="1"] [class*="DXuOLW_root"],',
            '  html[data-beautify-workflow="1"] [class*="pDft-q_subCalls"] > * {',
            '    animation: none !important;',
            '    transform: none !important;',
            '  }',
            '  html[data-beautify-workflow="1"] [data-terminal][data-running]::after {',
            '    animation: none !important;',
            '    display: none !important;',
            '  }',
            '  html[data-beautify-workflow="1"] [class*="hE4tRW_chevron"],',
            '  html[data-beautify-workflow="1"] [class*="hSzSIW_chevron"],',
            '  html[data-beautify-workflow="1"] [data-disclosure-row] svg,',
            '  html[data-beautify-workflow="1"] [class*="hE4tRW_root"],',
            '  html[data-beautify-workflow="1"] [class*="BE0jCW_title"],',
            '  html[data-beautify-workflow="1"] [data-disclosure-row],',
            '  html[data-beautify-workflow="1"] [class*="cr4P6W_root"] {',
            '    transition-duration: 1ms !important;',
            '  }',
            '}',
          ].join('\n'),
          'beauty-workflow-polish-style',
        );

        const DRAWER_EASE = 'cubic-bezier(0.32, 0.72, 0, 1)';
        const UI_EASE = 'cubic-bezier(0.23, 1, 0.32, 1)';

        const computeDurs = (totalHeight) => {
          if (prefersReducedMotion() || configApi.get('motion', 'balanced') === 'off') return null;
          const raw = getComputedStyle(doc.documentElement).getPropertyValue('--b-dur-fade');
          const fade = parseFloat(raw) || 140;
          const scale = Math.max(0.65, Math.min(1.35, fade / 140));
          const baseOpen = Math.max(210, Math.min(285, 205 + Math.sqrt(Math.max(0, totalHeight)) * 3.4));
          const openDur = clamp(Math.round(baseOpen * scale), 150, 300);
          const closeDur = clamp(Math.round(openDur * 0.74), 120, 225);
          return { openDur, closeDur };
        };

        const isVisibleEl = (el) =>
          !!el &&
          el.isConnected &&
          !el.hasAttribute('hidden') &&
          !el.hasAttribute('data-turn-process-hidden') &&
          el.getBoundingClientRect().height > 0;

        const afterCommit = (checkFn, onReady) => {
          let tries = 0;
          const poll = () => {
            if (checkFn()) {
              onReady();
              return;
            }
            if (++tries <= 4) requestAnimationFrame(poll);
          };
          Promise.resolve().then(poll);
        };

        const getParentRowGap = (el) => {
          const p = el.parentElement;
          if (!p) return 0;
          const pcs = getComputedStyle(p);
          const disp = pcs.display || '';
          const isVerticalFlex = disp.includes('flex') && (pcs.flexDirection || '').startsWith('column');
          const isGrid = disp.includes('grid');
          if (!isVerticalFlex && !isGrid) return 0;
          return parseFloat(pcs.rowGap) || 0;
        };

        const measureBox = (el) => {
          const cs = getComputedStyle(el);
          const rect = el.getBoundingClientRect();
          const pt = parseFloat(cs.paddingTop) || 0;
          const pb = parseFloat(cs.paddingBottom) || 0;
          const mt = parseFloat(cs.marginTop) || 0;
          const mb = parseFloat(cs.marginBottom) || 0;
          const bt = parseFloat(cs.borderTopWidth) || 0;
          const bb = parseFloat(cs.borderBottomWidth) || 0;
          const minH = parseFloat(cs.minHeight) || 0;
          const isBorderBox = cs.boxSizing === 'border-box';
          const h = isBorderBox ? Math.max(0, rect.height) : Math.max(0, rect.height - pt - pb - bt - bb);
          const rowGap = getParentRowGap(el);
          return {
            rectH: rect.height,
            h,
            pt,
            pb,
            mt,
            mb,
            bt,
            bb,
            minH,
            collapsedMb: rowGap > 0 ? -rowGap : 0,
            prevOverflow: el.style.overflow,
          };
        };

        const toOpenFrame = (box, opacity = 1, y = 0) => {
          const f = {
            height: box.h.toFixed(2) + 'px',
            paddingTop: box.pt.toFixed(2) + 'px',
            paddingBottom: box.pb.toFixed(2) + 'px',
            marginTop: box.mt.toFixed(2) + 'px',
            marginBottom: box.mb.toFixed(2) + 'px',
            opacity,
            transform: 'translate3d(0, ' + y + 'px, 0)',
          };
          if (box.minH > 0) f.minHeight = box.minH.toFixed(2) + 'px';
          if (box.bt > 0) f.borderTopWidth = box.bt.toFixed(2) + 'px';
          if (box.bb > 0) f.borderBottomWidth = box.bb.toFixed(2) + 'px';
          return f;
        };

        const toClosedFrame = (box, opacity = 0, y = -4) => {
          const f = {
            height: '0px',
            paddingTop: '0px',
            paddingBottom: '0px',
            marginTop: '0px',
            marginBottom: box.collapsedMb.toFixed(2) + 'px',
            opacity,
            transform: 'translate3d(0, ' + y + 'px, 0)',
          };
          if (box.minH > 0) f.minHeight = '0px';
          if (box.bt > 0) f.borderTopWidth = '0px';
          if (box.bb > 0) f.borderBottomWidth = '0px';
          return f;
        };

        const measureCurrentFrame = (el, box) => {
          const cs = getComputedStyle(el);
          const f = {
            height: cs.height,
            paddingTop: cs.paddingTop,
            paddingBottom: cs.paddingBottom,
            marginTop: cs.marginTop,
            marginBottom: cs.marginBottom,
            opacity: parseFloat(cs.opacity),
            transform: cs.transform === 'none' ? 'translate3d(0, 0, 0)' : cs.transform,
          };
          if (Number.isNaN(f.opacity)) f.opacity = 1;
          if (box.minH > 0) f.minHeight = cs.minHeight;
          if (box.bt > 0) f.borderTopWidth = cs.borderTopWidth;
          if (box.bb > 0) f.borderBottomWidth = cs.borderBottomWidth;
          return f;
        };

        const resolveDisclosure = (target) => {
          if (!target || !target.closest) return null;
          if (target.closest('button[class*="hKdVjq_fileLink"], a, .beauty-open-sidebar-btn')) return null;

          let trigger = target.closest('button[data-turn-process], button[class*="hE4tRW_root"]');
          if (trigger) {
            if (trigger.disabled) return null;
            const turn = trigger.getAttribute('data-turn-process');
            const flow =
              trigger.closest('[data-chat-flow], [class*="V4vHZW_column"]') ||
              (trigger.parentElement && trigger.parentElement.parentElement);
            const btnFlowItem = trigger.closest('[class*="V4vHZW_flowItem"]') || trigger.parentElement;
            const getTargets = () => {
              if (!flow) return [];
              if (turn !== null) {
                return Array.from(
                  flow.querySelectorAll(
                    '[data-chat-turn="' + turn + '"][data-turn-process-member], [data-chat-turn="' + turn + '"][data-step-process]',
                  ),
                );
              }
              const out = [];
              let cur = btnFlowItem ? btnFlowItem.nextElementSibling : null;
              while (cur && (cur.hasAttribute('data-turn-process-member') || cur.hasAttribute('data-step-process'))) {
                out.push(cur);
                cur = cur.nextElementSibling;
              }
              return out;
            };
            return {
              trigger,
              kind: 'turn-process',
              isOpen: () => trigger.hasAttribute('data-open') || trigger.getAttribute('aria-expanded') === 'true',
              getTargets,
            };
          }

          trigger = target.closest('[class*="BE0jCW_root"] [class*="BE0jCW_title"]');
          if (trigger) {
            const container = trigger.closest('[class*="BE0jCW_root"]');
            return {
              trigger,
              kind: 'group',
              isOpen: () =>
                trigger.getAttribute('aria-expanded') === 'true' ||
                isVisibleEl(container && container.querySelector(':scope > [class*="BE0jCW_body"]')),
              getTargets: () => {
                const b = container && container.querySelector(':scope > [class*="BE0jCW_body"]');
                return b ? [b] : [];
              },
            };
          }

          const row = target.closest('[data-disclosure-row]');
          if (row) {
            trigger = row.hasAttribute('data-expandable') ? row : target.closest('[data-disclosure-row] button[aria-expanded]');
            if (!trigger) return null;
            const header = trigger.closest('[data-disclosure-header]');
            const discRoot = header ? header.parentElement : null;
            if (header && discRoot) {
              const getTargets = () => {
                const out = [];
                let cur = header.nextElementSibling;
                while (cur) {
                  out.push(cur);
                  cur = cur.nextElementSibling;
                }
                return out;
              };
              return {
                trigger,
                kind: 'disclosure-row',
                isOpen: () =>
                  discRoot.hasAttribute('data-open') ||
                  trigger.getAttribute('aria-expanded') === 'true' ||
                  getTargets().some(isVisibleEl),
                getTargets,
              };
            }
            const toolRoot = trigger.closest('[class*="hKdVjq_root"]');
            if (toolRoot) {
              return {
                trigger,
                kind: 'tool',
                isOpen: () => trigger.getAttribute('aria-expanded') === 'true',
                getTargets: () => {
                  const b = toolRoot.querySelector('[class*="hKdVjq_bodyWrap"]');
                  return b ? [b] : [];
                },
              };
            }
            const eqRoot = trigger.closest('[class*="EqXNNG_root"]');
            if (eqRoot) {
              return {
                trigger,
                kind: 'generic-cmd',
                isOpen: () => trigger.getAttribute('aria-expanded') === 'true',
                getTargets: () => {
                  const b = eqRoot.querySelector('[class*="EqXNNG_body"]');
                  return b ? [b] : [];
                },
              };
            }
          }

          trigger = target.closest('[class*="cr4P6W_card"] [class*="cr4P6W_root"][data-expandable]');
          if (trigger) {
            const container = trigger.closest('[class*="cr4P6W_card"]');
            return {
              trigger,
              kind: 'bash',
              isOpen: () => trigger.getAttribute('aria-expanded') === 'true',
              getTargets: () => {
                const b = container && container.querySelector('[class*="cr4P6W_bodyWrap"]');
                return b ? [b] : [];
              },
            };
          }

          trigger = target.closest('[data-variant="think"] [class*="_row"]');
          if (trigger) {
            const container = trigger.closest('[data-variant="think"]');
            return {
              trigger,
              kind: 'think',
              isOpen: () => !!container && container.hasAttribute('data-expanded'),
              getTargets: () => {
                const b = container && container.querySelector('[class*="_thinkBody"]');
                return b ? [b] : [];
              },
            };
          }

          trigger = target.closest('[class*="hSzSIW_root"] [class*="hSzSIW_header"]');
          if (trigger) {
            const container = trigger.closest('[class*="hSzSIW_root"]');
            return {
              trigger,
              kind: 'trigger-card',
              isOpen: () => isVisibleEl(container && container.querySelector('[class*="hSzSIW_body"]')),
              getTargets: () => {
                const b = container && container.querySelector('[class*="hSzSIW_body"]');
                return b ? [b] : [];
              },
            };
          }

          return null;
        };

        const activeControllers = new Set();

        const markClosingChevrons = (trigger) => {
          const chevs = [];
          const candidates = trigger.querySelectorAll(
            '[class*="hE4tRW_chevron"], [class*="BE0jCW_chevron"], [class*="hSzSIW_chevron"], [class*="cr4P6W_chevron"], [data-disclosure-row] svg, [class*="_leading"] svg',
          );
          for (const c of candidates) {
            if (getComputedStyle(c).transform !== 'none') {
              c.setAttribute('data-beauty-closing-chev', '1');
              chevs.push(c);
            }
          }
          return chevs;
        };

        const clearClosingChevrons = (chevs) => {
          for (const c of chevs) {
            if (c.isConnected) c.removeAttribute('data-beauty-closing-chev');
          }
        };

        const startOpen = (trigger, kind, targets, fromFrames, savedBoxes) => {
          const vis = targets.filter(isVisibleEl).slice(0, 24);
          if (vis.length === 0) return;

          const boxes = savedBoxes && savedBoxes.length === vis.length ? savedBoxes : vis.map(measureBox);
          let totalH = 0;
          for (const b of boxes) totalH += b.rectH;
          const durs = computeDurs(totalH);
          if (!durs) return;

          for (const el of vis) el.style.overflow = 'hidden';

          const anims = [];
          for (let i = 0; i < vis.length; i++) {
            const el = vis[i];
            if (typeof el.animate !== 'function') continue;
            const box = boxes[i];
            const startF = fromFrames && fromFrames[i] ? fromFrames[i] : toClosedFrame(box, 0, -4);
            const midOffset = Math.min(0.84, 0.68 + Math.min(i, 6) * 0.025);
            const anim = el.animate(
              [startF, { offset: midOffset, opacity: 1 }, toOpenFrame(box, 1, 0)],
              { duration: durs.openDur, easing: DRAWER_EASE },
            );
            anims.push(anim);
          }

          if (kind === 'group' && !fromFrames && vis[0]) {
            const items = vis[0].querySelectorAll('[class*="BE0jCW_content"] > *');
            let idx = 0;
            for (const child of items) {
              if (idx >= 8 || typeof child.animate !== 'function') break;
              if (!isVisibleEl(child)) continue;
              child.animate(
                [
                  { opacity: 0, transform: 'translate3d(0, -3px, 0)' },
                  { opacity: 1, transform: 'translate3d(0, 0, 0)' },
                ],
                {
                  duration: Math.max(140, durs.openDur - 30),
                  delay: Math.min(idx * 12, 48),
                  easing: UI_EASE,
                  fill: 'backwards',
                },
              );
              idx++;
            }
          }

          let cleaned = false;
          const cleanup = (cancelAnims) => {
            if (cleaned) return;
            cleaned = true;
            activeControllers.delete(ctrl);
            if (trigger.__beautyCtrl === ctrl) trigger.__beautyCtrl = null;
            if (ctrl.timer) clearTimeout(ctrl.timer);
            if (cancelAnims) {
              for (const a of anims) {
                try {
                  a.cancel();
                } catch (_) {}
              }
            }
            for (let i = 0; i < vis.length; i++) {
              if (vis[i].isConnected) vis[i].style.overflow = boxes[i].prevOverflow;
            }
          };

          const ctrl = {
            mode: 'open',
            targets: vis,
            boxes,
            anims,
            timer: setTimeout(() => cleanup(false), durs.openDur + 60),
            cleanup,
          };
          trigger.__beautyCtrl = ctrl;
          activeControllers.add(ctrl);

          if (anims.length > 0) {
            anims[0].onfinish = () => cleanup(false);
            anims[0].oncancel = () => cleanup(false);
          } else {
            cleanup(false);
          }
        };

        const startClose = (trigger, kind, isOpen, targets, fromFrames, savedBoxes) => {
          const vis = targets.filter(isVisibleEl).slice(0, 24);
          if (vis.length === 0) return false;

          const boxes = savedBoxes && savedBoxes.length === vis.length ? savedBoxes : vis.map(measureBox);
          let totalH = 0;
          for (const b of boxes) totalH += b.rectH;
          const durs = computeDurs(totalH);
          if (!durs) return false;

          const chevs = markClosingChevrons(trigger);
          for (const el of vis) el.style.overflow = 'hidden';

          const anims = [];
          for (let i = 0; i < vis.length; i++) {
            const el = vis[i];
            if (typeof el.animate !== 'function') continue;
            const box = boxes[i];
            const startF = fromFrames && fromFrames[i] ? fromFrames[i] : toOpenFrame(box, 1, 0);
            const anim = el.animate(
              [startF, { offset: 0.38, opacity: 0 }, toClosedFrame(box, 0, -3)],
              { duration: durs.closeDur, easing: DRAWER_EASE, fill: 'forwards' },
            );
            anims.push(anim);
          }

          let committed = false;
          let cleaned = false;

          const cleanup = (cancelAnims) => {
            if (cleaned) return;
            cleaned = true;
            activeControllers.delete(ctrl);
            if (trigger.__beautyCtrl === ctrl) trigger.__beautyCtrl = null;
            if (ctrl.timer) clearTimeout(ctrl.timer);
            if (ctrl.postTimer) clearTimeout(ctrl.postTimer);
            if (cancelAnims) {
              for (const a of anims) {
                try {
                  a.cancel();
                } catch (_) {}
              }
            }
            for (let i = 0; i < vis.length; i++) {
              if (vis[i].isConnected) vis[i].style.overflow = boxes[i].prevOverflow;
            }
            clearClosingChevrons(chevs);
          };

          const commitClose = () => {
            if (committed || cleaned) return;
            committed = true;
            trigger.__beautyClosePass = true;
            try {
              if (trigger.isConnected) trigger.click();
            } finally {
              trigger.__beautyClosePass = false;
            }
            ctrl.postTimer = setTimeout(() => cleanup(true), 120);
            afterCommit(() => !isOpen(), () => cleanup(true));
          };

          const ctrl = {
            mode: 'close',
            targets: vis,
            boxes,
            anims,
            timer: setTimeout(commitClose, durs.closeDur + 45),
            postTimer: 0,
            cleanup,
          };
          trigger.__beautyCtrl = ctrl;
          activeControllers.add(ctrl);

          if (anims.length > 0) {
            anims[0].onfinish = commitClose;
          } else {
            commitClose();
          }
          return true;
        };

        const handleToggle = (e, target) => {
          const info = resolveDisclosure(target);
          if (!info) return;
          const { trigger, kind, isOpen, getTargets } = info;
          if (trigger.__beautyClosePass) return;

          const existing = trigger.__beautyCtrl;
          if (existing) {
            e.preventDefault();
            e.stopImmediatePropagation();
            e.stopPropagation();
            const currentFrames = existing.targets.map((el, i) => measureCurrentFrame(el, existing.boxes[i]));
            const savedTargets = existing.targets;
            const savedBoxes = existing.boxes;
            const prevMode = existing.mode;
            existing.cleanup(true);
            if (prevMode === 'close') {
              startOpen(trigger, kind, savedTargets, currentFrames, savedBoxes);
            } else {
              startClose(trigger, kind, isOpen, savedTargets, currentFrames, savedBoxes);
            }
            return;
          }

          if (isOpen()) {
            const started = startClose(trigger, kind, isOpen, getTargets());
            if (started) {
              e.preventDefault();
              e.stopImmediatePropagation();
              e.stopPropagation();
            }
            return;
          }

          afterCommit(() => isOpen() && getTargets().some(isVisibleEl), () => {
            startOpen(trigger, kind, getTargets());
          });
        };

        env.on(doc, 'click', (e) => handleToggle(e, e.target), true);
        env.on(
          doc,
          'keydown',
          (e) => {
            if (e.key === 'Enter' || e.key === ' ') handleToggle(e, e.target);
          },
          true,
        );
        env.dispose(() => {
          for (const ctrl of Array.from(activeControllers)) {
            ctrl.cleanup(true);
          }
          activeControllers.clear();
          for (const c of doc.querySelectorAll('[data-beauty-closing-chev]')) {
            c.removeAttribute('data-beauty-closing-chev');
          }
        });
      },
    };

/* features/chat/view-transition.js — GPU session & view-tab (Chat / Trajectory / Context) transitions + sliding ink */
    const viewTransition = {
      id: 'view-transition',
      title: '会话与视图切换动效',
      defaultOn: true,
      setup(env) {
        const doc = document;
        doc.documentElement.setAttribute('data-beautify-view-tx', '1');
        env.dispose(() => doc.documentElement.removeAttribute('data-beautify-view-tx'));

        env.style(
          [
            'html[data-beautify-view-tx="1"] [data-conversation-tabs] [role="tab"] {',
            '  transition: color 160ms ease, transform 120ms cubic-bezier(0.23, 1, 0.32, 1);',
            '}',
            'html[data-beautify-view-tx="1"] [data-conversation-tabs] [role="tab"]:active {',
            '  transform: scale(0.97);',
            '}',
            'html[data-beautify-view-tx="1"] [class*="an3WzG_tabs"][data-beauty-ink="1"] [class*="an3WzG_tabActive"]::after {',
            '  background: transparent !important;',
            '}',
            '.beauty-view-ink {',
            '  position: absolute;',
            '  left: 0;',
            '  bottom: -1px;',
            '  width: 100px;',
            '  height: 2px;',
            '  border-radius: 2px;',
            '  pointer-events: none;',
            '  transform-origin: left center;',
            '  opacity: 0;',
            '  background: var(--dsw-alias-state-business-primary, var(--b-accent, #4f8dff));',
            '  will-change: transform, opacity;',
            '}',
            '.beauty-view-ink[data-ready="1"] {',
            '  transition: transform calc(var(--b-dur-slide, 145ms) * 1.45) cubic-bezier(0.23, 1, 0.32, 1), opacity 140ms ease;',
            '}',
            '@media (prefers-reduced-motion: reduce) {',
            '  .beauty-view-ink { transition: none !important; }',
            '  html[data-beautify-view-tx="1"] [data-conversation-tabs] [role="tab"] { transition-duration: 1ms !important; transform: none !important; }',
            '}',
          ].join('\n'),
          'beauty-view-transition-style',
        );

        const getDurations = () => {
          if (prefersReducedMotion() || configApi.get('motion', 'balanced') === 'off') return null;
          const raw = getComputedStyle(doc.documentElement).getPropertyValue('--b-dur-fade');
          const fade = parseFloat(raw) || 140;
          return {
            sessionDur: Math.max(140, Math.round(fade * 1.45)),
            viewDur: Math.max(130, Math.round(fade * 1.35)),
          };
        };

        const animateEl = (el, keyframes, duration) => {
          if (!el || typeof el.animate !== 'function') return;
          if (el.__beautyViewAnim) {
            try {
              el.__beautyViewAnim.cancel();
            } catch (_) {}
          }
          const anim = el.animate(keyframes, {
            duration,
            easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
          });
          el.__beautyViewAnim = anim;
          anim.onfinish = () => {
            if (el.__beautyViewAnim === anim) el.__beautyViewAnim = null;
          };
          anim.oncancel = () => {
            if (el.__beautyViewAnim === anim) el.__beautyViewAnim = null;
          };
        };

        let observedTabsWrap = null;
        let ro = null;
        let deferredTabInk = false;
        env.on(window, 'dsh-beautify-switch-end', () => {
          if (deferredTabInk && observedTabsWrap && observedTabsWrap.isConnected) {
            deferredTabInk = false;
            syncTabInk(observedTabsWrap, true);
          }
        });

        const syncTabInk = (tabsWrap, immediate) => {
          if (!tabsWrap || !tabsWrap.isConnected) return;
          let ink = tabsWrap.querySelector(':scope > .beauty-view-ink');
          if (!ink) {
            ink = doc.createElement('span');
            ink.className = 'beauty-view-ink';
            ink.setAttribute('data-beautify-owned', '');
            ink.setAttribute('aria-hidden', 'true');
            tabsWrap.appendChild(ink);
          }
          tabsWrap.setAttribute('data-beauty-ink', '1');

          if (observedTabsWrap !== tabsWrap) {
            if (ro) ro.disconnect();
            observedTabsWrap = tabsWrap;
            if (typeof ResizeObserver === 'function') {
              ro = new ResizeObserver(() => {
                if (window.__dshBeautifySwitching) {
                  deferredTabInk = true;
                  return;
                }
                syncTabInk(tabsWrap, true);
              });
              ro.observe(tabsWrap);
            }
          }

          const activeTab = tabsWrap.querySelector('[data-conversation-tabs] [role="tab"][aria-selected="true"]');
          if (!activeTab) {
            ink.style.opacity = '0';
            return;
          }

          const wrapRect = tabsWrap.getBoundingClientRect();
          const tabRect = activeTab.getBoundingClientRect();
          if (tabRect.width <= 0) return;

          const inset = Math.min(10, tabRect.width * 0.2);
          const x = tabRect.left - wrapRect.left + inset;
          const w = Math.max(12, tabRect.width - inset * 2);
          const tx = 'translate3d(' + x.toFixed(1) + 'px, 0, 0) scaleX(' + (w / 100).toFixed(4) + ')';

          const reduced = prefersReducedMotion() || configApi.get('motion', 'balanced') === 'off';
          if (immediate || reduced) {
            ink.setAttribute('data-ready', '0');
            ink.style.transform = tx;
            ink.style.opacity = '1';
            if (!reduced) {
              requestAnimationFrame(() => {
                if (ink.isConnected) ink.setAttribute('data-ready', '1');
              });
            }
          } else {
            ink.setAttribute('data-ready', '1');
            ink.style.transform = tx;
            ink.style.opacity = '1';
          }
        };

        let initialized = false;
        let lastSession = '';
        let lastPhase = '';
        let lastViewKey = '';
        let lastTabIndex = -1;
        let evalRaf = 0;

        const evaluateState = () => {
          const content = doc.querySelector('[data-conversation-content]');
          const tabsWrap = doc.querySelector('[class*="an3WzG_tabs"]');
          const viewArea = content ? content.querySelector('[class*="an3WzG_viewArea"]') : null;
          const titleCluster = doc.querySelector('[class*="an3WzG_titleCluster"]');

          const session = content ? content.getAttribute('data-conversation-session') || '' : '';
          const phase = content ? content.getAttribute('data-content-phase') || '' : '';
          const tabs = tabsWrap ? Array.from(tabsWrap.querySelectorAll('[data-conversation-tabs] [role="tab"]')) : [];
          const tabIdx = tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true');
          const viewKey = tabIdx >= 0 ? (tabs[tabIdx].textContent || '').trim() || String(tabIdx) : '';

          if (!initialized) {
            initialized = true;
            lastSession = session;
            lastPhase = phase;
            lastViewKey = viewKey;
            lastTabIndex = tabIdx;
            if (tabsWrap) syncTabInk(tabsWrap, true);
            return;
          }

          const durs = getDurations();

          if (session && session !== lastSession) {
            lastSession = session;
            lastPhase = phase;
            lastViewKey = viewKey;
            lastTabIndex = tabIdx;
            if (tabsWrap) syncTabInk(tabsWrap, true);
            if (durs && viewArea) {
              requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                  if (viewArea.isConnected) {
                    /* Pure opacity crossfade on the heavy viewArea avoids rasterizing the entire
                       conversation subtree with a transform layer during React commit. */
                    animateEl(
                      viewArea,
                      [
                        { opacity: 0.01 },
                        { opacity: 1 },
                      ],
                      Math.round(durs.sessionDur * 0.85),
                    );
                  }
                  if (titleCluster && titleCluster.isConnected) {
                    animateEl(
                      titleCluster,
                      [
                        { opacity: 0, transform: 'translate3d(0, 3px, 0)' },
                        { opacity: 1, transform: 'translate3d(0, 0, 0)' },
                      ],
                      Math.round(durs.sessionDur * 0.85),
                    );
                  }
                });
              });
            }
            return;
          }

          if (session === lastSession && phase === 'active' && lastPhase && lastPhase !== 'active') {
            lastPhase = phase;
            if (durs && viewArea) {
              animateEl(
                viewArea,
                [
                  { opacity: 0, transform: 'translate3d(0, 6px, 0)' },
                  { opacity: 1, transform: 'translate3d(0, 0, 0)' },
                ],
                durs.viewDur,
              );
            }
            return;
          }
          lastPhase = phase;

          if (session === lastSession && viewKey && viewKey !== lastViewKey) {
            const dir = tabIdx >= 0 && lastTabIndex >= 0 && tabIdx !== lastTabIndex ? (tabIdx > lastTabIndex ? 1 : -1) : 1;
            lastViewKey = viewKey;
            lastTabIndex = tabIdx;
            if (tabsWrap) syncTabInk(tabsWrap, false);
            if (durs && viewArea) {
              requestAnimationFrame(() => {
                if (viewArea.isConnected) {
                  animateEl(
                    viewArea,
                    [
                      { opacity: 0, transform: 'translate3d(' + dir * 10 + 'px, 0, 0)' },
                      { opacity: 1, transform: 'translate3d(0, 0, 0)' },
                    ],
                    durs.viewDur,
                  );
                }
              });
            }
            return;
          }

          if (tabsWrap && !tabsWrap.querySelector(':scope > .beauty-view-ink')) {
            syncTabInk(tabsWrap, true);
          }
        };

        const scheduleEval = () => {
          if (evalRaf) return;
          evalRaf = requestAnimationFrame(() => {
            evalRaf = 0;
            evaluateState();
          });
        };

        const mo = new MutationObserver((records) => {
          let relevant = !observedTabsWrap || !observedTabsWrap.isConnected;
          if (!relevant) {
            for (const r of records) {
              if (r.type === 'attributes') {
                relevant = true;
                break;
              }
            }
          }
          if (relevant) scheduleEval();
        });
        mo.observe(doc.body, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ['data-conversation-session', 'data-content-phase', 'aria-selected'],
        });
        evaluateState();

        env.dispose(() => {
          mo.disconnect();
          if (ro) ro.disconnect();
          if (evalRaf) cancelAnimationFrame(evalRaf);
          for (const el of doc.querySelectorAll('.beauty-view-ink')) el.remove();
          for (const el of doc.querySelectorAll('[data-beauty-ink]')) el.removeAttribute('data-beauty-ink');
        });
      },
    };

/* features/chat/diff-polish.js — Refined ui-pro + obsidian-prism diff, ChangedFiles & ReviewTab */
    const diffPolish = {
      id: 'diff-polish',
      title: '代码差异与审查美化',
      defaultOn: true,
      setup(env) {
        const doc = document;
        doc.documentElement.setAttribute('data-beautify-diff', '1');
        env.dispose(() => doc.documentElement.removeAttribute('data-beautify-diff'));

        env.style(
          [
            '@keyframes beauty-diff-in {',
            '  from { opacity: 0; transform: translate3d(0, 4px, 0); }',
            '  to   { opacity: 1; transform: translate3d(0, 0, 0); }',
            '}',
            /* ---- Clean, borderless tabular +N / -M stat numbers (no loud pills) ---- */
            'html[data-beautify-diff="1"] [class*="hKdVjq_diffStat"],',
            'html[data-beautify-diff="1"] [class*="HOHHba_statCounts"],',
            'html[data-beautify-diff="1"] [class*="HOHHba_counts"] {',
            '  display: inline-flex !important;',
            '  align-items: center !important;',
            '  gap: 6px !important;',
            '  font-variant-numeric: tabular-nums !important;',
            '}',
            'html[data-beautify-diff="1"] [class*="hKdVjq_diffAdded"],',
            'html[data-beautify-diff="1"] [class*="HOHHba_added"],',
            'html[data-beautify-diff="1"] [class*="tQx-aa_added"] {',
            '  color: #188038 !important;',
            '  background: transparent !important;',
            '  padding: 0 !important;',
            '  border-radius: 0 !important;',
            '  font-family: var(--ds-font-family-code, ui-monospace, SFMono-Regular, Consolas, monospace) !important;',
            '  font-weight: 500 !important;',
            '  letter-spacing: -0.01em !important;',
            '  font-variant-numeric: tabular-nums !important;',
            '}',
            'html[data-beautify-diff="1"] body[data-ds-dark-theme] [class*="hKdVjq_diffAdded"],',
            'html[data-beautify-diff="1"] body[data-ds-dark-theme] [class*="HOHHba_added"],',
            'html[data-beautify-diff="1"] body[data-ds-dark-theme] [class*="tQx-aa_added"] {',
            '  color: #5BB974 !important;',
            '  background: transparent !important;',
            '}',
            'html[data-beautify-diff="1"] [class*="hKdVjq_diffRemoved"],',
            'html[data-beautify-diff="1"] [class*="HOHHba_deleted"],',
            'html[data-beautify-diff="1"] [class*="tQx-aa_deleted"] {',
            '  color: #C5221F !important;',
            '  background: transparent !important;',
            '  padding: 0 !important;',
            '  border-radius: 0 !important;',
            '  font-family: var(--ds-font-family-code, ui-monospace, SFMono-Regular, Consolas, monospace) !important;',
            '  font-weight: 500 !important;',
            '  letter-spacing: -0.01em !important;',
            '  font-variant-numeric: tabular-nums !important;',
            '}',
            'html[data-beautify-diff="1"] body[data-ds-dark-theme] [class*="hKdVjq_diffRemoved"],',
            'html[data-beautify-diff="1"] body[data-ds-dark-theme] [class*="HOHHba_deleted"],',
            'html[data-beautify-diff="1"] body[data-ds-dark-theme] [class*="tQx-aa_deleted"] {',
            '  color: #F28B82 !important;',
            '  background: transparent !important;',
            '}',
            /* ---- Sidebar FileDiff (_0cITKW_root) & ReviewTab ---- */
            'html[data-beautify-diff="1"] [class*="_0cITKW_root"] {',
            '  --dsw-alias-file-diff-added-bg: rgba(52, 168, 83, 0.10);',
            '  --dsw-alias-file-diff-added-gutter: rgba(52, 168, 83, 0.16);',
            '  --dsw-alias-file-diff-added-marker: #188038;',
            '  --dsw-alias-file-diff-deleted-bg: rgba(234, 67, 53, 0.09);',
            '  --dsw-alias-file-diff-deleted-gutter: rgba(234, 67, 53, 0.15);',
            '  --dsw-alias-file-diff-deleted-marker: #C5221F;',
            '}',
            'html[data-beautify-diff="1"] body[data-ds-dark-theme] [class*="_0cITKW_root"] {',
            '  --dsw-alias-file-diff-added-bg: rgba(52, 168, 83, 0.13);',
            '  --dsw-alias-file-diff-added-gutter: rgba(52, 168, 83, 0.21);',
            '  --dsw-alias-file-diff-added-marker: #5BB974;',
            '  --dsw-alias-file-diff-deleted-bg: rgba(234, 67, 53, 0.13);',
            '  --dsw-alias-file-diff-deleted-gutter: rgba(234, 67, 53, 0.21);',
            '  --dsw-alias-file-diff-deleted-marker: #F28B82;',
            '}',
            'html[data-beautify-diff="1"] [data-changes-review] {',
            '  min-height: 0 !important;',
            '}',
            'html[data-beautify-diff="1"] [class*="_0cITKW_body"] {',
            '  min-height: 0 !important;',
            '  flex: 1 1 auto !important;',
            '  font-variant-numeric: tabular-nums !important;',
            '  animation: beauty-diff-in calc(var(--b-dur-fade, 140ms) * 1.25) cubic-bezier(0.23, 1, 0.32, 1) both;',
            '}',
            'html[data-beautify-diff="1"] [class*="_0cITKW_add"] [class*="_0cITKW_number"]:first-child,',
            'html[data-beautify-diff="1"] [class*="_0cITKW_del"] [class*="_0cITKW_number"]:first-child {',
            '  box-shadow: inset 2px 0 0 var(--diff-marker) !important;',
            '}',
            'html[data-beautify-diff="1"] [class*="_0cITKW_add"] [class*="_0cITKW_text"],',
            'html[data-beautify-diff="1"] [class*="_0cITKW_del"] [class*="_0cITKW_text"] {',
            '  color: var(--dsw-alias-label-primary) !important;',
            '}',
            'html[data-beautify-diff="1"] [class*="_0cITKW_hunkHeader"] {',
            '  background: color-mix(in srgb, var(--dsw-alias-label-primary) 3%, transparent) !important;',
            '  font-size: 11px !important;',
            '}',
            /* ---- Inline DiffBlock mini-window inside ToolRow ---- */
            'html[data-beautify-diff="1"] [data-diff] {',
            '  border: 1px solid var(--b-agy-line, rgba(15, 23, 42, 0.09)) !important;',
            '  border-radius: 12px !important;',
            '  overflow: hidden !important;',
            '  background: var(--dsw-alias-bg-layer-2, #ffffff) !important;',
            '}',
            'html[data-beautify-diff="1"]:not([data-beautify-workflow="1"]) [data-diff] {',
            '  animation: beauty-diff-in calc(var(--b-dur-fade, 140ms) * 1.35) cubic-bezier(0.23, 1, 0.32, 1) both;',
            '}',
            'html[data-beautify-diff="1"] body[data-ds-dark-theme] [data-diff] {',
            '  background: #15181f !important;',
            '}',
            'html[data-beautify-diff="1"] [data-diff] > [class*="_header_"] {',
            '  padding: 7px 12px !important;',
            '  border-bottom: 1px solid var(--b-agy-line, rgba(15, 23, 42, 0.08)) !important;',
            '  background: color-mix(in srgb, var(--dsw-alias-label-primary) 2.5%, transparent) !important;',
            '  font-size: 12px !important;',
            '}',
            'html[data-beautify-diff="1"] [data-diff] > [class*="_body_"] {',
            '  max-height: 280px !important;',
            '  overflow-y: auto !important;',
            '  padding: 6px 0 10px !important;',
            '  font-variant-numeric: tabular-nums !important;',
            '}',
            'html[data-beautify-diff="1"] [data-diff] [class*="_add_"] {',
            '  background: rgba(52, 168, 83, 0.10) !important;',
            '  box-shadow: inset 2px 0 0 rgba(24, 128, 56, 0.65) !important;',
            '  color: var(--dsw-alias-label-primary) !important;',
            '}',
            'html[data-beautify-diff="1"] [data-diff] [class*="_add_"]::before {',
            '  color: #188038 !important;',
            '  font-weight: 600 !important;',
            '}',
            'html[data-beautify-diff="1"] body[data-ds-dark-theme] [data-diff] [class*="_add_"] {',
            '  background: rgba(52, 168, 83, 0.13) !important;',
            '  box-shadow: inset 2px 0 0 rgba(91, 185, 116, 0.72) !important;',
            '}',
            'html[data-beautify-diff="1"] body[data-ds-dark-theme] [data-diff] [class*="_add_"]::before {',
            '  color: #5BB974 !important;',
            '}',
            'html[data-beautify-diff="1"] [data-diff] [class*="_del_"] {',
            '  background: rgba(234, 67, 53, 0.09) !important;',
            '  box-shadow: inset 2px 0 0 rgba(197, 34, 31, 0.62) !important;',
            '  color: var(--dsw-alias-label-primary) !important;',
            '}',
            'html[data-beautify-diff="1"] [data-diff] [class*="_del_"]::before {',
            '  color: #C5221F !important;',
            '  font-weight: 600 !important;',
            '}',
            'html[data-beautify-diff="1"] body[data-ds-dark-theme] [data-diff] [class*="_del_"] {',
            '  background: rgba(234, 67, 53, 0.13) !important;',
            '  box-shadow: inset 2px 0 0 rgba(242, 139, 130, 0.72) !important;',
            '}',
            'html[data-beautify-diff="1"] body[data-ds-dark-theme] [data-diff] [class*="_del_"]::before {',
            '  color: #F28B82 !important;',
            '}',
            /* ---- ChangedFiles summary card & Deliverables polish ---- */
            'html[data-beautify-diff="1"] [data-changed-files] {',
            '  border-radius: 12px !important;',
            '  border: 1px solid var(--b-agy-line, rgba(15, 23, 42, 0.09)) !important;',
            '  overflow: hidden !important;',
            '  transform-origin: top center;',
            '  animation: beauty-diff-in calc(var(--b-dur-fade, 140ms) * 1.35) cubic-bezier(0.23, 1, 0.32, 1) both;',
            '}',
            'html[data-beautify-diff="1"] [data-changed-files] > [class*="HOHHba_header"] {',
            '  height: 52px !important;',
            '  transition: background-color 140ms ease, transform 120ms cubic-bezier(0.23, 1, 0.32, 1) !important;',
            '}',
            'html[data-beautify-diff="1"] [data-changed-files] > button[class*="HOHHba_header"]:active {',
            '  transform: scale(0.994);',
            '}',
            'html[data-beautify-diff="1"] [data-changed-files] [class*="HOHHba_tile"] {',
            '  width: 34px !important;',
            '  height: 34px !important;',
            '  border-radius: 8px !important;',
            '  border: 1px solid var(--b-agy-line, rgba(15, 23, 42, 0.08)) !important;',
            '}',
            'html[data-beautify-diff="1"] [data-changed-files] [class*="HOHHba_list"] {',
            '  animation: beauty-diff-in calc(var(--b-dur-fade, 140ms) * 1.2) cubic-bezier(0.23, 1, 0.32, 1) both;',
            '}',
            'html[data-beautify-diff="1"] [data-changed-files] [class*="HOHHba_row"],',
            'html[data-beautify-diff="1"] [data-changed-files] [class*="HOHHba_toggle"] {',
            '  transition: background-color 140ms ease, color 140ms ease, transform 120ms cubic-bezier(0.23, 1, 0.32, 1) !important;',
            '}',
            'html[data-beautify-diff="1"] [data-changed-files] [class*="HOHHba_row"]:active,',
            'html[data-beautify-diff="1"] [data-changed-files] [class*="HOHHba_toggle"]:active {',
            '  transform: scale(0.994);',
            '}',
            'html[data-beautify-diff="1"] [class*="K5rwea_file"] {',
            '  border-radius: 12px !important;',
            '  border: 1px solid var(--b-agy-line, rgba(15, 23, 42, 0.09)) !important;',
            '  transition: background-color 140ms ease, border-color 140ms ease, transform 120ms cubic-bezier(0.23, 1, 0.32, 1) !important;',
            '}',
            'html[data-beautify-diff="1"] [class*="K5rwea_file"]:active {',
            '  transform: scale(0.99);',
            '}',
            '@media (prefers-reduced-motion: reduce) {',
            '  html[data-beautify-diff="1"] [data-diff],',
            '  html[data-beautify-diff="1"] [data-changed-files],',
            '  html[data-beautify-diff="1"] [data-changed-files] [class*="HOHHba_list"],',
            '  html[data-beautify-diff="1"] [class*="_0cITKW_body"] {',
            '    animation: none !important;',
            '  }',
            '  html[data-beautify-diff="1"] [data-changed-files] > [class*="HOHHba_header"],',
            '  html[data-beautify-diff="1"] [data-changed-files] [class*="HOHHba_row"],',
            '  html[data-beautify-diff="1"] [data-changed-files] [class*="HOHHba_toggle"],',
            '  html[data-beautify-diff="1"] [class*="K5rwea_file"] {',
            '    transition-duration: 1ms !important;',
            '    transform: none !important;',
            '  }',
            '}',
          ].join('\n'),
          'beauty-diff-polish-style',
        );
      },
    };

/* features/chat/code-lineno.js — Non-intrusive line-number gutter & line-count badge for code blocks */
    const codeLineno = {
      id: 'code-lineno',
      title: '代码块行号与行数',
      defaultOn: true,
      setup(env) {
        const doc = document;
        doc.documentElement.setAttribute('data-beautify-code-lineno', '1');
        env.dispose(() => doc.documentElement.removeAttribute('data-beautify-code-lineno'));

        env.style(
          [
            'html[data-beautify-code-lineno="1"] pre[data-beauty-lineno="1"] {',
            '  position: relative !important;',
            '  padding-left: calc(var(--b-lineno-ch, 2ch) + 28px) !important;',
            '}',
            '.beauty-code-gutter {',
            '  position: absolute;',
            '  left: 0;',
            '  top: 0;',
            '  bottom: 0;',
            '  width: calc(var(--b-lineno-ch, 2ch) + 16px);',
            '  padding-right: 10px;',
            '  box-sizing: border-box;',
            '  text-align: right;',
            '  white-space: pre;',
            '  user-select: none;',
            '  -webkit-user-select: none;',
            '  pointer-events: none;',
            '  font-variant-numeric: tabular-nums;',
            '  color: var(--dsw-alias-label-tertiary, #7d8596);',
            '  opacity: 0.68;',
            '  border-right: 1px solid var(--b-agy-line, rgba(15, 23, 42, 0.08));',
            '  overflow: hidden;',
            '}',
            '.beauty-code-lines {',
            '  display: inline-flex;',
            '  align-items: center;',
            '  margin-left: 8px;',
            '  padding: 1px 6px;',
            '  border-radius: 5px;',
            '  font-size: 11px;',
            '  line-height: 16px;',
            '  font-variant-numeric: tabular-nums;',
            '  color: var(--dsw-alias-label-tertiary, #7d8596);',
            '  background: color-mix(in srgb, var(--dsw-alias-label-primary) 5%, transparent);',
            '}',
            'html[data-beautify-code-lineno="1"] [data-code-block-banner] {',
            '  border-bottom: 1px solid var(--b-agy-line, rgba(15, 23, 42, 0.08)) !important;',
            '}',
          ].join('\n'),
          'beauty-code-lineno-style',
        );

        const enhancePre = (pre) => {
          if (!pre || !pre.isConnected) return;
          if (pre.closest('[data-code-preview], [class*="_3R73eq_preview"], [data-read], [data-diff], [data-terminal], [data-line-numbers]')) return;
          const code = pre.querySelector('code');
          if (!code) return;

          const text = code.textContent || '';
          const rawLines = text.split('\n');
          const count = Math.max(1, text.endsWith('\n') ? rawLines.length - 1 : rawLines.length);
          if (count > 1500) return;
          const prevCount = Number(pre.getAttribute('data-beauty-lines') || 0);
          if (prevCount === count && pre.querySelector(':scope > .beauty-code-gutter')) return;

          const cs = getComputedStyle(pre);
          pre.setAttribute('data-beauty-lineno', '1');
          pre.setAttribute('data-beauty-lines', String(count));
          pre.style.setProperty('--b-lineno-ch', Math.max(2, String(count).length) + 'ch');

          let gutter = pre.querySelector(':scope > .beauty-code-gutter');
          if (!gutter) {
            gutter = doc.createElement('span');
            gutter.className = 'beauty-code-gutter';
            gutter.setAttribute('data-beautify-owned', '');
            gutter.setAttribute('aria-hidden', 'true');
            pre.prepend(gutter);
          }
          gutter.style.paddingTop = cs.paddingTop;
          gutter.style.fontSize = cs.fontSize;
          gutter.style.lineHeight = cs.lineHeight;
          gutter.style.fontFamily = cs.fontFamily;

          const nums = new Array(count);
          for (let i = 0; i < count; i++) nums[i] = i + 1;
          gutter.textContent = nums.join('\n');

          const blockRoot = pre.closest('[data-code-block-content]')?.parentElement;
          const banner = blockRoot && blockRoot.querySelector('[data-code-block-banner]');
          if (banner) {
            const host = banner.querySelector('[class*="heading"], [class*="infostring"]') || banner.firstElementChild;
            if (host) {
              let badge = host.querySelector('.beauty-code-lines');
              if (!badge) {
                badge = doc.createElement('span');
                badge.className = 'beauty-code-lines';
                badge.setAttribute('data-beautify-owned', '');
                host.appendChild(badge);
              }
              badge.textContent = count + ' 行';
            }
          }
        };

        const PRE_SEL = '[data-chat-flow] [data-code-block-content] pre, [data-chat-flow] pre';
        const pending = new Set();
        let rafId = 0;

        const scheduleFlush = () => {
          if (rafId) return;
          rafId = requestAnimationFrame(() => {
            rafId = 0;
            for (const pre of pending) enhancePre(pre);
            pending.clear();
          });
        };

        const mo = new MutationObserver((records) => {
          let added = false;
          for (const r of records) {
            if (r.target && r.target.closest && r.target.closest('[data-code-preview], [class*="_3R73eq_preview"], [data-textpreview-content]')) {
              continue;
            }
            for (const n of r.addedNodes) {
              if (n.nodeType !== 1 || n.hasAttribute('data-beautify-owned')) continue;
              if (n.matches && n.matches(PRE_SEL)) {
                pending.add(n);
                added = true;
              } else if (n.querySelectorAll) {
                for (const p of n.querySelectorAll(PRE_SEL)) {
                  pending.add(p);
                  added = true;
                }
              }
            }
          }
          if (added) scheduleFlush();
        });
        mo.observe(doc.body, { childList: true, subtree: true });

        for (const p of doc.querySelectorAll(PRE_SEL)) enhancePre(p);

        env.dispose(() => {
          mo.disconnect();
          if (rafId) cancelAnimationFrame(rafId);
          pending.clear();
          for (const el of doc.querySelectorAll('.beauty-code-gutter, .beauty-code-lines')) el.remove();
          for (const pre of doc.querySelectorAll('pre[data-beauty-lineno]')) {
            pre.removeAttribute('data-beauty-lineno');
            pre.removeAttribute('data-beauty-lines');
            pre.style.removeProperty('--b-lineno-ch');
          }
        });
      },
    };

/* features/chat/file-preview-first.js — Click file in conversation flow to expand preview first + far-right sidebar button */
    const filePreviewFirst = {
      id: 'file-preview-first',
      title: '文件点击优先预览',
      defaultOn: true,
      setup(env) {
        const doc = document;
        doc.documentElement.setAttribute('data-beautify-file-preview', '1');
        env.dispose(() => doc.documentElement.removeAttribute('data-beautify-file-preview'));

        env.style(
          [
            'html[data-beautify-file-preview="1"] [class*="hKdVjq_root"] [data-disclosure-row][data-expandable] button[class*="hKdVjq_fileLink"] {',
            '  text-decoration: none !important;',
            '}',
            '.beauty-open-sidebar-btn {',
            '  display: inline-flex;',
            '  align-items: center;',
            '  gap: 4px;',
            '  height: 24px;',
            '  padding: 0 8px;',
            '  border-radius: 6px;',
            '  font-size: 11px;',
            '  font-weight: 500;',
            '  line-height: 1;',
            '  white-space: nowrap;',
            '  flex: none;',
            '  cursor: pointer;',
            '  border: 1px solid var(--b-agy-line, rgba(15, 23, 42, 0.1));',
            '  background: var(--dsw-alias-bg-layer-2, #ffffff);',
            '  color: var(--dsw-alias-label-secondary, #4b5563);',
            '  transition: background-color 140ms ease, border-color 140ms ease, color 140ms ease, transform 120ms cubic-bezier(0.23, 1, 0.32, 1);',
            '}',
            'body[data-ds-dark-theme] .beauty-open-sidebar-btn {',
            '  background: #1e222b;',
            '  color: var(--dsw-alias-label-secondary, #d1d5db);',
            '}',
            '@media (hover: hover) and (pointer: fine) {',
            '  .beauty-open-sidebar-btn:hover {',
            '    border-color: var(--b-agy-line-strong, rgba(15, 23, 42, 0.2));',
            '    background: color-mix(in srgb, var(--dsw-alias-label-primary) 5%, var(--dsw-alias-bg-layer-2, #ffffff));',
            '    color: var(--dsw-alias-label-primary, #111827);',
            '  }',
            '  body[data-ds-dark-theme] .beauty-open-sidebar-btn:hover {',
            '    background: #262b36;',
            '    color: var(--dsw-alias-label-primary, #f3f4f6);',
            '  }',
            '}',
            '.beauty-open-sidebar-btn:active {',
            '  transform: scale(0.95);',
            '}',
            '.beauty-open-sidebar-btn:focus-visible {',
            '  outline: 2px solid var(--b-accent, #4f8dff);',
            '  outline-offset: 1px;',
            '}',
            '.beauty-open-sidebar-btn svg {',
            '  width: 13px;',
            '  height: 13px;',
            '  flex: none;',
            '}',
            '.beauty-open-sidebar-bar {',
            '  display: flex;',
            '  justify-content: flex-end;',
            '  padding: 6px 10px 4px;',
            '}',
            '@media (prefers-reduced-motion: reduce) {',
            '  .beauty-open-sidebar-btn {',
            '    transition-duration: 1ms !important;',
            '    transform: none !important;',
            '  }',
            '}',
          ].join('\n'),
          'beauty-file-preview-style',
        );

        const openInSidebar = (root) => {
          const link = root && root.querySelector('button[class*="hKdVjq_fileLink"]');
          if (!link) return;
          link.__beautyPassThrough = true;
          try {
            link.click();
          } finally {
            link.__beautyPassThrough = false;
          }
        };

        const createOpenSidebarBtn = (root) => {
          const btn = doc.createElement('button');
          btn.type = 'button';
          btn.className = 'beauty-open-sidebar-btn';
          btn.setAttribute('data-beautify-owned', '');
          btn.title = '在侧边栏打开';
          btn.setAttribute('aria-label', '在侧边栏打开');
          btn.innerHTML =
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
            '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M15 3v18"/><path d="m8 9 3 3-3 3"/>' +
            '</svg><span>侧边栏</span>';
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            openInSidebar(root);
          });
          return btn;
        };

        const syncRoot = (root) => {
          if (!root || !root.isConnected) return;
          if (!root.querySelector('button[class*="hKdVjq_fileLink"]')) return;
          const bodyWrap = root.querySelector('[class*="hKdVjq_bodyWrap"]');
          if (!bodyWrap || bodyWrap.querySelector('.beauty-open-sidebar-btn')) return;

          const actions = bodyWrap.querySelector('[data-read] [class*="_actions_"], [data-diff] [class*="_actions_"]');
          if (actions) {
            actions.appendChild(createOpenSidebarBtn(root));
            return;
          }
          const header = bodyWrap.querySelector('[data-read] > [class*="_header_"], [data-diff] > [class*="_header_"], [data-search] > [class*="_header_"]');
          if (header) {
            header.appendChild(createOpenSidebarBtn(root));
            return;
          }
          const bar = doc.createElement('div');
          bar.className = 'beauty-open-sidebar-bar';
          bar.setAttribute('data-beautify-owned', '');
          bar.appendChild(createOpenSidebarBtn(root));
          bodyWrap.prepend(bar);
        };

        env.on(
          doc,
          'click',
          (e) => {
            if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            const btn = e.target && e.target.closest ? e.target.closest('button[class*="hKdVjq_fileLink"]') : null;
            if (!btn || btn.__beautyPassThrough) return;
            const row = btn.closest('[data-disclosure-row][data-expandable]');
            if (!row || !row.closest('[class*="hKdVjq_root"]')) return;
            e.preventDefault();
            e.stopImmediatePropagation();
            e.stopPropagation();
            row.click();
          },
          true,
        );

        const pendingRoots = new Set();
        let raf = 0;
        const scheduleFlush = () => {
          if (raf) return;
          raf = requestAnimationFrame(() => {
            raf = 0;
            for (const root of pendingRoots) syncRoot(root);
            pendingRoots.clear();
          });
        };

        const mo = new MutationObserver((records) => {
          let added = false;
          for (const r of records) {
            for (const n of r.addedNodes) {
              if (n.nodeType !== 1 || n.hasAttribute('data-beautify-owned')) continue;
              const directRoot = n.closest && n.closest('[class*="hKdVjq_root"]');
              if (directRoot && (n.matches?.('[class*="hKdVjq_bodyWrap"]') || n.querySelector?.('[class*="hKdVjq_bodyWrap"]'))) {
                pendingRoots.add(directRoot);
                added = true;
              } else if (n.querySelectorAll) {
                for (const bw of n.querySelectorAll('[class*="hKdVjq_bodyWrap"]')) {
                  const rt = bw.closest('[class*="hKdVjq_root"]');
                  if (rt) {
                    pendingRoots.add(rt);
                    added = true;
                  }
                }
              }
            }
          }
          if (added) scheduleFlush();
        });
        mo.observe(doc.body, { childList: true, subtree: true });
        for (const root of doc.querySelectorAll('[class*="hKdVjq_root"]')) syncRoot(root);

        env.dispose(() => {
          mo.disconnect();
          if (raf) cancelAnimationFrame(raf);
          pendingRoots.clear();
          for (const el of doc.querySelectorAll('.beauty-open-sidebar-btn, .beauty-open-sidebar-bar')) {
            el.remove();
          }
        });
      },
    };

/* features/chat/file-chips.js — Antigravity-style inline file micro-cards & large borderless file-type SVG icons */
    const fileChips = {
      id: 'file-chips',
      title: '文件卡片与类型图标',
      defaultOn: true,
      setup(env) {
        const doc = document;
        doc.documentElement.setAttribute('data-beautify-file-chips', '1');
        env.dispose(() => {
          doc.documentElement.removeAttribute('data-beautify-file-chips');
          if (window.__dshBeautifyFileIcon === iconForPath) delete window.__dshBeautifyFileIcon;
        });

        const textGlyph = (text, fontSize = 11.2, viewW = 18) =>
          '<svg viewBox="0 0 ' +
          viewW +
          ' 16" aria-hidden="true">' +
          '<text x="' +
          viewW / 2 +
          '" y="12.2" text-anchor="middle" font-size="' +
          fontSize +
          '" font-weight="800" letter-spacing="-0.4" font-family="ui-sans-serif,system-ui,-apple-system,Segoe UI,sans-serif" fill="currentColor">' +
          text +
          '</text></svg>';

        const ICONS = {
          js: { light: '#CA8A04', dark: '#F7DF1E', svg: textGlyph('JS', 11.2, 18) },
          ts: { light: '#2563EB', dark: '#60A5FA', svg: textGlyph('TS', 11.2, 18) },
          md: {
            light: '#0284C7',
            dark: '#38BDF8',
            svg:
              '<svg viewBox="0 0 18 16" aria-hidden="true">' +
              '<path d="M1.2 12.5V3.5h2.2l2.6 3.5 2.6-3.5h2.2v9h-2V6.8L6 10.4 3.2 6.8v5.7zM14.4 3.5v5.8h1.8l-2.8 3.2-2.8-3.2h1.8V3.5z" fill="currentColor"/>' +
              '</svg>',
          },
          java: {
            light: '#DC2626',
            dark: '#F87171',
            svg:
              '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
              '<path d="M6.2 2.2c-.8 1 .8 1.8 0 2.8M9.5 1.8c-.8 1 .8 1.8 0 2.8"/>' +
              '<path d="M3.2 7h7.6v3.4a3.2 3.2 0 0 1-3.2 3.2H6.4a3.2 3.2 0 0 1-3.2-3.2V7Z"/>' +
              '<path d="M10.8 7.6h1.3a1.6 1.6 0 0 1 0 3.2h-1.3"/>' +
              '</svg>',
          },
          class: { light: '#EA580C', dark: '#FB923C', svg: textGlyph('CL', 10.6, 18) },
          xml: {
            light: '#0D9488',
            dark: '#2DD4BF',
            svg:
              '<svg viewBox="0 0 18 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
              '<path d="M5.2 4.2 1.6 8l3.6 3.8M12.8 4.2 16.4 8l-3.6 3.8M10.2 2.8 7.8 13.2"/>' +
              '</svg>',
          },
          html: {
            light: '#EA580C',
            dark: '#FB923C',
            svg:
              '<svg viewBox="0 0 18 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
              '<path d="M5.5 4.2 1.8 8l3.7 3.8M12.5 4.2 16.2 8l-3.7 3.8M10.2 2.8 7.8 13.2"/>' +
              '</svg>',
          },
          smali: { light: '#15803D', dark: '#4ADE80', svg: textGlyph('SM', 10.2, 19) },
          dex: { light: '#059669', dark: '#34D399', svg: textGlyph('DEX', 8.6, 20) },
          apk: {
            light: '#16A34A',
            dark: '#4ADE80',
            svg:
              '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
              '<path d="M5.2 3.2 4 1.6M10.8 3.2 12 1.6"/>' +
              '<path d="M3 10.5V8a5 5 0 0 1 10 0v2.5a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 3 10.5Z"/>' +
              '<circle cx="6" cy="7.5" r=".7" fill="currentColor" stroke="none"/><circle cx="10" cy="7.5" r=".7" fill="currentColor" stroke="none"/>' +
              '</svg>',
          },
          c: { light: '#2563EB', dark: '#60A5FA', svg: textGlyph('C', 12.5, 16) },
          cpp: { light: '#0284C7', dark: '#38BDF8', svg: textGlyph('C++', 9.4, 21) },
          cs: { light: '#7C3AED', dark: '#A78BFA', svg: textGlyph('C#', 11.0, 18) },
          py: { light: '#2563EB', dark: '#60A5FA', svg: textGlyph('PY', 11.0, 18) },
          kt: { light: '#7C3AED', dark: '#C084FC', svg: textGlyph('KT', 10.8, 18) },
          rs: { light: '#C2410C', dark: '#FB923C', svg: textGlyph('RS', 10.8, 18) },
          go: { light: '#0891B2', dark: '#22D3EE', svg: textGlyph('GO', 10.8, 18) },
          swift: { light: '#EA580C', dark: '#FB923C', svg: textGlyph('SW', 10.2, 19) },
          php: { light: '#4F46E5', dark: '#818CF8', svg: textGlyph('PHP', 8.6, 20) },
          rb: { light: '#DC2626', dark: '#F87171', svg: textGlyph('RB', 10.8, 18) },
          dart: { light: '#0284C7', dark: '#38BDF8', svg: textGlyph('DT', 10.8, 18) },
          lua: { light: '#2563EB', dark: '#60A5FA', svg: textGlyph('LUA', 8.6, 20) },
          sql: { light: '#7C3AED', dark: '#A78BFA', svg: textGlyph('SQL', 8.6, 20) },
          vue: { light: '#059669', dark: '#34D399', svg: textGlyph('VU', 10.8, 18) },
          svelte: { light: '#EA580C', dark: '#FB923C', svg: textGlyph('SV', 10.8, 18) },
          pdf: { light: '#DC2626', dark: '#F87171', svg: textGlyph('PDF', 8.6, 20) },
          bin: { light: '#7C3AED', dark: '#A78BFA', svg: textGlyph('01', 10.8, 18) },
          json: {
            light: '#B45309',
            dark: '#FBBF24',
            svg:
              '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
              '<path d="M5.5 2.4C4.1 2.4 3.8 3.2 3.8 4.4v1.9c0 .9-.6 1.4-1.4 1.7.8.3 1.4.8 1.4 1.7v1.9c0 1.2.3 2 1.7 2"/>' +
              '<path d="M10.5 2.4c1.4 0 1.7.8 1.7 2v1.9c0 .9.6 1.4 1.4 1.7-.8.3-1.4.8-1.4 1.7v1.9c0 1.2-.3 2-1.7 2"/>' +
              '</svg>',
          },
          css: {
            light: '#7C3AED',
            dark: '#A78BFA',
            svg:
              '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true">' +
              '<path d="M3 5.8h10M2.2 10.2h10M6.4 2.4 4.8 13.6M11.2 2.4 9.6 13.6"/>' +
              '</svg>',
          },
          sh: {
            light: '#15803D',
            dark: '#4ADE80',
            svg:
              '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
              '<path d="m3 4.8 3.6 3.2L3 11.2M8.4 11.5h4.8"/>' +
              '</svg>',
          },
          cfg: {
            light: '#4F46E5',
            dark: '#818CF8',
            svg:
              '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" aria-hidden="true">' +
              '<path d="M2 5h12M2 11h12"/><circle cx="5.8" cy="5" r="1.8" fill="currentColor"/><circle cx="10.2" cy="11" r="1.8" fill="currentColor"/>' +
              '</svg>',
          },
          img: {
            light: '#059669',
            dark: '#34D399',
            svg:
              '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
              '<rect x="1.8" y="2.4" width="12.4" height="11.2" rx="2.2"/><circle cx="5.6" cy="6" r="1.1"/><path d="m2.8 11.6 3.4-3.3 2.5 2.4 1.9-1.7 2.6 2.6"/>' +
              '</svg>',
          },
          zip: {
            light: '#B45309',
            dark: '#FBBF24',
            svg:
              '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
              '<path d="M2.5 4.2h11v8.6a1.2 1.2 0 0 1-1.2 1.2H3.7a1.2 1.2 0 0 1-1.2-1.2V4.2Z"/><path d="M2.5 4.2 4.2 2h7.6l1.7 2.2M8 4.2v9.8M6.5 6.8h3M6.5 9.4h3"/>' +
              '</svg>',
          },
          txt: {
            light: '#475569',
            dark: '#94A3B8',
            svg:
              '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
              '<path d="M3.5 2h6l3 3v9a1 1 0 0 1-1 1h-8a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1Z"/><path d="M5.5 8h5M5.5 11h3.5"/>' +
              '</svg>',
          },
          folder: {
            light: '#D97706',
            dark: '#FBBF24',
            svg:
              '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round" aria-hidden="true">' +
              '<path d="M1.8 4.2A1.4 1.4 0 0 1 3.2 2.8h3l1.4 1.4h5.2a1.4 1.4 0 0 1 1.4 1.4v6.2a1.4 1.4 0 0 1-1.4 1.4H3.2a1.4 1.4 0 0 1-1.4-1.4V4.2Z"/>' +
              '</svg>',
          },
          file: {
            light: '#64748B',
            dark: '#94A3B8',
            svg:
              '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
              '<path d="M3.5 2h6l3 3v9a1 1 0 0 1-1 1h-8a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1Z"/>' +
              '</svg>',
          },
        };

        const EXT_MAP = {
          js: 'js', mjs: 'js', cjs: 'js', jsx: 'js',
          ts: 'ts', mts: 'ts', cts: 'ts', tsx: 'ts',
          md: 'md', mdx: 'md', markdown: 'md',
          java: 'java', gradle: 'java',
          class: 'class', jar: 'class',
          xml: 'xml', xsd: 'xml', xsl: 'xml', plist: 'xml', axml: 'xml', xaml: 'xml', manifest: 'xml',
          html: 'html', htm: 'html', svg: 'html',
          smali: 'smali',
          dex: 'dex', odex: 'dex', vdex: 'dex',
          apk: 'apk', aab: 'apk',
          c: 'c', h: 'c',
          cpp: 'cpp', cc: 'cpp', cxx: 'cpp', hpp: 'cpp', hh: 'cpp', hxx: 'cpp',
          cs: 'cs', csx: 'cs', csproj: 'cs', sln: 'cs',
          py: 'py', pyw: 'py', pyi: 'py', ipynb: 'py',
          kt: 'kt', kts: 'kt',
          rs: 'rs', go: 'go', swift: 'swift', php: 'php', rb: 'rb', dart: 'dart', lua: 'lua',
          sql: 'sql', vue: 'vue', svelte: 'svelte',
          json: 'json', jsonc: 'json', json5: 'json',
          css: 'css', scss: 'css', sass: 'css', less: 'css',
          sh: 'sh', bash: 'sh', zsh: 'sh', ps1: 'sh', bat: 'sh', cmd: 'sh',
          yml: 'cfg', yaml: 'cfg', toml: 'cfg', env: 'cfg', ini: 'cfg', conf: 'cfg', properties: 'cfg', gitignore: 'cfg', dockerfile: 'cfg', makefile: 'cfg',
          so: 'bin', dll: 'bin', exe: 'bin', elf: 'bin', bin: 'bin', wasm: 'bin',
          png: 'img', jpg: 'img', jpeg: 'img', gif: 'img', webp: 'img', ico: 'img', avif: 'img',
          pdf: 'pdf',
          zip: 'zip', tar: 'zip', gz: 'zip', '7z': 'zip', rar: 'zip',
          txt: 'txt', log: 'txt',
        };

        const iconForPath = (raw) => {
          const clean = String(raw || '')
            .trim()
            .replace(/^["'`(]+|["'`)]+$/g, '')
            .split(/[?#]/)[0]
            .replace(/:\d+(?::\d+)?(?:-\d+)?$/, '');
          if (!clean) return { key: 'file', ...ICONS.file };
          if (clean.endsWith('/') || clean.endsWith('\\')) return { key: 'folder', ...ICONS.folder };
          const base = clean.split(/[\\/]/).pop() || clean;
          const dot = base.lastIndexOf('.');
          const ext = dot >= 0 ? base.slice(dot + 1).toLowerCase() : base.toLowerCase();
          const key = EXT_MAP[ext] || 'file';
          return { key, ...(ICONS[key] || ICONS.file) };
        };
        window.__dshBeautifyFileIcon = iconForPath;

        env.style(
          [
            /* ---- Differentiate non-clickable inline <code> from clickable file cards ---- */
            'html[data-beautify-file-chips="1"] [class*="_markdown_"] :not(pre) > code {',
            '  border: none !important;',
            '  box-shadow: none !important;',
            '  background-color: rgba(15, 23, 42, 0.055) !important;',
            '  color: var(--dsw-alias-label-secondary, #475569) !important;',
            '  border-radius: 4px !important;',
            '  padding: 0.5px 5px !important;',
            '}',
            'html[data-beautify-file-chips="1"] body[data-ds-dark-theme] [class*="_markdown_"] :not(pre) > code {',
            '  background-color: rgba(255, 255, 255, 0.065) !important;',
            '  color: var(--dsw-alias-label-secondary, #b4bac6) !important;',
            '}',
            'html[data-beautify-file-chips="1"] [class*="_markdown_"] :not(pre) > code:has(> button[class*="_fileMention_"], > button[class*="_fileLink_"]) {',
            '  background: transparent !important;',
            '  border: none !important;',
            '  padding: 0 !important;',
            '}',
            'html[data-beautify-file-chips="1"] button[class*="_fileMention_"],',
            'html[data-beautify-file-chips="1"] button[class*="_fileLink_"],',
            'html[data-beautify-file-chips="1"] [class*="_refChip_"][data-beauty-file-chip="1"] {',
            '  display: inline-flex !important;',
            '  align-items: center !important;',
            '  gap: 5px !important;',
            '  vertical-align: -2px !important;',
            '  padding: 1px 8px 1px 6px !important;',
            '  margin: 0 2px !important;',
            '  border-radius: 6px !important;',
            '  border: 1px solid var(--b-agy-line, rgba(15, 23, 42, 0.1)) !important;',
            '  background: rgba(15, 23, 42, 0.04) !important;',
            '  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.05) !important;',
            '  color: var(--dsw-alias-label-primary, #0F172A) !important;',
            '  font-size: 0.92em !important;',
            '  line-height: 1.45 !important;',
            '  font-weight: 500 !important;',
            '  cursor: pointer !important;',
            '  text-decoration: none !important;',
            '  transition: background-color 140ms ease, border-color 140ms ease, transform 120ms cubic-bezier(0.23, 1, 0.32, 1) !important;',
            '}',
            'html[data-beautify-file-chips="1"] body[data-ds-dark-theme] button[class*="_fileMention_"],',
            'html[data-beautify-file-chips="1"] body[data-ds-dark-theme] button[class*="_fileLink_"],',
            'html[data-beautify-file-chips="1"] body[data-ds-dark-theme] [class*="_refChip_"][data-beauty-file-chip="1"] {',
            '  background: rgba(255, 255, 255, 0.055) !important;',
            '  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08) !important;',
            '  color: var(--dsw-alias-label-primary, #F2F4F8) !important;',
            '}',
            '@media (hover: hover) and (pointer: fine) {',
            '  html[data-beautify-file-chips="1"] button[class*="_fileMention_"]:hover,',
            '  html[data-beautify-file-chips="1"] button[class*="_fileLink_"]:hover,',
            '  html[data-beautify-file-chips="1"] [class*="_refChip_"][data-beauty-file-chip="1"]:hover {',
            '    background: rgba(15, 23, 42, 0.075) !important;',
            '    border-color: color-mix(in srgb, var(--b-accent, #4f8dff) 48%, var(--b-agy-line-strong, rgba(15, 23, 42, 0.18))) !important;',
            '    text-decoration: none !important;',
            '  }',
            '  html[data-beautify-file-chips="1"] body[data-ds-dark-theme] button[class*="_fileMention_"]:hover,',
            '  html[data-beautify-file-chips="1"] body[data-ds-dark-theme] button[class*="_fileLink_"]:hover,',
            '  html[data-beautify-file-chips="1"] body[data-ds-dark-theme] [class*="_refChip_"][data-beauty-file-chip="1"]:hover {',
            '    background: rgba(255, 255, 255, 0.095) !important;',
            '  }',
            '}',
            'html[data-beautify-file-chips="1"] button[class*="_fileMention_"]:active,',
            'html[data-beautify-file-chips="1"] button[class*="_fileLink_"]:active,',
            'html[data-beautify-file-chips="1"] [class*="_refChip_"][data-beauty-file-chip="1"]:active {',
            '  transform: scale(0.975);',
            '}',
            'html[data-beautify-file-chips="1"] button[class*="_fileMention_"]:focus-visible,',
            'html[data-beautify-file-chips="1"] button[class*="_fileLink_"]:focus-visible,',
            'html[data-beautify-file-chips="1"] [class*="_refChip_"][data-beauty-file-chip="1"]:focus-visible {',
            '  outline: 2px solid var(--b-accent, #4f8dff);',
            '  outline-offset: 1px;',
            '}',
            'html[data-beautify-file-chips="1"] [data-beauty-file-chip="1"] [class*="_linkIcon_"],',
            'html[data-beautify-file-chips="1"] [data-beauty-file-chip="1"] [data-beauty-host-icon="1"],',
            'html[data-beautify-file-chips="1"] [data-beauty-file-chip="1"] > svg:not([data-beautify-owned]) {',
            '  display: none !important;',
            '}',
            'html[data-beautify-file-chips="1"] button[class*="hKdVjq_fileLink"][data-beauty-file-chip="1"] {',
            '  display: inline-flex !important;',
            '  align-items: center !important;',
            '  gap: 5px !important;',
            '  height: 22px !important;',
            '  padding: 0 7px 0 5px !important;',
            '  border-radius: 6px !important;',
            '  border: 1px solid var(--b-agy-line, rgba(15, 23, 42, 0.09)) !important;',
            '  background: color-mix(in srgb, var(--dsw-alias-label-primary) 4.2%, transparent) !important;',
            '  color: var(--dsw-alias-label-primary) !important;',
            '  text-decoration: none !important;',
            '  transition: background-color 140ms ease, border-color 140ms ease, transform 120ms cubic-bezier(0.23, 1, 0.32, 1) !important;',
            '}',
            '@media (hover: hover) and (pointer: fine) {',
            '  html[data-beautify-file-chips="1"] button[class*="hKdVjq_fileLink"][data-beauty-file-chip="1"]:hover {',
            '    background: color-mix(in srgb, var(--dsw-alias-label-primary) 7.5%, transparent) !important;',
            '    border-color: var(--b-agy-line-strong, rgba(15, 23, 42, 0.16)) !important;',
            '  }',
            '}',
            'html[data-beautify-file-chips="1"] [class*="HOHHba_path"][data-beauty-file-chip="1"] {',
            '  display: inline-flex !important;',
            '  align-items: center !important;',
            '  gap: 6px !important;',
            '}',
            '.beauty-ftype-ic {',
            '  display: inline-flex;',
            '  align-items: center;',
            '  justify-content: center;',
            '  min-width: 14px;',
            '  height: 14px;',
            '  flex: none;',
            '  color: var(--ft-light);',
            '}',
            'body[data-ds-dark-theme] .beauty-ftype-ic {',
            '  color: var(--ft-dark);',
            '}',
            '.beauty-ftype-ic svg {',
            '  height: 13px;',
            '  width: auto;',
            '  min-width: 13px;',
            '  max-width: 18px;',
            '  display: block;',
            '}',
            '@media (prefers-reduced-motion: reduce) {',
            '  html[data-beautify-file-chips="1"] button[class*="_fileMention_"],',
            '  html[data-beautify-file-chips="1"] button[class*="_fileLink_"],',
            '  html[data-beautify-file-chips="1"] [class*="_refChip_"][data-beauty-file-chip="1"],',
            '  html[data-beautify-file-chips="1"] button[class*="hKdVjq_fileLink"][data-beauty-file-chip="1"] {',
            '    transition-duration: 1ms !important;',
            '    transform: none !important;',
            '  }',
            '}',
          ].join('\n'),
          'beauty-file-chips-style',
        );

        const iconTemplateCache = new Map();
        const getIconNode = (meta) => {
          let tpl = iconTemplateCache.get(meta.key);
          if (!tpl) {
            tpl = doc.createElement('span');
            tpl.className = 'beauty-ftype-ic';
            tpl.setAttribute('data-beautify-owned', '');
            tpl.setAttribute('aria-hidden', 'true');
            tpl.style.setProperty('--ft-light', meta.light);
            tpl.style.setProperty('--ft-dark', meta.dark);
            tpl.innerHTML = meta.svg;
            iconTemplateCache.set(meta.key, tpl);
          }
          return tpl.cloneNode(true);
        };

        const applyChip = (el) => {
          if (!el || !el.isConnected) return;
          const rawPath = el.getAttribute('title') || el.textContent || '';
          const isFolderHint =
            el.getAttribute('data-kind') === 'folder' ||
            el.getAttribute('data-type') === 'directory' ||
            /folder|dir/i.test(String(el.className || '')) ||
            Array.from(el.querySelectorAll('svg')).some(
              (s) => !s.closest('.beauty-ftype-ic') && /folder/i.test(String(s.getAttribute('class') || '') + ' ' + String(s.getAttribute('data-icon') || '')),
            );
          const meta = isFolderHint ? { key: 'folder', ...ICONS.folder } : iconForPath(rawPath);
          /* Hide any native leading icon inside the chip so two icons never appear side-by-side. */
          for (const child of Array.from(el.children)) {
            if (child.classList && child.classList.contains('beauty-ftype-ic')) continue;
            if (child.tagName === 'BUTTON' || (child.querySelector && child.querySelector('button'))) continue;
            const hasSvg = child.tagName === 'svg' || child.tagName === 'SVG' || !!(child.querySelector && child.querySelector('svg'));
            const txt = (child.textContent || '').trim();
            if (hasSvg && !txt) child.setAttribute('data-beauty-host-icon', '1');
          }
          if (el.getAttribute('data-beauty-file-key') === meta.key && el.querySelector(':scope > .beauty-ftype-ic')) {
            return;
          }
          for (const old of el.querySelectorAll(':scope > .beauty-ftype-ic')) old.remove();
          el.prepend(getIconNode(meta));
          el.setAttribute('data-beauty-file-chip', '1');
          el.setAttribute('data-beauty-file-key', meta.key);
        };

        const CHIP_SEL = 'button[class*="_fileMention_"], button[class*="_fileLink_"], button[class*="hKdVjq_fileLink"], [class*="HOHHba_path"]';
        const REF_SEL = '[class*="_refChip_"]:not([class*="_slashChip_"])';

        const collectChipsIn = (root, outLinks, outRefs) => {
          if (!root || root.nodeType !== 1) return;
          if (root.hasAttribute('data-beautify-owned')) return;
          if (root.matches && root.matches(CHIP_SEL)) outLinks.add(root);
          else if (root.matches && root.matches(REF_SEL)) outRefs.add(root);
          if (root.querySelectorAll) {
            for (const el of root.querySelectorAll(CHIP_SEL)) outLinks.add(el);
            for (const el of root.querySelectorAll(REF_SEL)) outRefs.add(el);
          }
        };

        const pendingLinks = new Set();
        const pendingRefs = new Set();
        let rafId = 0;
        let idleId = 0;
        let disposed = false;

        const scheduleIdle = (fn) => {
          if (typeof requestIdleCallback === 'function') {
            idleId = requestIdleCallback(fn, { timeout: 120 });
          } else {
            idleId = setTimeout(fn, 16);
          }
        };

        const cancelIdle = () => {
          if (!idleId) return;
          if (typeof cancelIdleCallback === 'function') cancelIdleCallback(idleId);
          else clearTimeout(idleId);
          idleId = 0;
        };

        const processBatch = (limit, fromTail) => {
          let count = 0;
          if (pendingLinks.size > 0) {
            const arr = fromTail && pendingLinks.size > limit ? Array.from(pendingLinks).slice(-limit) : Array.from(pendingLinks);
            for (const el of arr) {
              if (count >= limit) break;
              pendingLinks.delete(el);
              applyChip(el);
              count++;
            }
          }
          if (count < limit && pendingRefs.size > 0) {
            const arr = fromTail && pendingRefs.size > (limit - count) ? Array.from(pendingRefs).slice(-(limit - count)) : Array.from(pendingRefs);
            for (const el of arr) {
              if (count >= limit) break;
              pendingRefs.delete(el);
              const txt = (el.getAttribute('title') || el.textContent || '').trim();
              if (/[./\\]/.test(txt)) applyChip(el);
              count++;
            }
          }
        };

        const drainQueue = () => {
          if (disposed) return;
          if (pendingLinks.size === 0 && pendingRefs.size === 0) return;
          if (window.__dshBeautifySwitching) {
            scheduleIdle(drainQueue);
            return;
          }
          processBatch(24, false);
          if (pendingLinks.size > 0 || pendingRefs.size > 0) scheduleIdle(drainQueue);
        };

        const scheduleFlush = () => {
          if (rafId) return;
          rafId = requestAnimationFrame(() => {
            rafId = 0;
            if (disposed) return;
            processBatch(16, true);
            if (pendingLinks.size > 0 || pendingRefs.size > 0) scheduleIdle(drainQueue);
          });
        };

        const mo = new MutationObserver((records) => {
          let added = false;
          for (const r of records) {
            for (const n of r.addedNodes) {
              if (n.nodeType !== 1) continue;
              collectChipsIn(n, pendingLinks, pendingRefs);
              added = true;
            }
          }
          if (added && (pendingLinks.size > 0 || pendingRefs.size > 0)) scheduleFlush();
        });
        mo.observe(doc.body, { childList: true, subtree: true });

        collectChipsIn(doc.body, pendingLinks, pendingRefs);
        processBatch(16, true);
        if (pendingLinks.size > 0 || pendingRefs.size > 0) scheduleIdle(drainQueue);

        env.dispose(() => {
          disposed = true;
          mo.disconnect();
          if (rafId) cancelAnimationFrame(rafId);
          cancelIdle();
          pendingLinks.clear();
          pendingRefs.clear();
          iconTemplateCache.clear();
          for (const el of doc.querySelectorAll('.beauty-ftype-ic')) el.remove();
          for (const el of doc.querySelectorAll('[data-beauty-host-icon]')) {
            el.removeAttribute('data-beauty-host-icon');
          }
          for (const el of doc.querySelectorAll('[data-beauty-file-chip]')) {
            el.removeAttribute('data-beauty-file-chip');
            el.removeAttribute('data-beauty-file-key');
          }
        });
      },
    };

/* features/sidebar-no-guide.js — Auto-close default "Start" (guide) tab when real content tabs open */
    const sidebarNoGuide = {
      id: 'sidebar-no-guide',
      title: '隐藏侧边栏默认开始页',
      defaultOn: true,
      setup(env) {
        const seen = new Map();
        const pendingClose = new Set();
        let unsub = null;

        const reconcile = (sr, isInitial) => {
          if (!sr || !sr.openTabs || typeof sr.openTabs.getSnapshot !== 'function') return;
          const tabs = sr.openTabs.getSnapshot();
          if (!Array.isArray(tabs)) return;

          const bySession = new Map();
          for (const t of tabs) {
            if (!t || !t.sessionId) continue;
            let group = bySession.get(t.sessionId);
            if (!group) {
              group = { guides: [], nonGuides: [] };
              bySession.set(t.sessionId, group);
            }
            if (t.kind === 'guide') group.guides.push(t);
            else group.nonGuides.push(t);
          }

          for (const sid of Array.from(seen.keys())) {
            if (!bySession.has(sid)) seen.delete(sid);
          }

          for (const [sid, group] of bySession) {
            const prev = seen.get(sid);
            const newNonGuide = group.nonGuides.some((t) => !prev || !prev.nonGuideIds.has(t.tabId));
            const userAddedGuide =
              !isInitial &&
              prev &&
              prev.nonGuideIds.size > 0 &&
              !newNonGuide &&
              group.guides.some((g) => !prev.guideIds.has(g.tabId));

            if (group.guides.length > 0 && group.nonGuides.length > 0 && !userAddedGuide) {
              for (const g of group.guides) {
                const key = sid + ':' + g.tabId;
                if (pendingClose.has(key)) continue;
                pendingClose.add(key);
                queueMicrotask(() => {
                  try {
                    if (typeof sr.closeIn === 'function') sr.closeIn(sid, g.tabId);
                  } catch (_) {
                  } finally {
                    pendingClose.delete(key);
                  }
                });
              }
            }

            seen.set(sid, {
              guideIds: new Set(group.guides.map((t) => t.tabId)),
              nonGuideIds: new Set(group.nonGuides.map((t) => t.tabId)),
            });
          }
        };

        const attach = () => {
          if (typeof unsub === 'function') {
            try {
              unsub();
            } catch (_) {}
            unsub = null;
          }
          const sr = window.__dshBeautifySidebarRight;
          if (sr && sr.openTabs && typeof sr.openTabs.subscribe === 'function') {
            unsub = sr.openTabs.subscribe(() => reconcile(sr, false));
            reconcile(sr, true);
          }
        };

        attach();
        env.on(window, NS + ':sidebar-ready', attach);
        env.dispose(() => {
          if (typeof unsub === 'function') {
            try {
              unsub();
            } catch (_) {}
            unsub = null;
          }
          seen.clear();
          pendingClose.clear();
        });
      },
    };

/* features/sidebar-file-nav.js — clickable path breadcrumbs + directory popover (no search box, no extra strip) */
    const sidebarFileNav = {
      id: 'sidebar-file-nav',
      title: '右侧边栏文件路径导航',
      defaultOn: true,
      setup(env) {
        const doc = document;
        doc.documentElement.setAttribute('data-beautify-file-nav', '1');
        env.dispose(() => doc.documentElement.removeAttribute('data-beautify-file-nav'));

        env.style(
          [
            'html[data-beautify-file-nav="1"] button[data-files-navigator-toggle],',
            'html[data-beautify-file-nav="1"] [class*="_3R73eq_content"] > [class*="_4EiRdG_navigator"],',
            'html[data-beautify-file-nav="1"] [class*="_3R73eq_content"] > [class*="_4EiRdG_overlay"] {',
            '  display: none !important;',
            '}',
            'html[data-beautify-file-nav="1"] [class*="_3R73eq_header"][data-beauty-fnav-host="1"] [data-textpreview-path] {',
            '  display: none !important;',
            '}',
            'html[data-beautify-file-nav="1"] [data-textpreview-content][data-beauty-switching="1"] {',
            '  opacity: 0.72;',
            '  transition: opacity 140ms cubic-bezier(0.23, 1, 0.32, 1);',
            '}',
            'html[data-beautify-file-nav="1"] [data-textpreview-content] {',
            '  transition: opacity 160ms cubic-bezier(0.23, 1, 0.32, 1);',
            '}',
            '.beauty-fnav-crumbs {',
            '  display: flex; align-items: center; gap: 2px; flex: 1 1 auto; min-width: 0;',
            '  overflow-x: auto; scrollbar-width: none; padding-right: 6px;',
            '}',
            '.beauty-fnav-crumbs::-webkit-scrollbar { display: none; }',
            '.beauty-fnav-crumb {',
            '  display: inline-flex; align-items: center; gap: 5px; height: 24px; padding: 0 6px;',
            '  border: none; border-radius: 6px; background: transparent;',
            '  color: var(--dsw-alias-label-secondary, #64748b);',
            '  font: 400 12px/1 var(--dsw-font-family, system-ui, sans-serif);',
            '  white-space: nowrap; cursor: pointer; flex: none;',
            '  transition: background-color 130ms ease, color 130ms ease, transform 110ms cubic-bezier(0.23, 1, 0.32, 1);',
            '}',
            '.beauty-fnav-crumb[data-current="1"] {',
            '  color: var(--dsw-alias-label-primary, #0f172a); font-weight: 500;',
            '}',
            'body[data-ds-dark-theme] .beauty-fnav-crumb[data-current="1"] {',
            '  color: var(--dsw-alias-label-primary, #f2f4f8);',
            '}',
            '@media (hover: hover) and (pointer: fine) {',
            '  .beauty-fnav-crumb:hover {',
            '    background: color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent);',
            '    color: var(--dsw-alias-label-primary);',
            '  }',
            '}',
            '.beauty-fnav-crumb:active { transform: scale(0.97); }',
            '.beauty-fnav-sep {',
            '  color: var(--dsw-alias-label-tertiary, #94a3b8); opacity: 0.65; font-size: 12px; user-select: none; flex: none;',
            '}',
            '.beauty-fnav-drop {',
            '  position: fixed; z-index: 2147482100; width: 280px; max-width: min(340px, 90vw); max-height: 360px;',
            '  display: flex; flex-direction: column; border-radius: 10px;',
            '  border: 1px solid var(--b-agy-line-strong, rgba(15, 23, 42, 0.14));',
            '  background: var(--dsw-alias-bg-layer-2, #ffffff);',
            '  box-shadow: 0 12px 32px -8px rgba(15, 23, 42, 0.22), 0 1px 3px rgba(15, 23, 42, 0.08);',
            '  color: var(--dsw-alias-label-primary, #0f172a); overflow: hidden;',
            '  animation: beauty-fnav-drop-in var(--b-dur-pop, 180ms) cubic-bezier(0.23, 1, 0.32, 1) both;',
            '}',
            'body[data-ds-dark-theme] .beauty-fnav-drop {',
            '  background: var(--dsw-alias-bg-layer-2, #17181e); border-color: rgba(255, 255, 255, 0.14);',
            '  box-shadow: 0 14px 36px -8px rgba(0, 0, 0, 0.62), inset 0 1px 0 rgba(255, 255, 255, 0.07);',
            '  color: var(--dsw-alias-label-primary, #f2f4f8);',
            '}',
            '@keyframes beauty-fnav-drop-in {',
            '  from { opacity: 0; transform: translate3d(0, -4px, 0) scale(0.97); }',
            '  to   { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }',
            '}',
            '.beauty-fnav-drop-head {',
            '  display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 7px 10px;',
            '  border-bottom: 1px solid var(--b-agy-line, rgba(15, 23, 42, 0.08));',
            '  font-size: 11px; color: var(--dsw-alias-label-tertiary, #64748b);',
            '}',
            '.beauty-fnav-drop-title { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 500; }',
            '.beauty-fnav-drop-list { overflow-y: auto; padding: 4px; display: flex; flex-direction: column; gap: 1px; }',
            '.beauty-fnav-drop-item {',
            '  display: flex; align-items: center; gap: 7px; width: 100%; padding: 5px 8px; border: none; border-radius: 6px;',
            '  background: transparent; color: inherit; font: 400 12px/18px var(--dsw-font-family, system-ui, sans-serif);',
            '  text-align: left; cursor: pointer; transition: background-color 100ms ease;',
            '}',
            '@media (hover: hover) and (pointer: fine) {',
            '  .beauty-fnav-drop-item:hover { background: color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent); }',
            '}',
            '.beauty-fnav-drop-item[data-hl="1"] { background: color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent); }',
            '.beauty-fnav-drop-item[data-active="1"] { background: color-mix(in srgb, var(--b-accent, #4f8dff) 14%, transparent); font-weight: 500; }',
            '.beauty-fnav-drop-name { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
            '.beauty-fnav-drop-chev { color: var(--dsw-alias-label-tertiary); font-size: 11px; flex: none; }',
            '.beauty-fnav-drop-empty { padding: 14px 8px; text-align: center; font-size: 12px; color: var(--dsw-alias-label-tertiary); }',
            '.beauty-fnav-ic {',
            '  display: inline-flex; align-items: center; justify-content: center; width: 13px; height: 13px; flex: none;',
            '  color: var(--ft-light, currentColor);',
            '}',
            'body[data-ds-dark-theme] .beauty-fnav-ic { color: var(--ft-dark, currentColor); }',
            '.beauty-fnav-ic svg { width: 13px; height: 13px; display: block; }',
            '@media (prefers-reduced-motion: reduce) {',
            '  .beauty-fnav-drop { animation: none !important; }',
            '  .beauty-fnav-crumb, html[data-beautify-file-nav="1"] [data-textpreview-content] { transition-duration: 1ms !important; transform: none !important; }',
            '}',
          ].join('\n'),
          'beauty-sidebar-file-nav-style',
        );

        const FOLDER_SVG =
          '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round">' +
          '<path d="M1.75 3.5a1 1 0 0 1 1-1h3.1l1.2 1.4h6.2a1 1 0 0 1 1 1v7.1a1 1 0 0 1-1 1H2.75a1 1 0 0 1-1-1V3.5Z"/>' +
          '</svg>';

        const normSlash = (p) => String(p || '').replace(/\\/g, '/').replace(/\/+$/, '');
        const byNatural = new Intl.Collator(void 0, { numeric: true, sensitivity: 'base' });
        const hosts = new Map();
        const iconCache = new Map();
        let activeDrop = null;

        const iconNode = (fileName, isDir) => {
          if (isDir) {
            let tpl = iconCache.get('__dir__');
            if (!tpl) {
              tpl = doc.createElement('span');
              tpl.className = 'beauty-fnav-ic';
              tpl.setAttribute('aria-hidden', 'true');
              tpl.style.setProperty('--ft-light', '#64748b');
              tpl.style.setProperty('--ft-dark', '#94a3b8');
              tpl.innerHTML = FOLDER_SVG;
              iconCache.set('__dir__', tpl);
            }
            return tpl.cloneNode(true);
          }
          const fn = window.__dshBeautifyFileIcon;
          const meta = typeof fn === 'function' ? fn(fileName) : null;
          const key = meta ? meta.key : '__file__';
          let tpl = iconCache.get(key);
          if (!tpl) {
            tpl = doc.createElement('span');
            tpl.className = 'beauty-fnav-ic';
            tpl.setAttribute('aria-hidden', 'true');
            if (meta) {
              tpl.style.setProperty('--ft-light', meta.light);
              tpl.style.setProperty('--ft-dark', meta.dark);
              tpl.innerHTML = meta.svg;
            } else {
              tpl.innerHTML = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M4 2h5l3 3v9H4z"/></svg>';
            }
            iconCache.set(key, tpl);
          }
          return tpl.cloneNode(true);
        };

        const closeDrop = () => {
          if (activeDrop && activeDrop.parentNode) activeDrop.remove();
          activeDrop = null;
        };

        const openWithFade = (preview, sessionId, filePath) => {
          const filesApi = window.__dshBeautifyFiles;
          if (!filesApi || !sessionId) return;
          const content = preview && preview.querySelector('[data-textpreview-content]');
          if (content) {
            content.setAttribute('data-beauty-switching', '1');
            setTimeout(() => {
              if (content.isConnected) content.removeAttribute('data-beauty-switching');
            }, 180);
          }
          filesApi.openFile(sessionId, filePath, { newTab: false });
        };

        const openDirDropdown = async (anchorEl, dirPath, state) => {
          const filesApi = window.__dshBeautifyFiles;
          if (!filesApi) return;
          const { sessionId, cwd } = filesApi.getSessionInfo();
          if (!sessionId) return;

          closeDrop();
          const drop = doc.createElement('div');
          /* Bumped on every renderDir() call so a stale batched-rendering loop (left over
             from a directory the user already navigated away from) recognises it has been
             superseded and stops appending rows into the new listing. */
          let batchGen = 0;
          drop.className = 'beauty-fnav-drop';
          drop.setAttribute('data-beautify-owned', '');
          doc.body.appendChild(drop);
          activeDrop = drop;

          const ar = anchorEl.getBoundingClientRect();
          drop.style.top = Math.round(ar.bottom + 6) + 'px';
          drop.style.left = Math.round(clamp(ar.left, 12, Math.max(12, window.innerWidth - 292))) + 'px';

          const renderDir = async (targetDir) => {
            if (!drop.isConnected) return;
            let normTarget = normSlash(targetDir);
            if (/^[A-Za-z]:$/.test(normTarget)) normTarget += '/';
            drop.textContent = '';

            const head = doc.createElement('div');
            head.className = 'beauty-fnav-drop-head';
            const title = doc.createElement('span');
            title.className = 'beauty-fnav-drop-title';
            title.textContent = normTarget.split('/').filter(Boolean).pop() || normTarget;
            head.appendChild(title);
            drop.appendChild(head);

            const list = doc.createElement('div');
            list.className = 'beauty-fnav-drop-list';
            drop.appendChild(list);

            const res = await filesApi.listDir(sessionId, normTarget, false);
            if (!drop.isConnected) return;

            const isRootDrive = /^[A-Za-z]:\/$/.test(normTarget) || normTarget === '/';
            const parentDir =
              cwd && normTarget === cwd
                ? null
                : !isRootDrive && normTarget.includes('/')
                  ? normTarget.slice(0, normTarget.lastIndexOf('/')) || (normTarget.startsWith('/') ? '/' : null)
                  : null;

            const baseJoin = normTarget.endsWith('/') ? normTarget.slice(0, -1) : normTarget;
            const dirs = res.entries.filter((x) => x.type === 'directory').sort((a, b) => byNatural.compare(a.name, b.name));
            const files = res.entries.filter((x) => x.type === 'file').sort((a, b) => byNatural.compare(a.name, b.name));
            const allItems = [
              ...(parentDir ? [{ kind: 'up', name: '..', path: parentDir }] : []),
              ...dirs.map((d) => ({ kind: 'dir', name: d.name, path: baseJoin + '/' + d.name })),
              ...files.map((f) => ({ kind: 'file', name: f.name, path: baseJoin + '/' + f.name })),
            ];

            if (allItems.length === 0) {
              const empty = doc.createElement('div');
              empty.className = 'beauty-fnav-drop-empty';
              empty.textContent = res.ok ? '空目录' : '当前目录暂无文件或无权访问';
              list.appendChild(empty);
              return;
            }

            /* A large non-workspace folder (a full Desktop, say) can have hundreds of
               entries; building every row synchronously in one forEach blocks the main
               thread for the whole listing, which is exactly the lag reported when opening
               this popup outside the project folder. Render in small batches across
               animation frames instead, and bail out if a newer renderDir() call (a
               different directory, or the dropdown closing) has superseded this one. */
            const myGen = ++batchGen;
            const BATCH_SIZE = 120;
            const buildRow = (it) => {
              const row = doc.createElement('button');
              row.type = 'button';
              row.className = 'beauty-fnav-drop-item';
              if (it.kind === 'file' && normSlash(it.path) === normSlash(state.fullPath)) row.setAttribute('data-active', '1');
              row.appendChild(iconNode(it.name, it.kind !== 'file'));
              const name = doc.createElement('span');
              name.className = 'beauty-fnav-drop-name';
              name.textContent = it.name;
              row.appendChild(name);
              if (it.kind === 'dir') {
                const chev = doc.createElement('span');
                chev.className = 'beauty-fnav-drop-chev';
                chev.textContent = '›';
                row.appendChild(chev);
              }
              row.addEventListener('click', (e) => {
                e.stopPropagation();
                if (it.kind === 'file') {
                  openWithFade(state.preview, sessionId, it.path);
                  closeDrop();
                } else {
                  renderDir(it.path);
                }
              });
              return row;
            };
            const appendBatch = (startIdx) => {
              if (!drop.isConnected || myGen !== batchGen) return;
              const end = Math.min(allItems.length, startIdx + BATCH_SIZE);
              const frag = doc.createDocumentFragment();
              for (let i = startIdx; i < end; i += 1) frag.appendChild(buildRow(allItems[i]));
              list.appendChild(frag);
              if (end < allItems.length) requestAnimationFrame(() => appendBatch(end));
            };
            appendBatch(0);
          };

          renderDir(dirPath);
        };

        /* Clicking the collapsed "…" crumb opens a small popover listing the ancestor
           segments that got folded out of the breadcrumb bar, each still clickable through
           the normal directory browser. */
        const openHiddenCrumbsDropdown = (anchorEl, hidden, state) => {
          closeDrop();
          const drop = doc.createElement('div');
          drop.className = 'beauty-fnav-drop';
          drop.setAttribute('data-beautify-owned', '');
          doc.body.appendChild(drop);
          activeDrop = drop;

          const ar = anchorEl.getBoundingClientRect();
          drop.style.top = Math.round(ar.bottom + 6) + 'px';
          drop.style.left = Math.round(clamp(ar.left, 12, Math.max(12, window.innerWidth - 292))) + 'px';

          const head = doc.createElement('div');
          head.className = 'beauty-fnav-drop-head';
          const title = doc.createElement('span');
          title.className = 'beauty-fnav-drop-title';
          title.textContent = '路径';
          head.appendChild(title);
          drop.appendChild(head);

          const list = doc.createElement('div');
          list.className = 'beauty-fnav-drop-list';
          drop.appendChild(list);

          hidden.forEach((c) => {
            const row = doc.createElement('button');
            row.type = 'button';
            row.className = 'beauty-fnav-drop-item';
            row.appendChild(iconNode(c.label, true));
            const name = doc.createElement('span');
            name.className = 'beauty-fnav-drop-name';
            name.textContent = c.label;
            row.appendChild(name);
            row.addEventListener('click', (e) => {
              e.stopPropagation();
              closeDrop();
              openDirDropdown(anchorEl, c.dir, state);
            });
            list.appendChild(row);
          });
        };

        const resolvePaths = (rawPath, cwd) => {
          const clean = normSlash(rawPath);
          if (!clean) return { fullPath: '', relPath: '', parts: [], inWorkspace: false };
          const isAbs = /^([A-Za-z]:\/|\/)/.test(clean);
          const fullPath = isAbs ? clean : (cwd ? cwd + '/' + clean.replace(/^(?:\.\/)+/, '') : clean);
          const inWorkspace = !!(cwd && (fullPath === cwd || fullPath.startsWith(cwd + '/')));
          let relPath = clean;
          if (inWorkspace) {
            relPath = fullPath === cwd ? '' : fullPath.slice(cwd.length + 1);
          }
          const parts = relPath.split('/').filter(Boolean);
          return { fullPath, relPath, parts, inWorkspace };
        };

        const syncPreview = (preview) => {
          const filesApi = window.__dshBeautifyFiles;
          if (!filesApi || !preview || !preview.isConnected) return;
          const header = preview.querySelector('[class*="_3R73eq_header"]');
          const pathEl = header && header.querySelector('[data-textpreview-path]');
          if (!header || !pathEl) return;

          const rawPath = (pathEl.getAttribute('title') || pathEl.textContent || '').trim();
          if (!rawPath) return;

          const { sessionId, cwd } = filesApi.getSessionInfo();
          const { fullPath, parts, inWorkspace } = resolvePaths(rawPath, cwd);

          let hostState = hosts.get(preview);
          if (!hostState) {
            header.setAttribute('data-beauty-fnav-host', '1');
            const crumbs = doc.createElement('div');
            crumbs.className = 'beauty-fnav-crumbs';
            crumbs.setAttribute('data-beautify-owned', '');
            header.prepend(crumbs);
            hostState = { preview, header, crumbs, fullPath: '', sessionId };
            hosts.set(preview, hostState);
          }

          if (hostState.fullPath === fullPath && hostState.sessionId === sessionId) return;
          hostState.fullPath = fullPath;
          hostState.sessionId = sessionId;

          const parentDir = fullPath.includes('/') ? fullPath.slice(0, fullPath.lastIndexOf('/')) : cwd;

          hostState.crumbs.textContent = '';

          const crumbDescs = [];
          if (inWorkspace || cwd) {
            const rootLabel = (cwd && cwd.split('/').pop()) || '工作区';
            crumbDescs.push({ label: rootLabel, dir: cwd || parentDir, isRoot: true, isDir: true });
          }

          let acc = inWorkspace ? cwd : (fullPath.startsWith('/') ? '' : '');
          parts.forEach((seg, idx) => {
            const isLast = idx === parts.length - 1;
            if (!inWorkspace && idx === 0 && fullPath.startsWith('/')) {
              acc = '/' + seg;
            } else {
              acc = acc ? acc + '/' + seg : seg;
            }
            const segDir = isLast ? parentDir : (/^[A-Za-z]:$/.test(acc) ? acc + '/' : acc);
            crumbDescs.push({ label: seg, dir: segDir, isLast, isDir: !isLast });
          });

          /* Keep the bar compact instead of relying on horizontal scroll to reveal a long
             path: show the root (when there is one) plus the last few segments, and fold any
             skipped ancestors into a single clickable "…" rather than letting every segment
             fight for space (or run off-screen) once the path gets deep \u2014 whether that depth
             comes from being outside the workspace or just a nested project folder. */
          const headCount = (inWorkspace || cwd) ? 1 : 0;
          const MAX_TAIL = (inWorkspace || cwd) ? 3 : 2;
          let visible = crumbDescs;
          let hidden = [];
          if (crumbDescs.length > headCount + MAX_TAIL + 1) {
            const head = crumbDescs.slice(0, headCount);
            const tail = crumbDescs.slice(crumbDescs.length - MAX_TAIL);
            hidden = crumbDescs.slice(headCount, crumbDescs.length - MAX_TAIL);
            visible = hidden.length ? head.concat([{ isEllipsis: true }], tail) : crumbDescs;
          }

          visible.forEach((desc) => {
            if (hostState.crumbs.childNodes.length > 0) {
              const sep = doc.createElement('span');
              sep.className = 'beauty-fnav-sep';
              sep.textContent = '›';
              hostState.crumbs.appendChild(sep);
            }

            if (desc.isEllipsis) {
              const ellBtn = doc.createElement('button');
              ellBtn.type = 'button';
              ellBtn.className = 'beauty-fnav-crumb';
              const ellTxt = doc.createElement('span');
              ellTxt.textContent = '…';
              ellBtn.appendChild(ellTxt);
              ellBtn.title = hidden.map((h) => h.label).join(' / ');
              ellBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                openHiddenCrumbsDropdown(ellBtn, hidden, hostState);
              });
              hostState.crumbs.appendChild(ellBtn);
              return;
            }

            const btn = doc.createElement('button');
            btn.type = 'button';
            btn.className = 'beauty-fnav-crumb';
            if (desc.isLast) btn.setAttribute('data-current', '1');
            btn.appendChild(iconNode(desc.label, desc.isDir));
            const txt = doc.createElement('span');
            txt.textContent = desc.label;
            btn.appendChild(txt);
            btn.addEventListener('click', (e) => {
              e.stopPropagation();
              openDirDropdown(btn, desc.dir, hostState);
            });
            hostState.crumbs.appendChild(btn);
          });
        };

        const scanAll = () => {
          for (const p of doc.querySelectorAll('[class*="_3R73eq_preview"]')) syncPreview(p);
        };

        let rafId = 0;
        const scheduleScan = () => {
          if (rafId) return;
          rafId = requestAnimationFrame(() => {
            rafId = 0;
            scanAll();
          });
        };

        const mo = new MutationObserver((records) => {
          for (const r of records) {
            if (r.target && r.target.closest && r.target.closest('[data-textpreview-content], [data-code-preview], [data-chat-flow]')) {
              continue;
            }
            if (r.type === 'attributes' && r.target && r.target.closest) {
              const p = r.target.closest('[class*="_3R73eq_preview"]');
              if (p) {
                scheduleScan();
                return;
              }
            }
            for (const n of r.addedNodes) {
              if (n.nodeType !== 1 || n.hasAttribute('data-beautify-owned')) continue;
              if ((n.matches && n.matches('[class*="_3R73eq_preview"]')) || (n.querySelector && n.querySelector('[class*="_3R73eq_preview"]'))) {
                scheduleScan();
                return;
              }
            }
          }
        });
        mo.observe(doc.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['title'] });
        scanAll();

        env.on(
          doc,
          'pointerdown',
          (e) => {
            if (activeDrop && e.target && !activeDrop.contains(e.target)) closeDrop();
          },
          true,
        );
        env.on(
          doc,
          'keydown',
          (e) => {
            if (e.key === 'Escape' && activeDrop) closeDrop();
          },
          true,
        );

        env.dispose(() => {
          mo.disconnect();
          if (rafId) cancelAnimationFrame(rafId);
          closeDrop();
          iconCache.clear();
          for (const st of hosts.values()) {
            if (st.header && st.header.isConnected) st.header.removeAttribute('data-beauty-fnav-host');
            if (st.crumbs && st.crumbs.parentNode) st.crumbs.remove();
          }
          hosts.clear();
        });
      },
    };

/* features/sidebar-compact.js — obsidian-prism sidebar rhythm + ui-pro Pattern g shared active pill glide */
    const sidebarCompact = {
      id: 'sidebar-compact',
      title: '左侧边栏样式',
      defaultOn: true,
      setup(env) {
        const doc = document;
        doc.documentElement.setAttribute('data-beautify-sidebar-compact', '1');
        env.dispose(() => doc.documentElement.removeAttribute('data-beautify-sidebar-compact'));

        env.style(
          [
            'html[data-beautify-sidebar-compact="1"] [class*="wnFoaW_projectRow"],',
            'html[data-beautify-sidebar-compact="1"] [class*="wnFoaW_sessionRow"],',
            'html[data-beautify-sidebar-compact="1"] [class*="wnFoaW_searchResultRow"],',
            'html[data-beautify-sidebar-compact="1"] [class*="GAkraW_sessionOverflowButton"] {',
            '  position: relative;',
            '  z-index: 1;',
            '  border-radius: 6px;',
            '  transition: background-color var(--b-dur-fade, 155ms) cubic-bezier(0.23, 1, 0.32, 1), color var(--b-dur-fade, 155ms) ease, transform var(--b-dur-press, 125ms) cubic-bezier(0.23, 1, 0.32, 1);',
            '}',
            'html[data-beautify-sidebar-compact="1"] [class*="wnFoaW_projectRow"]:active,',
            'html[data-beautify-sidebar-compact="1"] [class*="wnFoaW_sessionRow"]:active,',
            'html[data-beautify-sidebar-compact="1"] [class*="wnFoaW_searchResultRow"]:active {',
            '  transform: scale(0.985);',
            '}',
            'html[data-beautify-sidebar-compact="1"] [data-beauty-sb-glide-host="1"] {',
            '  position: relative !important;',
            '}',
            'html[data-beautify-sidebar-compact="1"] [data-beauty-sb-glide-host="1"] [class*="wnFoaW_sessionRow"][class*="wnFoaW_selected"] {',
            '  background-color: transparent !important;',
            '  background-image: none !important;',
            '  box-shadow: none !important;',
            '  color: var(--dsw-alias-label-primary) !important;',
            '  font-weight: 500 !important;',
            '}',
            'html[data-beautify-sidebar-compact="1"] [data-beauty-sb-glide-host="1"] [class*="wnFoaW_sessionRow"]::after {',
            '  display: none !important;',
            '}',
            '.beauty-sb-glide {',
            '  position: absolute;',
            '  top: 0;',
            '  left: 0;',
            '  pointer-events: none;',
            '  z-index: 0;',
            '  border-radius: 6px;',
            '  opacity: 0;',
            '  background-color: rgba(15, 23, 42, 0.055);',
            '  background-image: radial-gradient(58% 130% at 0% 50%, color-mix(in srgb, var(--b-accent, #4f8dff) 10%, transparent), transparent 68%);',
            '  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.85), inset 0 0 0 1px rgba(15, 23, 42, 0.08);',
            '  will-change: transform, opacity;',
            '}',
            'body[data-ds-dark-theme] .beauty-sb-glide {',
            '  background-color: rgba(255, 255, 255, 0.068);',
            '  background-image: radial-gradient(58% 130% at 0% 50%, color-mix(in srgb, var(--b-accent, #4f8dff) 14%, transparent), transparent 68%);',
            '  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.14), inset 0 0 0 1px rgba(255, 255, 255, 0.08);',
            '}',
            '.beauty-sb-glide::before {',
            '  content: "";',
            '  position: absolute;',
            '  inset: 6px auto 6px 4px;',
            '  width: 2.5px;',
            '  border-radius: 9999px;',
            '  corner-shape: round !important;',
            '  background: linear-gradient(color-mix(in srgb, var(--b-accent, #4f8dff) 78%, #ffffff), var(--b-accent, #3186ff));',
            '  box-shadow: 0 0 6px color-mix(in srgb, var(--b-accent, #4f8dff) 40%, transparent);',
            '}',
            '.beauty-sb-glide[data-ready="1"] {',
            '  transition: transform calc(var(--b-dur-slide, 145ms) * 1.45) cubic-bezier(0.23, 1, 0.32, 1), height calc(var(--b-dur-slide, 145ms) * 1.2) cubic-bezier(0.23, 1, 0.32, 1), opacity var(--b-dur-fade, 155ms) ease;',
            '}',
            'html[data-beautify-motion="off"] .beauty-sb-glide { transition: none !important; }',
            'html[data-beautify-sidebar-compact="1"] [class*="wtg9ga_iconButton"],',
            'html[data-beautify-sidebar-compact="1"] [class*="GAkraW_iconButton"],',
            'html[data-beautify-sidebar-compact="1"] [class*="GAkraW_searchButton"],',
            'html[data-beautify-sidebar-compact="1"] [class*="GAkraW_clearButton"] {',
            '  transition: background-color 140ms ease, color 140ms ease, transform var(--b-dur-press, 125ms) cubic-bezier(0.23, 1, 0.32, 1);',
            '}',
            'html[data-beautify-sidebar-compact="1"] [class*="wtg9ga_iconButton"]:active,',
            'html[data-beautify-sidebar-compact="1"] [class*="GAkraW_iconButton"]:active,',
            'html[data-beautify-sidebar-compact="1"] [class*="GAkraW_searchButton"]:active,',
            'html[data-beautify-sidebar-compact="1"] [class*="GAkraW_clearButton"]:active {',
            '  transform: scale(0.93);',
            '}',
            'html[data-beautify-sidebar-compact="1"] [class*="GAkraW_list"]::-webkit-scrollbar {',
            '  width: 5px;',
            '}',
            'html[data-beautify-sidebar-compact="1"] [class*="GAkraW_list"]::-webkit-scrollbar-thumb {',
            '  background: color-mix(in srgb, var(--dsw-alias-label-primary) 16%, transparent);',
            '  border-radius: 999px;',
            '}',
            'html[data-beautify-sidebar-compact="1"] [class*="wnFoaW_arrow"] {',
            '  transition: transform 200ms cubic-bezier(0.23, 1, 0.32, 1) !important;',
            '}',
            '@media (prefers-reduced-motion: reduce) {',
            '  .beauty-sb-glide { transition: none !important; }',
            '  html[data-beautify-sidebar-compact="1"] [class*="wnFoaW_arrow"],',
            '  html[data-beautify-sidebar-compact="1"] [class*="wnFoaW_projectRow"],',
            '  html[data-beautify-sidebar-compact="1"] [class*="wnFoaW_sessionRow"],',
            '  html[data-beautify-sidebar-compact="1"] [class*="wnFoaW_searchResultRow"],',
            '  html[data-beautify-sidebar-compact="1"] [class*="GAkraW_sessionOverflowButton"],',
            '  html[data-beautify-sidebar-compact="1"] [class*="wtg9ga_iconButton"],',
            '  html[data-beautify-sidebar-compact="1"] [class*="GAkraW_iconButton"],',
            '  html[data-beautify-sidebar-compact="1"] [class*="GAkraW_searchButton"],',
            '  html[data-beautify-sidebar-compact="1"] [class*="GAkraW_clearButton"] {',
            '    transition-duration: 1ms !important;',
            '    transform: none !important;',
            '  }',
            '}',
          ].join('\n'),
          'beauty-sidebar-compact-style',
        );

        let glideHost = null;
        let glidePill = null;
        let lastSelected = null;
        let rafId = 0;

        const findScrollHost = (sel, fallback) => {
          let cur = sel ? sel.parentElement : null;
          while (cur && cur !== doc.body) {
            const cs = window.getComputedStyle(cur);
            const oy = cs && cs.overflowY;
            if ((oy === 'auto' || oy === 'scroll' || oy === 'overlay') && cur.scrollHeight > cur.clientHeight + 2) {
              return cur;
            }
            if (cur === fallback) break;
            cur = cur.parentElement;
          }
          return fallback;
        };

        const syncGlide = (immediate) => {
          const list = doc.querySelector('[class*="GAkraW_list"]');
          if (!list || !list.isConnected) return;
          const sel = list.querySelector('[class*="wnFoaW_sessionRow"][class*="wnFoaW_selected"]');
          const targetHost = sel ? findScrollHost(sel, list) : (glideHost && glideHost.isConnected ? glideHost : list);
          if (glideHost !== targetHost) {
            if (glideHost) glideHost.removeAttribute('data-beauty-sb-glide-host');
            if (glidePill && glidePill.parentNode) glidePill.remove();
            glideHost = targetHost;
            glideHost.setAttribute('data-beauty-sb-glide-host', '1');
            glidePill = doc.createElement('div');
            glidePill.className = 'beauty-sb-glide';
            glidePill.setAttribute('data-beautify-owned', '');
            glidePill.setAttribute('aria-hidden', 'true');
            glideHost.prepend(glidePill);
            lastSelected = null;
          }
          if (!sel) {
            glidePill.style.opacity = '0';
            lastSelected = null;
            return;
          }
          const lr = glideHost.getBoundingClientRect();
          const sr = sel.getBoundingClientRect();
          if (!sr.height || !sr.width) return;
          const x = Math.round(sr.left - lr.left + glideHost.scrollLeft - glideHost.clientLeft);
          const y = Math.round(sr.top - lr.top + glideHost.scrollTop - glideHost.clientTop);
          const reduced = prefersReducedMotion() || configApi.get('motion', 'balanced') === 'off';
          const sameRow = lastSelected === sel;
          const snap = immediate || reduced || !lastSelected || sameRow;
          if (snap) glidePill.setAttribute('data-ready', '0');
          else glidePill.setAttribute('data-ready', '1');
          glidePill.style.width = Math.round(sr.width) + 'px';
          glidePill.style.height = Math.round(sr.height) + 'px';
          glidePill.style.transform = 'translate3d(' + x + 'px, ' + y + 'px, 0)';
          glidePill.style.opacity = '1';
          lastSelected = sel;
          if (snap && !reduced) {
            requestAnimationFrame(() => {
              if (glidePill && glidePill.isConnected) glidePill.setAttribute('data-ready', '1');
            });
          }
        };

        const scheduleSync = (immediate) => {
          if (rafId) return;
          rafId = requestAnimationFrame(() => {
            rafId = 0;
            syncGlide(immediate);
          });
        };

        const mo = new MutationObserver((records) => {
          for (const r of records) {
            const t = r.target;
            if (t && t.closest && t.closest('[class*="GAkraW_list"]')) {
              scheduleSync(false);
              return;
            }
          }
        });
        if (doc.body) {
          mo.observe(doc.body, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ['class'],
          });
        }
        env.on(window, 'resize', () => scheduleSync(true));
        syncGlide(true);

        env.dispose(() => {
          mo.disconnect();
          if (rafId) cancelAnimationFrame(rafId);
          if (glideHost) glideHost.removeAttribute('data-beauty-sb-glide-host');
          if (glidePill && glidePill.parentNode) glidePill.remove();
          glideHost = null;
          glidePill = null;
        });
      },
    };

/* features/home-hero.js — Studio-grade New Session Hero backdrop, typography & recommendation cards */
    const homeHero = {
      id: 'home-hero',
      title: '新会话首页美化',
      defaultOn: true,
      setup(env) {
        const doc = document;
        doc.documentElement.setAttribute('data-beautify-home-hero', '1');
        env.dispose(() => doc.documentElement.removeAttribute('data-beautify-home-hero'));

        env.style(
          [
            '@keyframes beauty-hero-in {',
            '  from { opacity: 0; transform: translate3d(0, 8px, 0); }',
            '  to   { opacity: 1; transform: translate3d(0, 0, 0); }',
            '}',
            'html[data-beautify-home-hero="1"] [class*="WOwLGG_root"] {',
            '  position: relative;',
            '  isolation: isolate;',
            '}',
            'html[data-beautify-home-hero="1"] [class*="WOwLGG_root"]::before {',
            '  content: "";',
            '  position: absolute;',
            '  inset: 0;',
            '  pointer-events: none;',
            '  z-index: 0;',
            '  background: radial-gradient(64% 48% at 50% 34%, color-mix(in srgb, var(--b-accent, #4f8dff) 7%, transparent), transparent 72%);',
            '}',
            'html[data-beautify-home-hero="1"] body[data-ds-dark-theme] [class*="WOwLGG_root"]::before {',
            '  background: radial-gradient(64% 48% at 50% 34%, color-mix(in srgb, var(--b-accent, #4f8dff) 11%, transparent), transparent 72%);',
            '}',
            'html[data-beautify-home-hero="1"] [class*="WOwLGG_stack"],',
            'html[data-beautify-home-hero="1"] [class*="an3WzG_composerHero"] {',
            '  position: relative;',
            '  z-index: 1;',
            '}',
            'html[data-beautify-home-hero="1"] [class*="WOwLGG_headline"] {',
            '  letter-spacing: -0.025em;',
            '  font-weight: 500;',
            '  animation: beauty-hero-in 240ms cubic-bezier(0.23, 1, 0.32, 1) both;',
            '}',
            'html[data-beautify-home-hero="1"] [class*="an3WzG_composerHero"] {',
            '  animation: beauty-hero-in 240ms cubic-bezier(0.23, 1, 0.32, 1) 40ms both;',
            '}',
            'html[data-beautify-home-hero="1"] [class*="WOwLGG_previewBadge"] {',
            '  border: 1px solid var(--b-agy-line, rgba(15, 23, 42, 0.1)) !important;',
            '}',
            'html[data-beautify-home-hero="1"] [class*="rQbmCW_body"] {',
            '  border-radius: 12px;',
            '}',
            'html[data-beautify-home-hero="1"] [class*="rQbmCW_header"] {',
            '  transition: color 140ms ease;',
            '}',
            '@media (prefers-reduced-motion: reduce) {',
            '  html[data-beautify-home-hero="1"] [class*="WOwLGG_headline"],',
            '  html[data-beautify-home-hero="1"] [class*="an3WzG_composerHero"] {',
            '    animation: none !important;',
            '    transform: none !important;',
            '  }',
            '}',
          ].join('\n'),
          'beauty-home-hero-style',
        );
      },
    };

/* 90-apply.js 鈥?feature list, mount/unmount, public API */
    /** Add new visual features here. Order = load order = paint order. */
    const FEATURES = [
  hud,
  themeScheme,
  smoothCaret,
  smoothText,
  caretTrail,
  agyShell,
  prismLighting,
  effortSlider,
  addRotator,
  menuMotion,
  sendRipple,
  omni,
  voicePill,
  selectionBar,
  thoughtVeil,
  messageEnter,
  perfBoost,
  scrollFade,
  scrollNav,
  workflowPolish,
  viewTransition,
  diffPolish,
  codeLineno,
  filePreviewFirst,
  fileChips,
  sidebarNoGuide,
  sidebarFileNav,
  sidebarCompact,
  homeHero,
];
    window.__dshBeautifyFeatures = FEATURES;

    function registerBeautifyPanel(ctx) {
      try {
        if (!ctx || !ctx.slots || typeof ctx.slots.inject !== 'function') return;
        let react = null;
        try {
          react = require('react');
        } catch (_) {
          return;
        }
        if (!react || typeof react.createElement !== 'function') return;

        const BeautifyNavIcon = ({ size = 16 }) =>
          react.createElement(
            'svg',
            {
              width: size,
              height: size,
              viewBox: '0 0 24 24',
              fill: 'none',
              stroke: 'currentColor',
              strokeWidth: 1.75,
              strokeLinecap: 'round',
              strokeLinejoin: 'round',
              'aria-hidden': 'true',
            },
            react.createElement('path', {
              d: 'M12 3v3M12 18v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M3 12h3M18 12h3M4.9 19.1 7 17M17 7l2.1-2.1',
            }),
          );

        const BeautifyMainPage = () => {
          const hostRef = react.useRef(null);
          react.useEffect(() => {
            if (!hostRef.current || typeof mountBeautifyPage !== 'function') return;
            return mountBeautifyPage(hostRef.current);
          }, []);
          return react.createElement('div', {
            ref: hostRef,
            style: { width: '100%', height: '100%', minHeight: 0, overflow: 'hidden' },
          });
        };

        ctx.slots.inject('sidebar.panellist', () =>
          ctx.slots.register(
            {
              name: 'sidebar.panellist',
              id: 'beautify',
              order: 25,
              label: () => 'Beautify',
            },
            BeautifyNavIcon,
          ),
        );
        ctx.slots.inject('main', () =>
          ctx.slots.register(
            {
              name: 'main',
              key: 'beautify',
              inject: () => ({}),
            },
            BeautifyMainPage,
          ),
        );

        let layoutSvc = null;
        if (typeof ctx.inject === 'function') {
          ctx.inject(['layout'], (lctx) => {
            layoutSvc = lctx.layout || null;
            lctx.effect(() => () => {
              layoutSvc = null;
            });
          });
        }

        window.__dshBeautifyOpenPage = (tab) => {
          try {
            if (typeof tab === 'string') {
              beautyActiveTab = tab;
              if (typeof window.__dshBeautifySetTab === 'function') {
                window.__dshBeautifySetTab(tab);
              }
            }
            if (layoutSvc && typeof layoutSvc.selectPanel === 'function') {
              layoutSvc.selectPanel('beautify');
              return;
            }
            const btns = doc.querySelectorAll('aside button, nav button, [class*="sidebar"] button');
            for (const b of btns) {
              if ((b.textContent || '').trim() === 'Beautify') {
                b.click();
                return;
              }
            }
          } catch (_) {}
        };
      } catch (err) {
        console.warn('[' + NS + '] registerBeautifyPanel failed', err);
      }
    }

    function registerModelBridge(ctx) {
      try {
        if (!ctx || typeof ctx.inject !== 'function') return;
        ctx.inject(['modelDirectories', 'sessions'], (sctx) => {
          const models = sctx.modelDirectories;
          const sessions = sctx.sessions;
          const activeSessionId = () => {
            const el = doc.querySelector('[data-conversation-session]');
            const attr = el && el.getAttribute('data-conversation-session');
            if (attr) return attr;
            try {
              const list = sessions && sessions.list && sessions.list.getSnapshot();
              if (Array.isArray(list) && list.length) return list[0].sessionId || list[0].id || null;
            } catch (_) {}
            return null;
          };

          window.__dshBeautifyModels = {
            snapshot() {
              const sid = activeSessionId();
              if (!sid || !models || typeof models.directoryFor !== 'function') return null;
              const dir = models.directoryFor(sid);
              const st = dir && dir.store && dir.store.getSnapshot ? dir.store.getSnapshot() : null;
              if (!st || !st.current) return null;
              const groups = Array.isArray(st.groups) ? st.groups : [];
              let currentModel = null;
              for (const g of groups) {
                if (g.id === st.current.provider && Array.isArray(g.models)) {
                  currentModel = g.models.find((m) => m.id === st.current.model) || null;
                  if (currentModel) break;
                }
              }
              const reasoning = currentModel && currentModel.reasoning;
              if (!reasoning || !Array.isArray(reasoning.efforts) || reasoning.efforts.length < 2) {
                return null;
              }
              const effectiveEffort =
                st.current.reasoningEffort !== undefined
                  ? st.current.reasoningEffort
                  : reasoning.defaultEffort;
              return {
                provider: st.current.provider,
                model: st.current.model,
                efforts: reasoning.efforts.map((e) => ({ id: e.id, name: e.name || e.id })),
                effectiveEffort,
              };
            },
            selectEffort(effortId) {
              const sid = activeSessionId();
              if (!sid || !models || typeof models.directoryFor !== 'function') return;
              const dir = models.directoryFor(sid);
              const st = dir && dir.store && dir.store.getSnapshot ? dir.store.getSnapshot() : null;
              if (!st || !st.current) return;
              if (typeof dir.setReasoningEffort === 'function') { dir.setReasoningEffort(effortId); return; }
              if (typeof dir.select !== 'function') return;
              dir.select({
                provider: st.current.provider,
                model: st.current.model,
                reasoningEffort: effortId,
              });
            },
          };

          sctx.effect(() => () => {
            delete window.__dshBeautifyModels;
          });
        });
      } catch (_) {}
    }

    function registerContextBridge(ctx) {
      try {
        if (!ctx || typeof ctx.inject !== 'function') return;
        ctx.inject(['sessions'], (sctx) => {
          const sessions = sctx.sessions;
          const pickNum = (...vals) => {
            for (const v of vals) {
              if (typeof v === 'number' && Number.isFinite(v)) return v;
            }
            return null;
          };
          const activeSessionId = () => {
            const el = doc.querySelector('[data-conversation-session]');
            const attr = el && el.getAttribute('data-conversation-session');
            if (attr) return attr;
            try {
              const list = sessions && sessions.list && sessions.list.getSnapshot ? sessions.list.getSnapshot() : null;
              if (Array.isArray(list) && list.length) return list[0].sessionId || list[0].id || null;
            } catch (_) {}
            return null;
          };
          const extractFromObj = (obj) => {
            if (!obj || typeof obj !== 'object') return null;
            const pressure = obj.contextPressure || obj.pressure || (obj.projections && obj.projections.contextPressure) || null;
            const breakdown = obj.contextBreakdown || obj.breakdown || (obj.projections && obj.projections.contextBreakdown) || null;
            const usage = obj.usage || obj.tokenUsage || obj.stats || obj.metrics || null;
            const used = pickNum(
              pressure && pressure.usedTokens,
              pressure && pressure.tokens,
              pressure && pressure.used,
              pressure && pressure.currentTokens,
              breakdown && breakdown.totalTokens,
              breakdown && breakdown.usedTokens,
              breakdown && breakdown.total,
              usage && usage.contextTokens,
              usage && usage.promptTokens,
              usage && usage.inputTokens,
              obj.contextTokens,
            );
            const limit = pickNum(
              pressure && pressure.maxTokens,
              pressure && pressure.limit,
              pressure && pressure.contextWindow,
              pressure && pressure.windowTokens,
              breakdown && breakdown.maxTokens,
              breakdown && breakdown.contextWindow,
              usage && usage.contextWindow,
              usage && usage.maxTokens,
              obj.contextWindow,
              obj.maxContextTokens,
            );
            let pct = pickNum(
              pressure && pressure.percent,
              pressure && pressure.percentage,
              pressure && (typeof pressure.ratio === 'number' ? pressure.ratio * 100 : null),
              pressure && (typeof pressure.utilization === 'number' ? pressure.utilization * 100 : null),
              breakdown && breakdown.percent,
              breakdown && (typeof breakdown.ratio === 'number' ? breakdown.ratio * 100 : null),
            );
            if (pct !== null && pct > 0 && pct <= 1 && (used === null || (limit !== null && used / limit > 0.02))) {
              pct = pct * 100;
            }
            if (pct === null && used !== null && limit !== null && limit > 0) {
              pct = (used / limit) * 100;
            }
            const totalTokens = pickNum(
              usage && usage.totalTokens,
              usage && usage.billedTokens,
              obj.totalTokens,
              used,
            );
            const cacheHit = pickNum(
              usage && usage.cacheHitRate,
              usage && usage.cacheHitPercent,
              obj.cacheHitRate,
            );
            const tps = pickNum(
              usage && usage.tokensPerSecond,
              usage && usage.tps,
              obj.tokensPerSecond,
              obj.tps,
            );
            const turns = pickNum(obj.turnCount, obj.turns, usage && usage.turns);
            const steps = pickNum(obj.stepCount, obj.steps, usage && usage.steps);
            const cacheRead = pickNum(
              usage && usage.cacheReadTokens,
              usage && usage.cachedTokens,
              usage && usage.cacheRead,
              obj.cacheReadTokens,
            );
            const uncachedInput = pickNum(
              usage && usage.uncachedInputTokens,
              usage && usage.newInputTokens,
              usage && usage.inputTokens,
              obj.uncachedInputTokens,
            );
            const CAT_META = [
              { keys: ['messages', 'conversation', 'history', 'userMessages', 'answers', 'assistant'], label: '消息', color: '#3b82f6' },
              { keys: ['systemPrompt', 'system', 'systemInstruction'], label: '系统提示', color: '#f97316' },
              { keys: ['systemTools', 'tools', 'toolDefinitions', 'toolCalls'], label: '系统工具', color: '#10b981' },
              { keys: ['rules', 'instructions', 'injectedContext', 'context'], label: '规则', color: '#94a3b8' },
              { keys: ['subagents', 'subagent', 'agents'], label: '子智能体', color: '#6366f1' },
              { keys: ['skills', 'skillInjections', 'skill'], label: '技能', color: '#a8a29e' },
              { keys: ['plugins', 'plugin'], label: '插件', color: '#8b5cf6' },
              { keys: ['mcpTools', 'mcp', 'mcpServers'], label: 'MCP 工具', color: '#64748b' },
              { keys: ['reasoning', 'thinking'], label: '推理', color: '#0ea5e9' },
              { keys: ['other', 'overhead', 'misc'], label: '其他开销', color: '#71717a' },
            ];
            const breakdownItems = [];
            if (breakdown && typeof breakdown === 'object') {
              const list = Array.isArray(breakdown.categories)
                ? breakdown.categories
                : Array.isArray(breakdown.items)
                  ? breakdown.items
                  : Array.isArray(breakdown.buckets)
                    ? breakdown.buckets
                    : null;
              if (list) {
                for (const it of list) {
                  if (!it || typeof it !== 'object') continue;
                  const tk = pickNum(it.tokens, it.usedTokens, it.value, it.count);
                  if (tk === null || tk <= 0) continue;
                  const idKey = String(it.id || it.key || it.category || it.name || '').toLowerCase();
                  const hit = CAT_META.find((m) => m.keys.some((k) => idKey.includes(k.toLowerCase())));
                  breakdownItems.push({
                    label: it.label || (hit ? hit.label : it.name || it.id || '其他'),
                    tokens: tk,
                    color: it.color || (hit ? hit.color : '#71717a'),
                  });
                }
              } else {
                for (const m of CAT_META) {
                  let tk = null;
                  for (const k of m.keys) {
                    const v = breakdown[k];
                    if (typeof v === 'number' && Number.isFinite(v) && v > 0) {
                      tk = v;
                      break;
                    }
                    if (v && typeof v === 'object') {
                      const sub = pickNum(v.tokens, v.usedTokens, v.total, v.value);
                      if (sub !== null && sub > 0) {
                        tk = sub;
                        break;
                      }
                    }
                  }
                  if (tk !== null) breakdownItems.push({ label: m.label, tokens: tk, color: m.color });
                }
              }
            }
            if (pct === null && used === null && totalTokens === null && tps === null && turns === null && breakdownItems.length === 0) return null;
            return { used, limit, pct, totalTokens, cacheHit, cacheRead, uncachedInput, tps, turns, steps, breakdown: breakdownItems };
          };
          let latestProjection = null;
          try {
            ctx.inject(['sessionProjections'], (pctx) => {
              const sp = pctx.sessionProjections;
              const readProj = () => {
                const sid = activeSessionId();
                if (!sid || !sp) return null;
                for (const fn of ['get', 'forSession', 'getSnapshot', 'projectionFor']) {
                  if (typeof sp[fn] === 'function') {
                    const v = sp[fn](sid);
                    if (v) return v && typeof v.getSnapshot === 'function' ? v.getSnapshot() : v;
                  }
                }
                if (sp.byId && sp.byId[sid]) return sp.byId[sid];
                return null;
              };
              latestProjection = readProj;
              if (sp && typeof sp.subscribe === 'function') {
                try {
                  const u = sp.subscribe(() => window.dispatchEvent(new CustomEvent(NS + ':context-update')));
                  pctx.effect(() => () => { if (typeof u === 'function') u(); });
                } catch (_) {}
              }
            });
          } catch (_) {}
          window.__dshBeautifyContext = {
            snapshot() {
              try {
                const sid = activeSessionId();
                if (!sid || !sessions) return null;
                const candidates = [];
                if (typeof latestProjection === 'function') {
                  const p = latestProjection();
                  if (p) candidates.push(p);
                }
                const snap = typeof sessions.getSnapshot === 'function' ? sessions.getSnapshot() : null;
                if (snap && snap.byId && snap.byId[sid]) candidates.push(snap.byId[sid]);
                if (sessions.byId && sessions.byId[sid]) candidates.push(sessions.byId[sid]);
                for (const fnName of ['sessionFor', 'get', 'getSession', 'conversationFor']) {
                  if (typeof sessions[fnName] === 'function') {
                    const s = sessions[fnName](sid);
                    if (s) {
                      candidates.push(s);
                      if (s.store && typeof s.store.getSnapshot === 'function') candidates.push(s.store.getSnapshot());
                      if (typeof s.getSnapshot === 'function') candidates.push(s.getSnapshot());
                    }
                  }
                }
                for (const c of candidates) {
                  const res = extractFromObj(c);
                  if (res) return res;
                }
              } catch (_) {}
              return null;
            },
          };
          const notify = () => window.dispatchEvent(new CustomEvent(NS + ':context-update'));
          let unsub = null;
          if (sessions && typeof sessions.subscribe === 'function') {
            try { unsub = sessions.subscribe(notify); } catch (_) {}
          }
          sctx.effect(() => () => {
            if (typeof unsub === 'function') unsub();
            delete window.__dshBeautifyContext;
          });
        });
      } catch (_) {}
    }

    function registerSidebarBridge(ctx) {
      try {
        if (!ctx || typeof ctx.inject !== 'function') return;
        ctx.inject(['sidebarRight'], (sctx) => {
          const sr = sctx.sidebarRight || null;
          window.__dshBeautifySidebarRight = sr;
          window.dispatchEvent(new CustomEvent(NS + ':sidebar-ready'));
          sctx.effect(() => () => {
            if (window.__dshBeautifySidebarRight === sr) {
              delete window.__dshBeautifySidebarRight;
            }
          });
        });
      } catch (_) {}
    }

    function registerWorkspaceFilesBridge(ctx) {
      try {
        if (!ctx || typeof ctx.inject !== 'function') return;
        ctx.inject(['remote', 'remote.workspaceFiles', 'sessions', 'sidebarRight'], (fctx) => {
          const remote = fctx.remote;
          const sessions = fctx.sessions;
          const sidebarRight = fctx.sidebarRight;
          const dirCache = new Map();
          const IGNORED_DIRS = new Set([
            'node_modules', '.git', '.hg', '.svn', 'dist', 'build', 'out',
            '.next', '.nuxt', '.cache', '__pycache__', '.venv', 'target', '.idea', '.vscode',
          ]);

          const normSlash = (p) => String(p || '').replace(/\\/g, '/').replace(/\/+$/, '');
          const encodeSeg = (s) => encodeURIComponent(s).replace(/%3A/gi, ':');
          const encodePath = (p) => p.split('/').map(encodeSeg).join('/');

          const getSessionInfo = () => {
            let sid = '';
            const el = doc.querySelector('[data-conversation-session]');
            if (el) sid = el.getAttribute('data-conversation-session') || '';
            const snap = sessions && sessions.getSnapshot ? sessions.getSnapshot() : null;
            const byId = (snap && snap.byId) || (sessions && sessions.byId) || {};
            if (!sid) {
              try {
                const list = sessions && sessions.list && sessions.list.getSnapshot ? sessions.list.getSnapshot() : null;
                if (Array.isArray(list) && list.length) sid = list[0].sessionId || list[0].id || '';
              } catch (_) {}
              if (!sid) {
                const keys = Object.keys(byId);
                if (keys.length) sid = keys[0];
              }
            }
            const cwd = (sid && byId[sid] && byId[sid].cwd) || '';
            return { sessionId: sid, cwd: normSlash(cwd) };
          };

          const listDir = async (sessionId, dirPath, forceRefresh) => {
            if (!sessionId || !dirPath || !remote || !remote.workspaceFiles || typeof remote.workspaceFiles.list !== 'function') {
              return { ok: false, entries: [] };
            }
            const key = sessionId + '::' + normSlash(dirPath);
            const now = Date.now();
            if (!forceRefresh && dirCache.has(key)) {
              const cached = dirCache.get(key);
              if (now - cached.at < 10000) return cached.res;
            }
            try {
              const r = await remote.workspaceFiles.list(sessionId, dirPath);
              const out = r && r.ok && r.value
                ? { ok: true, entries: Array.isArray(r.value.entries) ? r.value.entries : [], truncated: !!r.value.truncated }
                : { ok: false, entries: [] };
              dirCache.set(key, { at: now, res: out });
              return out;
            } catch (_) {
              return { ok: false, entries: [] };
            }
          };

          const listFilesRecursive = async (sessionId, rootDir, maxDepth = 1, maxFiles = 80, maxSubdirs = 12) => {
            const root = normSlash(rootDir);
            if (!root) return { files: [], truncated: false };
            const files = [];
            let truncated = false;
            const res = await listDir(sessionId, root, false);
            if (!res.ok) return { files, truncated };
            if (res.truncated) truncated = true;

            const subdirs = [];
            for (const ent of res.entries) {
              if (!ent || !ent.name) continue;
              if (ent.type === 'directory') {
                if (maxDepth > 0 && !IGNORED_DIRS.has(ent.name)) subdirs.push(ent.name);
              } else if (ent.type === 'file') {
                files.push({ name: ent.name, relPath: ent.name, fullPath: root + '/' + ent.name });
                if (files.length >= maxFiles) {
                  truncated = true;
                  return { files, truncated };
                }
              }
            }

            if (maxDepth > 0 && subdirs.length > 0) {
              const picked = subdirs.slice(0, maxSubdirs);
              if (subdirs.length > maxSubdirs) truncated = true;
              const subResults = await Promise.all(
                picked.map(async (dname) => {
                  const subRes = await listDir(sessionId, root + '/' + dname, false);
                  return { dname, subRes };
                }),
              );
              for (const { dname, subRes } of subResults) {
                if (!subRes.ok) continue;
                if (subRes.truncated) truncated = true;
                for (const ent of subRes.entries) {
                  if (!ent || ent.type !== 'file' || !ent.name) continue;
                  files.push({ name: ent.name, relPath: dname + '/' + ent.name, fullPath: root + '/' + dname + '/' + ent.name });
                  if (files.length >= maxFiles) {
                    truncated = true;
                    return { files, truncated };
                  }
                }
              }
            }
            return { files, truncated };
          };

          const openFile = (sessionId, filePath, opts) => {
            if (!sessionId || !filePath || !sidebarRight) return;
            const norm = normSlash(filePath).replace(/^(?:\.\/)+/, '');
            const address = 'dsh-resource://file/session/' + encodeSeg(sessionId) + '/' + encodePath(norm);
            const newTab = !!(opts && opts.newTab);
            let prevTabId = null;
            if (!newTab) {
              try {
                const snap = typeof sidebarRight.getSnapshot === 'function'
                  ? sidebarRight.getSnapshot()
                  : sidebarRight.store && typeof sidebarRight.store.getSnapshot === 'function'
                    ? sidebarRight.store.getSnapshot()
                    : null;
                if (snap) prevTabId = snap.activeTabId || snap.activeId || (snap.activeTab && snap.activeTab.id) || null;
              } catch (_) {}
            }
            const openOpts = newTab
              ? { replaceTab: false, replace: false, newTab: true }
              : { replaceTab: true, replace: true, reuseActiveTab: true, newTab: false };
            if (!newTab && typeof sidebarRight.replaceActiveResource === 'function') {
              sidebarRight.replaceActiveResource(address);
              return;
            }
            if (typeof sidebarRight.openResource === 'function') sidebarRight.openResource(address, openOpts);
            else if (typeof sidebarRight.openResourceIn === 'function') sidebarRight.openResourceIn(sessionId, address, openOpts);
            if (!newTab && prevTabId) {
              setTimeout(() => {
                try {
                  const snap = typeof sidebarRight.getSnapshot === 'function'
                    ? sidebarRight.getSnapshot()
                    : sidebarRight.store && typeof sidebarRight.store.getSnapshot === 'function'
                      ? sidebarRight.store.getSnapshot()
                      : null;
                  const nextId = snap && (snap.activeTabId || snap.activeId || (snap.activeTab && snap.activeTab.id));
                  if (nextId && nextId !== prevTabId) {
                    if (typeof sidebarRight.closeTab === 'function') sidebarRight.closeTab(prevTabId);
                    else if (typeof sidebarRight.removeTab === 'function') sidebarRight.removeTab(prevTabId);
                  }
                } catch (_) {}
              }, 60);
            }
          };
          const _unusedOpenFileEnd = () => {
            if (!sessionId || !filePath || !sidebarRight) return;
            const norm = normSlash(filePath).replace(/^(?:\.\/)+/, '');
            const address = 'dsh-resource://file/session/' + encodeSeg(sessionId) + '/' + encodePath(norm);
            if (typeof sidebarRight.openResource === 'function') {
              sidebarRight.openResource(address, { replaceTab: true });
            } else if (typeof sidebarRight.openResourceIn === 'function') {
              sidebarRight.openResourceIn(sessionId, address, { replaceTab: true });
            }
          };

          window.__dshBeautifyFiles = { getSessionInfo, listDir, listFilesRecursive, openFile };
          fctx.effect(() => () => {
            dirCache.clear();
            if (window.__dshBeautifyFiles && window.__dshBeautifyFiles.openFile === openFile) {
              delete window.__dshBeautifyFiles;
            }
          });
        });
      } catch (_) {}
    }

    function registerHostSettingsBridge(ctx) {
      try {
        if (!ctx || typeof ctx.inject !== 'function') return;
        ctx.inject(['theme'], (tctx) => {
          const theme = tctx.theme;
          if (!theme) return;
          window.__dshBeautifyTheme = {
            get() {
              const s = theme.getTheme();
              return {
                preference: s?.preference || 'system',
                fontSizes: { ...(s?.fontSizes || {}) },
                fontFamilies: { ...(s?.fontFamilies || {}) },
              };
            },
            setTheme(id) {
              theme.setTheme(id);
            },
            setFontSize(role, px) {
              theme.setFontSize(role, px);
            },
            setFontFamily(role, value) {
              theme.setFontFamily(role, value);
            },
          };
          const unsubTheme = tctx.on('theme/change', () => {
            window.dispatchEvent(new CustomEvent(NS + ':host-sync'));
          });
          window.dispatchEvent(new CustomEvent(NS + ':theme-ready'));
          tctx.effect(() => () => {
            if (typeof unsubTheme === 'function') unsubTheme();
            delete window.__dshBeautifyTheme;
          });
        });

        ctx.inject(['configForms'], (fctx) => {
          const forms = fctx.configForms;
          if (!forms) return;
          const chatForm = typeof forms.get === 'function' ? forms.get('ui-chat') : null;
          const devTools = forms.developerTools || null;
          window.__dshBeautifyHostSettings = {
            get() {
              const v = (chatForm && chatForm.getSnapshot && chatForm.getSnapshot().value) || {};
              const tv = v.transcriptView;
              const normalizedTv = tv === 'normal' || tv === 'expanded' ? 'detailed' : (tv || 'standard');
              return {
                transcriptView: normalizedTv,
                collapseTiming: v.collapseTiming || 'completion',
                foldedReplies: v.foldedReplies || 'all',
                linkOpening: v.linkOpening || 'sidebar',
                performanceUsage: v.performanceUsage || 'detailed',
                developerTools: !!(devTools && devTools.enabled && devTools.enabled.getSnapshot()),
              };
            },
            setChat(field, value) {
              if (chatForm && typeof chatForm.set === 'function') {
                Promise.resolve(chatForm.set(field, value)).catch(() => {});
              }
            },
            setDeveloperTools(enabled) {
              if (devTools && typeof devTools.setEnabled === 'function') {
                Promise.resolve(devTools.setEnabled(!!enabled)).catch(() => {});
              }
            },
          };
          const emitSync = () => window.dispatchEvent(new CustomEvent(NS + ':host-sync'));
          const unsubChat = chatForm && typeof chatForm.subscribe === 'function' ? chatForm.subscribe(emitSync) : null;
          const unsubDev =
            devTools && devTools.enabled && typeof devTools.enabled.subscribe === 'function'
              ? devTools.enabled.subscribe(emitSync)
              : null;
          fctx.effect(() => () => {
            if (typeof unsubChat === 'function') unsubChat();
            if (typeof unsubDev === 'function') unsubDev();
            delete window.__dshBeautifyHostSettings;
          });
        });
      } catch (_) {}
    }

    function registerGeneralSettingsTakeover(ctx) {
      try {
        if (!ctx || !ctx.slots || typeof ctx.slots.inject !== 'function') return;
        let react = null;
        try {
          react = require('react');
        } catch (_) {
          return;
        }
        if (!react || typeof react.createElement !== 'function') return;

        const BeautifyGeneralTakeoverRow = () =>
          react.createElement(
            'div',
            {
              style: {
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '16px',
                padding: '14px 0',
                borderBottom: '0.5px solid var(--dsw-alias-border-l2)',
              },
            },
            react.createElement(
              'div',
              { style: { minWidth: 0, flex: 1 } },
              react.createElement(
                'div',
                {
                  style: {
                    fontSize: '14px',
                    fontWeight: 500,
                    lineHeight: '22px',
                    color: 'var(--dsw-alias-label-primary)',
                  },
                },
                '外观与对话展示（已由 Beautify 接管）',
              ),
              react.createElement(
                'div',
                {
                  style: {
                    marginTop: '2px',
                    fontSize: '12px',
                    lineHeight: '18px',
                    color: 'var(--dsw-alias-label-tertiary)',
                  },
                },
                '浅色/深色/跟随系统、字号与字体、工作步骤展示、收起时机、收起后显示的回复、显示代码工作视图、链接打开与性能用量已整合至 Beautify 设置页统一管理。',
              ),
            ),
            react.createElement(
              'button',
              {
                type: 'button',
                onClick: () => {
                  try {
                    const closeBtn = doc.querySelector('[class*="AnXs9G_close"]');
                    if (closeBtn) closeBtn.click();
                  } catch (_) {}
                  if (typeof window.__dshBeautifyOpenPage === 'function') {
                    window.__dshBeautifyOpenPage('appearance');
                  }
                },
                style: {
                  flex: 'none',
                  height: '32px',
                  padding: '0 14px',
                  borderRadius: '8px',
                  border: '1px solid var(--dsw-alias-border-l2)',
                  background: 'var(--dsw-alias-interactive-bg-hover)',
                  color: 'var(--dsw-alias-label-primary)',
                  fontSize: '13px',
                  fontWeight: 500,
                  cursor: 'pointer',
                },
              },
              '前往 Beautify 设置',
            ),
          );

        ctx.slots.inject('settings.general.item', () =>
          ctx.slots.register({ name: 'settings.general.item', id: 'beautify-general-takeover', order: 10 }, BeautifyGeneralTakeoverRow),
        );
      } catch (_) {}
    }

    /* =====================================================================================
     * 3. APPLY
     * =================================================================================== */
    function apply(ctx) {
      if (!document || !document.body) return;
      registerBeautifyPanel(ctx);
      registerGeneralSettingsTakeover(ctx);
      registerModelBridge(ctx);
      registerContextBridge(ctx);
      registerSidebarBridge(ctx);
      registerWorkspaceFilesBridge(ctx);
      registerHostSettingsBridge(ctx);

      let mounted = [];

      /* A failed setup is silent in the console, which makes "nothing happened" impossible to
         distinguish from "the feature threw on line 3". Paint it on screen instead. */
      const reportMountError = (id, err) => {
        const probe = (window.__dshBeautifyProbe = window.__dshBeautifyProbe || {});
        probe.err = id + ': ' + (err && err.message ? err.message : String(err));
        let box = document.querySelector('.beauty-err');
        if (!box) {
          box = document.createElement('div');
          box.className = 'beauty-err';
          box.setAttribute('data-beautify-owned', '');
          box.style.cssText =
            'position:fixed;left:8px;bottom:48px;z-index:2147483003;max-width:90vw;' +
            'font:500 10px/14px ui-monospace,Consolas,monospace;color:#ffb4b4;' +
            'background:#2a0d0de6;border:1px solid #ff6b6b55;border-radius:6px;' +
            'padding:3px 6px;pointer-events:none;white-space:pre-wrap;';
          document.body.appendChild(box);
        }
        box.textContent = 'beautify ✗ ' + probe.err;
      };

      const unmount = () => {
        for (const item of mounted.slice().reverse()) item.env.teardown();
        mounted = [];
      };

      const mount = () => {
        unmount();
        applyTokens();
        for (const feature of FEATURES) {
          if (!configApi.enabled(feature.id, feature.defaultOn)) continue;
          try {
            const env = createEnv();
            feature.setup(env);
            mounted.push({ feature, env });
          } catch (err) {
            console.warn('[' + NS + '] feature "' + feature.id + '" failed to mount', err);
            reportMountError(feature.id, err);
          }
        }
      };

      mount();

      // A newer bundle instance calls this before mounting, so two instances never co-exist.
      const disposeAll = () => unmount();

      const onReload = (e) => {
        const key = e.detail && e.detail.key;
        // Values that only repaint tokens must not rebuild features: a slider drag fires one
        // of these per input event, and remounting would destroy the slider under the cursor.
        const tokenOnly =
          key === 'motion' ||
          key === 'palette' ||
          key === 'caretWidth' ||
          key === 'caretGlow' ||
          key === 'fontSize' ||
          key === 'codeFontSize' ||
          key === 'surfaceAlpha' ||
          key === 'surfaceBlur' ||
          key === 'fileNavOrder' ||
          key === 'fileNavStrip';
        if (tokenOnly) {
          applyTokens();
          return;
        }
        applyTokens();
        mount();
      };
      window.addEventListener(NS + ':reload', onReload);

      const media = window.matchMedia
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;
      const onMedia = () => applyTokens();
      if (media) {
        if (media.addEventListener) media.addEventListener('change', onMedia);
        else if (media.addListener) media.addListener(onMedia);
      }

      window.__dshBeautify = {
        version: VERSION,
        features: () => FEATURES.map((f) => ({
          id: f.id,
          title: f.title,
          on: configApi.enabled(f.id, f.defaultOn),
        })),
        get: (k, d) => configApi.get(k, d),
        set: (k, v) => {
          configApi.set(k, v);
          return configApi.all();
        },
        setFeature: (id, on) => {
          configApi.set(id, !!on);
          return window.__dshBeautify.features();
        },
        reset: () => {
          configApi.reset();
          return { features: window.__dshBeautify.features(), config: configApi.all() };
        },
        hud: (on) => window.__dshBeautify.setFeature('hud', on),
      };
      window.__dshBeautifyDispose = disposeAll;

      ctx.effect(() => () => {
        window.removeEventListener(NS + ':reload', onReload);
        if (media) {
          if (media.removeEventListener) media.removeEventListener('change', onMedia);
          else if (media.removeListener) media.removeListener(onMedia);
        }
        unmount();
        if (window.__dshBeautifyDispose === disposeAll) window.__dshBeautifyDispose = null;
        delete window.__dshBeautifyOpenPage;
        delete window.__dshBeautify;
        delete window.__dshBeautifyFeatures;
      });
    }
    return { inject: ['slots'], apply };
  },
});
