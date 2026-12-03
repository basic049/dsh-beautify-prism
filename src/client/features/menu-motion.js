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
