/* features/sidebar-file-nav.js — lightweight breadcrumb explorer & directory quick-picker (no extra strip/sub-panes) */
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
            '@media (prefers-reduced-motion: reduce) {',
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
        const hosts = new Map();
        const iconCache = new Map();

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
            hostState = { preview, header, crumbs, fullPath: '', sessionId };
            hosts.set(preview, hostState);
          }

          if (hostState.fullPath === fullPath && hostState.sessionId === sessionId) return;
          hostState.fullPath = fullPath;
          hostState.sessionId = sessionId;

          hostState.crumbs.textContent = '';
          const rootLabel = (cwd && cwd.split('/').pop()) || '工作区';
          const rootBtn = doc.createElement('span');
          rootBtn.className = 'beauty-fnav-crumb';
          rootBtn.appendChild(iconNode(rootLabel, true));
          const rootTxt = doc.createElement('span');
          rootTxt.textContent = rootLabel;
          rootBtn.appendChild(rootTxt);
          hostState.crumbs.appendChild(rootBtn);

          parts.forEach((seg, idx) => {
            const sep = doc.createElement('span');
            sep.className = 'beauty-fnav-sep';
            sep.textContent = '›';
            hostState.crumbs.appendChild(sep);

            const isLast = idx === parts.length - 1;
            const btn = doc.createElement('span');
            btn.className = 'beauty-fnav-crumb';
            if (isLast) btn.setAttribute('data-current', '1');
            btn.appendChild(iconNode(seg, !isLast));
            const txt = doc.createElement('span');
            txt.textContent = seg;
            btn.appendChild(txt);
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

        env.dispose(() => {
          mo.disconnect();
          if (rafId) cancelAnimationFrame(rafId);
          iconCache.clear();
          for (const st of hosts.values()) {
            if (st.header && st.header.isConnected) st.header.removeAttribute('data-beauty-fnav-host');
            if (st.crumbs && st.crumbs.parentNode) st.crumbs.remove();
          }
          hosts.clear();
        });
      },
    };
