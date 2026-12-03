/* features/chat/code-lineno.js — Non-intrusive line-number gutter & line-count badge for code blocks */
    const codeLineno = {
      id: 'code-lineno',
      title: '代码块行号与顶部栏',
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