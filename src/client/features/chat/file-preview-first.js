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
