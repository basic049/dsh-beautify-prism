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
