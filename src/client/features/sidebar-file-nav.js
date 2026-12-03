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
