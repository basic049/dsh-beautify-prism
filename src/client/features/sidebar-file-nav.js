/* features/sidebar-file-nav.js — IDE breadcrumb explorer, searchable dropdown, horizontal file strip & scrub bar */
    const sidebarFileNav = {
      id: 'sidebar-file-nav',
      title: '右侧边栏 IDE 文件导航',
      defaultOn: true,
      setup(env) {
        const doc = document;
        doc.documentElement.setAttribute('data-beautify-file-nav', '1');
        env.dispose(() => doc.documentElement.removeAttribute('data-beautify-file-nav'));

        env.style(
          [
            /* ---- Hide native file-tree toggle & drawer inside preview tabs ---- */
            'html[data-beautify-file-nav="1"] button[data-files-navigator-toggle],',
            'html[data-beautify-file-nav="1"] [class*="_3R73eq_content"] > [class*="_4EiRdG_navigator"],',
            'html[data-beautify-file-nav="1"] [class*="_3R73eq_content"] > [class*="_4EiRdG_overlay"] {',
            '  display: none !important;',
            '}',
            'html[data-beautify-file-nav="1"] [class*="_3R73eq_header"][data-beauty-fnav-host="1"] [data-textpreview-path] {',
            '  display: none !important;',
            '}',
            /* ---- Smooth file switch crossfade ---- */
            'html[data-beautify-file-nav="1"] [data-textpreview-content][data-beauty-switching="1"] {',
            '  opacity: 0.72;',
            '  transition: opacity 140ms cubic-bezier(0.23, 1, 0.32, 1);',
            '}',
            'html[data-beautify-file-nav="1"] [data-textpreview-content] {',
            '  transition: opacity 160ms cubic-bezier(0.23, 1, 0.32, 1);',
            '}',
            /* ---- Breadcrumb bar ---- */
            '.beauty-fnav-crumbs {',
            '  display: flex;',
            '  align-items: center;',
            '  gap: 2px;',
            '  flex: 1 1 auto;',
            '  min-width: 0;',
            '  overflow-x: auto;',
            '  scrollbar-width: none;',
            '  padding-right: 6px;',
            '}',
            '.beauty-fnav-crumbs::-webkit-scrollbar { display: none; }',
            '.beauty-fnav-crumb {',
            '  display: inline-flex;',
            '  align-items: center;',
            '  gap: 5px;',
            '  height: 24px;',
            '  padding: 0 6px;',
            '  border: none;',
            '  border-radius: 6px;',
            '  background: transparent;',
            '  color: var(--dsw-alias-label-secondary, #64748b);',
            '  font: 400 12px/1 var(--dsw-font-family, system-ui, sans-serif);',
            '  white-space: nowrap;',
            '  cursor: pointer;',
            '  flex: none;',
            '  transition: background-color 130ms ease, color 130ms ease, transform 110ms cubic-bezier(0.23, 1, 0.32, 1);',
            '}',
            '.beauty-fnav-crumb[data-current="1"] {',
            '  color: var(--dsw-alias-label-primary, #0f172a);',
            '  font-weight: 500;',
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
            '  color: var(--dsw-alias-label-tertiary, #94a3b8);',
            '  opacity: 0.65;',
            '  font-size: 12px;',
            '  user-select: none;',
            '  flex: none;',
            '}',
            /* ---- Searchable Directory Dropdown Popover ---- */
            '.beauty-fnav-drop {',
            '  position: fixed;',
            '  z-index: 2147482100;',
            '  width: 280px;',
            '  max-width: min(340px, 90vw);',
            '  max-height: 360px;',
            '  display: flex;',
            '  flex-direction: column;',
            '  border-radius: 10px;',
            '  border: 1px solid var(--b-agy-line-strong, rgba(15, 23, 42, 0.14));',
            '  background: var(--dsw-alias-bg-layer-2, #ffffff);',
            '  box-shadow: 0 12px 32px -8px rgba(15, 23, 42, 0.22), 0 1px 3px rgba(15, 23, 42, 0.08);',
            '  color: var(--dsw-alias-label-primary, #0f172a);',
            '  overflow: hidden;',
            '  animation: beauty-fnav-drop-in 150ms cubic-bezier(0.23, 1, 0.32, 1) both;',
            '}',
            'body[data-ds-dark-theme] .beauty-fnav-drop {',
            '  background: var(--dsw-alias-bg-layer-2, #17181e);',
            '  border-color: rgba(255, 255, 255, 0.14);',
            '  box-shadow: 0 14px 36px -8px rgba(0, 0, 0, 0.62), inset 0 1px 0 rgba(255, 255, 255, 0.07);',
            '  color: var(--dsw-alias-label-primary, #f2f4f8);',
            '}',
            '@keyframes beauty-fnav-drop-in {',
            '  from { opacity: 0; transform: translate3d(0, -4px, 0) scale(0.97); }',
            '  to   { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }',
            '}',
            '.beauty-fnav-drop-head {',
            '  display: flex;',
            '  align-items: center;',
            '  justify-content: space-between;',
            '  gap: 8px;',
            '  padding: 7px 10px;',
            '  border-bottom: 1px solid var(--b-agy-line, rgba(15, 23, 42, 0.08));',
            '  font-size: 11px;',
            '  color: var(--dsw-alias-label-tertiary, #64748b);',
            '}',
            '.beauty-fnav-drop-title {',
            '  overflow: hidden;',
            '  text-overflow: ellipsis;',
            '  white-space: nowrap;',
            '  font-weight: 500;',
            '}',
            '.beauty-fnav-drop-scope {',
            '  border: 1px solid var(--b-agy-line, rgba(15, 23, 42, 0.1));',
            '  background: transparent;',
            '  color: var(--dsw-alias-label-secondary);',
            '  border-radius: 5px;',
            '  padding: 2px 6px;',
            '  font-size: 11px;',
            '  cursor: pointer;',
            '  flex: none;',
            '}',
            '@media (hover: hover) and (pointer: fine) {',
            '  .beauty-fnav-drop-scope:hover {',
            '    background: color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent);',
            '    color: var(--dsw-alias-label-primary);',
            '  }',
            '}',
            '.beauty-fnav-drop-search-wrap {',
            '  padding: 6px 8px 4px;',
            '  border-bottom: 1px solid var(--b-agy-line, rgba(15, 23, 42, 0.06));',
            '}',
            '.beauty-fnav-drop-search {',
            '  width: 100%;',
            '  box-sizing: border-box;',
            '  height: 26px;',
            '  padding: 0 8px;',
            '  border-radius: 6px;',
            '  border: 1px solid var(--b-agy-line, rgba(15, 23, 42, 0.1));',
            '  background: color-mix(in srgb, var(--dsw-alias-label-primary) 3%, transparent);',
            '  color: inherit;',
            '  font: 400 12px/1 var(--dsw-font-family, system-ui, sans-serif);',
            '  outline: none;',
            '}',
            '.beauty-fnav-drop-search:focus {',
            '  border-color: var(--b-accent, #4f8dff);',
            '}',
            '.beauty-fnav-drop-list {',
            '  overflow-y: auto;',
            '  padding: 4px;',
            '  display: flex;',
            '  flex-direction: column;',
            '  gap: 1px;',
            '}',
            '.beauty-fnav-drop-item {',
            '  display: flex;',
            '  align-items: center;',
            '  gap: 7px;',
            '  width: 100%;',
            '  padding: 5px 8px;',
            '  border: none;',
            '  border-radius: 6px;',
            '  background: transparent;',
            '  color: inherit;',
            '  font: 400 12px/18px var(--dsw-font-family, system-ui, sans-serif);',
            '  text-align: left;',
            '  cursor: pointer;',
            '  transition: background-color 100ms ease;',
            '}',
            '@media (hover: hover) and (pointer: fine) {',
            '  .beauty-fnav-drop-item:hover {',
            '    background: color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent);',
            '  }',
            '}',
            '.beauty-fnav-drop-item[data-hl="1"] {',
            '  background: color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent);',
            '}',
            '.beauty-fnav-drop-item[data-active="1"] {',
            '  background: color-mix(in srgb, var(--b-accent, #4f8dff) 14%, transparent);',
            '  font-weight: 500;',
            '}',
            '.beauty-fnav-drop-name {',
            '  flex: 1 1 auto;',
            '  min-width: 0;',
            '  overflow: hidden;',
            '  text-overflow: ellipsis;',
            '  white-space: nowrap;',
            '}',
            '.beauty-fnav-drop-chev {',
            '  color: var(--dsw-alias-label-tertiary);',
            '  font-size: 11px;',
            '  flex: none;',
            '}',
            '.beauty-fnav-drop-empty {',
            '  padding: 14px 8px;',
            '  text-align: center;',
            '  font-size: 12px;',
            '  color: var(--dsw-alias-label-tertiary);',
            '}',
            /* ---- Horizontal File Strip + Scrub Progress Bar ---- */
            '.beauty-fnav-strip-wrap[hidden] { display: none !important; }',
            '.beauty-fnav-strip-wrap {',
            '  position: relative;',
            '  display: flex;',
            '  flex-direction: column;',
            '  border-bottom: 1px solid var(--b-agy-line, rgba(15, 23, 42, 0.08));',
            '  background: color-mix(in srgb, var(--dsw-alias-label-primary) 1.8%, var(--dsw-alias-bg-base, #ffffff));',
            '  flex: none;',
            '}',
            'body[data-ds-dark-theme] .beauty-fnav-strip-wrap {',
            '  background: color-mix(in srgb, #ffffff 2%, var(--dsw-alias-bg-base, #0e0e11));',
            '}',
            '.beauty-fnav-strip-row {',
            '  display: flex;',
            '  align-items: center;',
            '  gap: 6px;',
            '  padding: 5px 10px 3px;',
            '  min-width: 0;',
            '}',
            '.beauty-fnav-scope-pill {',
            '  display: inline-flex;',
            '  align-items: center;',
            '  gap: 4px;',
            '  height: 24px;',
            '  padding: 0 7px;',
            '  border-radius: 6px;',
            '  border: 1px solid var(--b-agy-line, rgba(15, 23, 42, 0.1));',
            '  background: transparent;',
            '  color: var(--dsw-alias-label-secondary);',
            '  font: 500 11px/1 var(--dsw-font-family, system-ui, sans-serif);',
            '  white-space: nowrap;',
            '  cursor: pointer;',
            '  flex: none;',
            '}',
            '.beauty-fnav-strip {',
            '  display: flex;',
            '  align-items: center;',
            '  gap: 4px;',
            '  flex: 1 1 auto;',
            '  min-width: 0;',
            '  overflow-x: auto;',
            '  scrollbar-width: none;',
            '  padding: 1px 0;',
            '}',
            '.beauty-fnav-strip::-webkit-scrollbar { display: none; }',
            '.beauty-fnav-strip[data-fade-left="1"][data-fade-right="1"] {',
            '  -webkit-mask-image: linear-gradient(90deg, transparent 0, #000 16px, #000 calc(100% - 16px), transparent 100%);',
            '  mask-image: linear-gradient(90deg, transparent 0, #000 16px, #000 calc(100% - 16px), transparent 100%);',
            '}',
            '.beauty-fnav-strip[data-fade-left="1"]:not([data-fade-right="1"]) {',
            '  -webkit-mask-image: linear-gradient(90deg, transparent 0, #000 16px, #000 100%);',
            '  mask-image: linear-gradient(90deg, transparent 0, #000 16px, #000 100%);',
            '}',
            '.beauty-fnav-strip[data-fade-right="1"]:not([data-fade-left="1"]) {',
            '  -webkit-mask-image: linear-gradient(90deg, #000 0, #000 calc(100% - 16px), transparent 100%);',
            '  mask-image: linear-gradient(90deg, #000 0, #000 calc(100% - 16px), transparent 100%);',
            '}',
            '.beauty-fnav-chip {',
            '  position: relative;',
            '  display: inline-flex;',
            '  align-items: center;',
            '  gap: 4px;',
            '  height: 25px;',
            '  padding: 0 8px;',
            '  border-radius: 6px;',
            '  border: 1px solid transparent;',
            '  background: transparent;',
            '  color: var(--dsw-alias-label-secondary, #475569);',
            '  font: 400 12px/1 var(--dsw-font-family, system-ui, sans-serif);',
            '  white-space: nowrap;',
            '  cursor: pointer;',
            '  flex: none;',
            '  transition: background-color 120ms ease, color 120ms ease, border-color 120ms ease, transform 100ms cubic-bezier(0.23, 1, 0.32, 1);',
            '}',
            '@media (hover: hover) and (pointer: fine) {',
            '  .beauty-fnav-chip:hover {',
            '    background: color-mix(in srgb, var(--dsw-alias-label-primary) 5.5%, transparent);',
            '    color: var(--dsw-alias-label-primary);',
            '  }',
            '}',
            '.beauty-fnav-chip:active { transform: scale(0.97); }',
            '.beauty-fnav-chip[data-active="1"] {',
            '  background: var(--dsw-alias-bg-layer-2, #ffffff);',
            '  border-color: var(--b-agy-line, rgba(15, 23, 42, 0.1));',
            '  color: var(--dsw-alias-label-primary, #0f172a);',
            '  font-weight: 500;',
            '  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.06);',
            '}',
            'body[data-ds-dark-theme] .beauty-fnav-chip[data-active="1"] {',
            '  background: rgba(255, 255, 255, 0.075);',
            '  border-color: rgba(255, 255, 255, 0.11);',
            '  color: #f2f4f8;',
            '  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.1);',
            '}',
            '.beauty-fnav-chip[data-active="1"]::after {',
            '  content: "";',
            '  position: absolute;',
            '  left: 7px;',
            '  right: 7px;',
            '  bottom: 0;',
            '  height: 2px;',
            '  border-radius: 2px;',
            '  background: var(--b-accent, #4f8dff);',
            '}',
            '.beauty-fnav-dir {',
            '  color: var(--dsw-alias-label-tertiary, #94a3b8);',
            '  font-size: 11px;',
            '}',
            '.beauty-fnav-count {',
            '  font-size: 11px;',
            '  color: var(--dsw-alias-label-tertiary, #94a3b8);',
            '  font-variant-numeric: tabular-nums;',
            '  white-space: nowrap;',
            '  flex: none;',
            '}',
            '.beauty-fnav-order-btn {',
            '  height: 22px;',
            '  padding: 0 7px;',
            '  border-radius: 5px;',
            '  border: 1px solid var(--b-agy-line, rgba(15, 23, 42, 0.1));',
            '  background: transparent;',
            '  color: var(--dsw-alias-label-tertiary);',
            '  font: 500 11px/1 var(--dsw-font-family, system-ui, sans-serif);',
            '  cursor: pointer;',
            '  flex: none;',
            '  white-space: nowrap;',
            '}',
            '@media (hover: hover) and (pointer: fine) {',
            '  .beauty-fnav-order-btn:hover {',
            '    color: var(--dsw-alias-label-primary);',
            '    background: color-mix(in srgb, var(--dsw-alias-label-primary) 6%, transparent);',
            '  }',
            '}',
            '.beauty-fnav-ic {',
            '  display: inline-flex;',
            '  align-items: center;',
            '  justify-content: center;',
            '  width: 13px;',
            '  height: 13px;',
            '  flex: none;',
            '  color: var(--ft-light, currentColor);',
            '}',
            'body[data-ds-dark-theme] .beauty-fnav-ic {',
            '  color: var(--ft-dark, currentColor);',
            '}',
            '.beauty-fnav-ic svg { width: 13px; height: 13px; display: block; }',
            /* ---- Tactile Hairline Scrub Progress Bar ---- */
            '.beauty-fnav-scrub {',
            '  position: relative;',
            '  height: 9px;',
            '  margin: 0 10px 3px;',
            '  cursor: pointer;',
            '  display: flex;',
            '  align-items: center;',
            '  touch-action: none;',
            '}',
            '.beauty-fnav-scrub[data-overflow="0"] { display: none; }',
            '.beauty-fnav-scrub-track {',
            '  position: relative;',
            '  width: 100%;',
            '  height: 2.5px;',
            '  border-radius: 999px;',
            '  background: color-mix(in srgb, var(--dsw-alias-label-primary) 9%, transparent);',
            '  overflow: hidden;',
            '  transition: height 130ms ease;',
            '}',
            '@media (hover: hover) and (pointer: fine) {',
            '  .beauty-fnav-scrub:hover .beauty-fnav-scrub-track { height: 4px; }',
            '}',
            '.beauty-fnav-scrub-thumb {',
            '  position: absolute;',
            '  left: 0;',
            '  top: 0;',
            '  height: 100%;',
            '  border-radius: 999px;',
            '  background: color-mix(in srgb, var(--b-accent, #4f8dff) 72%, var(--dsw-alias-label-primary));',
            '  will-change: transform;',
            '}',
            '.beauty-fnav-ctx {',
            '  position: fixed; z-index: 2147482200; min-width: 148px; padding: 4px;',
            '  border-radius: 9px; border: 1px solid var(--b-agy-line-strong, rgba(15, 23, 42, 0.14));',
            '  background: var(--dsw-alias-bg-layer-2, #ffffff);',
            '  box-shadow: 0 10px 28px -8px rgba(15, 23, 42, 0.24), 0 1px 3px rgba(15, 23, 42, 0.08);',
            '  color: var(--dsw-alias-label-primary, #0f172a);',
            '  display: flex; flex-direction: column; gap: 1px;',
            '  animation: beauty-fnav-drop-in var(--b-dur-pop, 180ms) cubic-bezier(0.23, 1, 0.32, 1) both;',
            '}',
            'body[data-ds-dark-theme] .beauty-fnav-ctx {',
            '  background: var(--dsw-alias-bg-layer-2, #17181e);',
            '  border-color: rgba(255, 255, 255, 0.14);',
            '  box-shadow: 0 12px 32px -8px rgba(0, 0, 0, 0.62), inset 0 1px 0 rgba(255, 255, 255, 0.07);',
            '  color: var(--dsw-alias-label-primary, #f2f4f8);',
            '}',
            '.beauty-fnav-ctx-btn {',
            '  width: 100%; padding: 6px 10px; border: 0; border-radius: 6px; background: transparent;',
            '  color: inherit; font: 400 12px/1.3 var(--dsw-font-family, system-ui, sans-serif);',
            '  text-align: left; cursor: pointer;',
            '  transition: background-color 110ms ease;',
            '}',
            '@media (hover: hover) and (pointer: fine) {',
            '  .beauty-fnav-ctx-btn:hover { background: color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent); }',
            '}',
            '@media (prefers-reduced-motion: reduce) {',
            '  .beauty-fnav-drop { animation: none !important; }',
            '  .beauty-fnav-crumb, .beauty-fnav-chip, html[data-beautify-file-nav="1"] [data-textpreview-content] { transition-duration: 1ms !important; transform: none !important; }',
            '}',
          ].join('\n'),
          'beauty-sidebar-file-nav-style',
        );

        const FOLDER_SVG =
          '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round">' +
          '<path d="M1.75 3.5a1 1 0 0 1 1-1h3.1l1.2 1.4h6.2a1 1 0 0 1 1 1v7.1a1 1 0 0 1-1 1H2.75a1 1 0 0 1-1-1V3.5Z"/>' +
          '</svg>';

        const normSlash = (p) => String(p || '').replace(/\\/g, '/').replace(/\/+$/, '');
        const stripEnabled = () => configApi.enabled('fileNavStrip', false);
        const byNatural = new Intl.Collator(void 0, { numeric: true, sensitivity: 'base' });
        const hosts = new Map();
        const iconCache = new Map();
        let activeDrop = null;
        let activeCtx = null;

        const closeCtx = () => {
          if (activeCtx && activeCtx.parentNode) activeCtx.remove();
          activeCtx = null;
        };

        const openChipContextMenu = (x, y, preview, sessionId, f) => {
          closeCtx();
          const menu = doc.createElement('div');
          menu.className = 'beauty-fnav-ctx';
          menu.setAttribute('data-beautify-owned', '');
          menu.style.left = Math.round(clamp(x, 8, Math.max(8, window.innerWidth - 168))) + 'px';
          menu.style.top = Math.round(clamp(y, 8, Math.max(8, window.innerHeight - 90))) + 'px';

          const mkBtn = (label, onClick) => {
            const b = doc.createElement('button');
            b.type = 'button';
            b.className = 'beauty-fnav-ctx-btn';
            b.textContent = label;
            b.addEventListener('click', (ev) => {
              ev.stopPropagation();
              closeCtx();
              onClick();
            });
            return b;
          };
          menu.appendChild(mkBtn('在新标签页打开', () => openWithFade(preview, sessionId, f.fullPath, { newTab: true })));
          menu.appendChild(mkBtn('复制相对路径', () => {
            try { navigator.clipboard.writeText(f.relPath); } catch (_) {}
          }));
          doc.body.appendChild(menu);
          activeCtx = menu;
        };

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

        const openWithFade = (preview, sessionId, filePath, opts) => {
          const filesApi = window.__dshBeautifyFiles;
          if (!filesApi || !sessionId) return;
          const content = preview && preview.querySelector('[data-textpreview-content]');
          if (content && !(opts && opts.newTab)) {
            content.setAttribute('data-beauty-switching', '1');
            setTimeout(() => {
              if (content.isConnected) content.removeAttribute('data-beauty-switching');
            }, 180);
          }
          filesApi.openFile(sessionId, filePath, opts);
        };

        const openDirDropdown = async (anchorEl, dirPath, state, onScopeChange) => {
          const filesApi = window.__dshBeautifyFiles;
          if (!filesApi) return;
          const { sessionId, cwd } = filesApi.getSessionInfo();
          if (!sessionId) return;

          closeDrop();
          const drop = doc.createElement('div');
          drop.className = 'beauty-fnav-drop';
          drop.setAttribute('data-beautify-owned', '');
          doc.body.appendChild(drop);
          activeDrop = drop;

          const ar = anchorEl.getBoundingClientRect();
          drop.style.top = Math.round(ar.bottom + 6) + 'px';
          drop.style.left = Math.round(clamp(ar.left, 12, Math.max(12, window.innerWidth - 292))) + 'px';

          const renderDir = async (targetDir) => {
            if (!drop.isConnected) return;
            const normTarget = normSlash(targetDir);
            drop.textContent = '';

            const head = doc.createElement('div');
            head.className = 'beauty-fnav-drop-head';
            const title = doc.createElement('span');
            title.className = 'beauty-fnav-drop-title';
            title.textContent = normTarget.split('/').pop() || normTarget;
            head.appendChild(title);

            if (stripEnabled()) {
              const scopeBtn = doc.createElement('button');
              scopeBtn.type = 'button';
              scopeBtn.className = 'beauty-fnav-drop-scope';
              scopeBtn.textContent = '横向浏览此目录';
              scopeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                onScopeChange(normTarget);
                closeDrop();
              });
              head.appendChild(scopeBtn);
            }
            drop.appendChild(head);

            const searchWrap = doc.createElement('div');
            searchWrap.className = 'beauty-fnav-drop-search-wrap';
            const searchInput = doc.createElement('input');
            searchInput.type = 'text';
            searchInput.className = 'beauty-fnav-drop-search';
            searchInput.placeholder = '筛选文件夹或文件...';
            searchWrap.appendChild(searchInput);
            drop.appendChild(searchWrap);

            const list = doc.createElement('div');
            list.className = 'beauty-fnav-drop-list';
            drop.appendChild(list);

            const res = await filesApi.listDir(sessionId, normTarget, false);
            if (!drop.isConnected) return;

            const parentDir = cwd && normTarget !== cwd && normTarget.startsWith(cwd + '/')
              ? (normTarget.slice(0, normTarget.lastIndexOf('/')) || cwd)
              : null;

            const dirs = res.entries.filter((x) => x.type === 'directory').sort((a, b) => byNatural.compare(a.name, b.name));
            const files = res.entries.filter((x) => x.type === 'file').sort((a, b) => byNatural.compare(a.name, b.name));
            const allItems = [
              ...(parentDir ? [{ kind: 'up', name: '..', path: parentDir }] : []),
              ...dirs.map((d) => ({ kind: 'dir', name: d.name, path: normTarget + '/' + d.name })),
              ...files.map((f) => ({ kind: 'file', name: f.name, path: normTarget + '/' + f.name })),
            ];

            let hlIndex = 0;
            let visibleItems = [];

            const paintList = () => {
              const q = searchInput.value.trim().toLowerCase();
              visibleItems = q ? allItems.filter((it) => it.kind !== 'up' && it.name.toLowerCase().includes(q)) : allItems;
              if (hlIndex >= visibleItems.length) hlIndex = Math.max(0, visibleItems.length - 1);
              list.textContent = '';

              if (visibleItems.length === 0) {
                const empty = doc.createElement('div');
                empty.className = 'beauty-fnav-drop-empty';
                empty.textContent = '无匹配文件或目录';
                list.appendChild(empty);
                return;
              }

              visibleItems.forEach((it, idx) => {
                const row = doc.createElement('button');
                row.type = 'button';
                row.className = 'beauty-fnav-drop-item';
                if (idx === hlIndex) row.setAttribute('data-hl', '1');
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
                list.appendChild(row);
              });
            };

            searchInput.addEventListener('input', () => {
              hlIndex = 0;
              paintList();
            });
            searchInput.addEventListener('keydown', (e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                if (visibleItems.length) {
                  hlIndex = (hlIndex + 1) % visibleItems.length;
                  paintList();
                }
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                if (visibleItems.length) {
                  hlIndex = (hlIndex - 1 + visibleItems.length) % visibleItems.length;
                  paintList();
                }
              } else if (e.key === 'Enter') {
                e.preventDefault();
                const it = visibleItems[hlIndex];
                if (!it) return;
                if (it.kind === 'file') {
                  openWithFade(state.preview, sessionId, it.path);
                  closeDrop();
                } else {
                  renderDir(it.path);
                }
              } else if (e.key === 'Backspace' && !searchInput.value && parentDir) {
                e.preventDefault();
                renderDir(parentDir);
              }
            });

            paintList();
            requestAnimationFrame(() => {
              if (searchInput.isConnected) searchInput.focus();
            });
          };

          renderDir(dirPath);
        };

        const resolvePaths = (rawPath, cwd) => {
          const clean = normSlash(rawPath);
          if (!clean) return { fullPath: '', relPath: '', parts: [] };
          const isAbs = /^([A-Za-z]:\/|\/)/.test(clean);
          const fullPath = isAbs ? clean : (cwd ? cwd + '/' + clean.replace(/^(?:\.\/)+/, '') : clean);
          let relPath = clean;
          if (cwd && fullPath.startsWith(cwd + '/')) relPath = fullPath.slice(cwd.length + 1);
          const parts = relPath.split('/').filter(Boolean);
          return { fullPath, relPath, parts };
        };

        const syncScrub = (strip, scrub, thumb) => {
          const cw = strip.clientWidth;
          const sw = strip.scrollWidth;
          const sl = strip.scrollLeft;
          strip.setAttribute('data-fade-left', sl > 4 ? '1' : '0');
          strip.setAttribute('data-fade-right', sw - cw - sl > 4 ? '1' : '0');
          if (sw <= cw + 2) {
            scrub.setAttribute('data-overflow', '0');
            return;
          }
          scrub.setAttribute('data-overflow', '1');
          const trackW = scrub.clientWidth || cw;
          const thumbW = Math.max(28, Math.round((cw / sw) * trackW));
          const maxScroll = Math.max(1, sw - cw);
          const maxX = Math.max(0, trackW - thumbW);
          const x = Math.round((sl / maxScroll) * maxX);
          thumb.style.width = thumbW + 'px';
          thumb.style.transform = 'translate3d(' + x + 'px, 0, 0)';
        };

        const renderStripChips = (hostState) => {
          const { preview, strip, scrub, thumb, orderBtn, countEl, scopePill, rawFiles, fullPath, scopeDir, sessionId } = hostState;
          const order = configApi.get('fileNavOrder', 'active-first');
          orderBtn.textContent = order === 'active-first' ? '置顶' : '原序';
          scopePill.textContent = normSlash(scopeDir).split('/').pop() || '根目录';
          countEl.textContent = rawFiles.length + ' 文件';

          const sorted = rawFiles.slice().sort((a, b) => byNatural.compare(a.relPath, b.relPath));
          if (order === 'active-first' && fullPath) {
            const normActive = normSlash(fullPath);
            const idx = sorted.findIndex((f) => normSlash(f.fullPath) === normActive);
            if (idx > 0) {
              const [activeItem] = sorted.splice(idx, 1);
              sorted.unshift(activeItem);
            }
          }

          /* FLIP First: record previous chip positions before reorder so active-first glides smoothly */
          const prevLefts = new Map();
          const reduced = prefersReducedMotion() || configApi.get('motion', 'balanced') === 'off';
          if (!reduced) {
            for (const oldChip of strip.querySelectorAll('.beauty-fnav-chip[data-path]')) {
              prevLefts.set(oldChip.getAttribute('data-path'), oldChip.getBoundingClientRect().left);
            }
          }

          const frag = doc.createDocumentFragment();
          let activeChip = null;
          for (const f of sorted) {
            const chip = doc.createElement('button');
            chip.type = 'button';
            chip.className = 'beauty-fnav-chip';
            const normP = normSlash(f.fullPath);
            chip.setAttribute('data-path', normP);
            const isActive = normP === normSlash(fullPath);
            if (isActive) {
              chip.setAttribute('data-active', '1');
              activeChip = chip;
            }
            chip.title = f.relPath + '（左键当前页热切换 · 右键新标签打开）';
            chip.appendChild(iconNode(f.name, false));
            const slash = f.relPath.lastIndexOf('/');
            if (slash > 0) {
              const dirSpan = doc.createElement('span');
              dirSpan.className = 'beauty-fnav-dir';
              dirSpan.textContent = f.relPath.slice(0, slash + 1);
              chip.appendChild(dirSpan);
            }
            const nameSpan = doc.createElement('span');
            nameSpan.className = 'beauty-fnav-name';
            nameSpan.textContent = f.name;
            chip.appendChild(nameSpan);
            chip.addEventListener('click', () => openWithFade(preview, sessionId, f.fullPath, { newTab: false }));
            chip.addEventListener('contextmenu', (ev) => {
              ev.preventDefault();
              ev.stopPropagation();
              openChipContextMenu(ev.clientX, ev.clientY, preview, sessionId, f);
            });
            frag.appendChild(chip);
          }
          strip.textContent = '';
          strip.appendChild(frag);

          requestAnimationFrame(() => {
            if (!strip.isConnected) return;
            if (activeChip && order === 'natural' && typeof activeChip.scrollIntoView === 'function') {
              activeChip.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', inline: 'nearest', block: 'nearest' });
            } else if (order === 'active-first') {
              strip.scrollLeft = 0;
            }
            if (!reduced && prevLefts.size > 0) {
              const slideDur = parseFloat(getComputedStyle(doc.documentElement).getPropertyValue('--b-dur-slide')) || 145;
              const flipDur = Math.max(160, Math.round(slideDur * 1.55));
              for (const chip of strip.querySelectorAll('.beauty-fnav-chip[data-path]')) {
                const oldL = prevLefts.get(chip.getAttribute('data-path'));
                if (oldL === undefined) continue;
                const dx = Math.round(oldL - chip.getBoundingClientRect().left);
                if (Math.abs(dx) > 1 && Math.abs(dx) < 900 && typeof chip.animate === 'function') {
                  chip.animate(
                    [
                      { transform: 'translate3d(' + dx + 'px, 0, 0)' },
                      { transform: 'translate3d(0, 0, 0)' },
                    ],
                    { duration: flipDur, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' },
                  );
                }
              }
            }
            syncScrub(strip, scrub, thumb);
          });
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
          const { fullPath, parts } = resolvePaths(rawPath, cwd);

          let hostState = hosts.get(preview);
          if (!hostState) {
            header.setAttribute('data-beauty-fnav-host', '1');
            const crumbs = doc.createElement('div');
            crumbs.className = 'beauty-fnav-crumbs';
            crumbs.setAttribute('data-beautify-owned', '');
            header.prepend(crumbs);

            const stripWrap = doc.createElement('div');
            stripWrap.className = 'beauty-fnav-strip-wrap';
            stripWrap.setAttribute('data-beautify-owned', '');
            stripWrap.hidden = !stripEnabled();

            const stripRow = doc.createElement('div');
            stripRow.className = 'beauty-fnav-strip-row';
            const scopePill = doc.createElement('button');
            scopePill.type = 'button';
            scopePill.className = 'beauty-fnav-scope-pill';
            const strip = doc.createElement('div');
            strip.className = 'beauty-fnav-strip';
            const countEl = doc.createElement('span');
            countEl.className = 'beauty-fnav-count';
            const orderBtn = doc.createElement('button');
            orderBtn.type = 'button';
            orderBtn.className = 'beauty-fnav-order-btn';
            orderBtn.title = '切换文件排列顺序';

            stripRow.append(scopePill, strip, countEl, orderBtn);
            stripWrap.appendChild(stripRow);

            const scrub = doc.createElement('div');
            scrub.className = 'beauty-fnav-scrub';
            scrub.setAttribute('data-overflow', '0');
            const track = doc.createElement('div');
            track.className = 'beauty-fnav-scrub-track';
            const thumb = doc.createElement('div');
            thumb.className = 'beauty-fnav-scrub-thumb';
            track.appendChild(thumb);
            scrub.appendChild(track);
            stripWrap.appendChild(scrub);

            header.after(stripWrap);

            hostState = {
              preview,
              header,
              crumbs,
              stripWrap,
              scopePill,
              strip,
              countEl,
              orderBtn,
              scrub,
              thumb,
              rawFiles: [],
              fullPath: '',
              scopeDir: '',
              sessionId,
              reqId: 0,
              ro: null,
            };
            hosts.set(preview, hostState);

            strip.addEventListener('scroll', () => syncScrub(strip, scrub, thumb), { passive: true });
            strip.addEventListener(
              'wheel',
              (e) => {
                if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && strip.scrollWidth > strip.clientWidth) {
                  e.preventDefault();
                  strip.scrollLeft += e.deltaY;
                }
              },
              { passive: false },
            );

            const scrubToClientX = (clientX) => {
              const rect = scrub.getBoundingClientRect();
              const ratio = clamp((clientX - rect.left) / Math.max(1, rect.width), 0, 1);
              strip.scrollLeft = ratio * Math.max(0, strip.scrollWidth - strip.clientWidth);
            };
            scrub.addEventListener('pointerdown', (e) => {
              e.preventDefault();
              scrubToClientX(e.clientX);
              if (scrub.setPointerCapture) {
                try { scrub.setPointerCapture(e.pointerId); } catch (_) {}
              }
              const onMove = (ev) => scrubToClientX(ev.clientX);
              const onUp = () => {
                scrub.removeEventListener('pointermove', onMove);
                scrub.removeEventListener('pointerup', onUp);
                scrub.removeEventListener('pointercancel', onUp);
              };
              scrub.addEventListener('pointermove', onMove);
              scrub.addEventListener('pointerup', onUp);
              scrub.addEventListener('pointercancel', onUp);
            });

            orderBtn.addEventListener('click', () => {
              const cur = configApi.get('fileNavOrder', 'active-first');
              configApi.set('fileNavOrder', cur === 'active-first' ? 'natural' : 'active-first');
            });

            scopePill.addEventListener('click', (e) => {
              e.stopPropagation();
              openDirDropdown(scopePill, hostState.scopeDir || cwd, hostState, async (nextDir) => {
                hostState.scopeDir = nextDir;
                const myReq = ++hostState.reqId;
                const listed = await filesApi.listFilesRecursive(hostState.sessionId, nextDir);
                if (!preview.isConnected || hostState.reqId !== myReq) return;
                hostState.rawFiles = listed.files;
                renderStripChips(hostState);
              });
            });

            if (typeof ResizeObserver === 'function') {
              hostState.ro = new ResizeObserver(() => syncScrub(strip, scrub, thumb));
              hostState.ro.observe(strip);
            }
          }

          if (hostState.fullPath === fullPath && hostState.sessionId === sessionId) return;
          hostState.fullPath = fullPath;
          hostState.sessionId = sessionId;

          const parentDir = fullPath.includes('/') ? fullPath.slice(0, fullPath.lastIndexOf('/')) : cwd;
          if (!hostState.scopeDir) hostState.scopeDir = parentDir || cwd;

          // Render breadcrumbs
          hostState.crumbs.textContent = '';
          const rootLabel = (cwd && cwd.split('/').pop()) || '工作区';
          const rootBtn = doc.createElement('button');
          rootBtn.type = 'button';
          rootBtn.className = 'beauty-fnav-crumb';
          rootBtn.appendChild(iconNode(rootLabel, true));
          const rootTxt = doc.createElement('span');
          rootTxt.textContent = rootLabel;
          rootBtn.appendChild(rootTxt);
          rootBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            openDirDropdown(rootBtn, cwd || parentDir, hostState, async (nextDir) => {
              hostState.scopeDir = nextDir;
              const myReq = ++hostState.reqId;
              const listed = await filesApi.listFilesRecursive(hostState.sessionId, nextDir);
              if (!preview.isConnected || hostState.reqId !== myReq) return;
              hostState.rawFiles = listed.files;
              renderStripChips(hostState);
            });
          });
          hostState.crumbs.appendChild(rootBtn);

          let acc = cwd || '';
          parts.forEach((seg, idx) => {
            const sep = doc.createElement('span');
            sep.className = 'beauty-fnav-sep';
            sep.textContent = '›';
            hostState.crumbs.appendChild(sep);

            const isLast = idx === parts.length - 1;
            acc = acc ? acc + '/' + seg : seg;
            const segDir = isLast ? parentDir : acc;
            const btn = doc.createElement('button');
            btn.type = 'button';
            btn.className = 'beauty-fnav-crumb';
            if (isLast) btn.setAttribute('data-current', '1');
            btn.appendChild(iconNode(seg, !isLast));
            const txt = doc.createElement('span');
            txt.textContent = seg;
            btn.appendChild(txt);
            btn.addEventListener('click', (e) => {
              e.stopPropagation();
              openDirDropdown(btn, segDir, hostState, async (nextDir) => {
                hostState.scopeDir = nextDir;
                const myReq = ++hostState.reqId;
                const listed = await filesApi.listFilesRecursive(hostState.sessionId, nextDir);
                if (!preview.isConnected || hostState.reqId !== myReq) return;
                hostState.rawFiles = listed.files;
                renderStripChips(hostState);
              });
            });
            hostState.crumbs.appendChild(btn);
          });

          if (!stripEnabled()) {
            hostState.stripWrap.hidden = true;
            return;
          }
          hostState.stripWrap.hidden = false;
          const myReq = ++hostState.reqId;
          requestAnimationFrame(async () => {
            if (!preview.isConnected || hostState.reqId !== myReq) return;
            const listed = await filesApi.listFilesRecursive(sessionId, hostState.scopeDir);
            if (!preview.isConnected || hostState.reqId !== myReq) return;
            hostState.rawFiles = listed.files;
            renderStripChips(hostState);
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

        env.on(window, NS + ':reload', async (e) => {
          const k = e.detail && e.detail.key;
          if (k === 'fileNavOrder') {
            for (const st of hosts.values()) {
              if (st.preview.isConnected && stripEnabled()) renderStripChips(st);
            }
          } else if (k === 'fileNavStrip') {
            const on = stripEnabled();
            const filesApi = window.__dshBeautifyFiles;
            for (const st of hosts.values()) {
              if (!st.preview.isConnected) continue;
              st.stripWrap.hidden = !on;
              if (on && filesApi && st.sessionId) {
                const myReq = ++st.reqId;
                const listed = await filesApi.listFilesRecursive(st.sessionId, st.scopeDir);
                if (st.preview.isConnected && st.reqId === myReq) {
                  st.rawFiles = listed.files;
                  renderStripChips(st);
                }
              }
            }
          }
        });
        env.on(
          doc,
          'pointerdown',
          (e) => {
            if (activeDrop && e.target && !activeDrop.contains(e.target)) closeDrop();
            if (activeCtx && e.target && !activeCtx.contains(e.target)) closeCtx();
          },
          true,
        );
        env.on(
          doc,
          'keydown',
          (e) => {
            if (e.key === 'Escape') {
              if (activeDrop) closeDrop();
              if (activeCtx) closeCtx();
            }
          },
          true,
        );

        env.dispose(() => {
          mo.disconnect();
          if (rafId) cancelAnimationFrame(rafId);
          closeDrop();
          closeCtx();
          iconCache.clear();
          for (const st of hosts.values()) {
            if (st.ro) st.ro.disconnect();
            if (st.header && st.header.isConnected) st.header.removeAttribute('data-beauty-fnav-host');
            if (st.crumbs && st.crumbs.parentNode) st.crumbs.remove();
            if (st.stripWrap && st.stripWrap.parentNode) st.stripWrap.remove();
          }
          hosts.clear();
        });
      },
    };