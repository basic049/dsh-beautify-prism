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
