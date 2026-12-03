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
