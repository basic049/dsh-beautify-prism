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
