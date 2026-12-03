/* features/chat/scroll-fade.js — Non-masking top/bottom edge scrims for live chat scrollport */
    const scrollFade = {
      id: 'scroll-fade',
      title: '消息区边缘渐隐',
      defaultOn: true,
      setup(env) {
        const doc = document;
        doc.documentElement.setAttribute('data-beautify-scroll-fade', '1');

        env.style(
          [
            '.beauty-scroll-scrim-top,',
            '.beauty-scroll-scrim-bottom {',
            '  position: absolute;',
            '  left: 0;',
            '  right: 14px;',
            '  pointer-events: none;',
            '  z-index: 4;',
            '  opacity: 0;',
            '  transition: opacity 160ms ease;',
            '  will-change: opacity;',
            '}',
            '.beauty-scroll-scrim-top {',
            '  top: 0;',
            '  height: 24px;',
            '  background: linear-gradient(to bottom, var(--dsw-alias-bg-base, #f8fafc), transparent);',
            '}',
            '.beauty-scroll-scrim-bottom {',
            '  bottom: 0;',
            '  height: 32px;',
            '  background: linear-gradient(to top, var(--dsw-alias-bg-base, #f8fafc), transparent);',
            '}',
            '.beauty-scroll-scrim-top[data-on="1"],',
            '.beauty-scroll-scrim-bottom[data-on="1"] {',
            '  opacity: 1;',
            '}',
            '@media (prefers-reduced-motion: reduce) {',
            '  .beauty-scroll-scrim-top, .beauty-scroll-scrim-bottom { transition-duration: 1ms !important; }',
            '}',
          ].join('\n'),
          'beauty-scroll-fade-style',
        );

        const bound = new WeakMap();
        let activeScroller = null;

        const update = (el) => {
          const pair = bound.get(el);
          if (!pair || !el.isConnected) return;
          const top = el.scrollTop > 8;
          const bottom = el.scrollHeight - el.scrollTop - el.clientHeight > 8;
          pair.top.setAttribute('data-on', top ? '1' : '0');
          pair.bottom.setAttribute('data-on', bottom ? '1' : '0');
        };

        let deferredScrollFade = false;
        const ro = typeof ResizeObserver === 'function'
          ? new ResizeObserver((entries) => {
              if (window.__dshBeautifySwitching) {
                deferredScrollFade = true;
                return;
              }
              for (const entry of entries) update(entry.target);
            })
          : null;
        env.on(window, 'dsh-beautify-switch-end', () => {
          if (deferredScrollFade && activeScroller && activeScroller.isConnected) {
            deferredScrollFade = false;
            update(activeScroller);
          }
        });

        const scan = () => {
          if (activeScroller && activeScroller.isConnected && bound.has(activeScroller)) return;
          const targets = doc.querySelectorAll('[data-conversation-scroll], [class*="V4vHZW_scroll"]:not([data-conversation-scroll] *)');
          for (const el of targets) {
            if (!bound.has(el)) {
              const host =
                el.closest('[class*="an3WzG_body"], [class*="V4vHZW_root"], [class*="V4vHZW_frame"]') ||
                el.parentElement;
              if (!host) continue;
              const topScrim = doc.createElement('div');
              topScrim.className = 'beauty-scroll-scrim-top';
              topScrim.setAttribute('data-beautify-owned', '');
              topScrim.setAttribute('aria-hidden', 'true');
              const bottomScrim = doc.createElement('div');
              bottomScrim.className = 'beauty-scroll-scrim-bottom';
              bottomScrim.setAttribute('data-beautify-owned', '');
              bottomScrim.setAttribute('aria-hidden', 'true');
              host.appendChild(topScrim);
              host.appendChild(bottomScrim);
              bound.set(el, { top: topScrim, bottom: bottomScrim });
              env.on(el, 'scroll', () => update(el), { passive: true });
              if (ro) ro.observe(el);
            }
            activeScroller = el;
            update(el);
          }
        };

        let rafId = 0;
        const scanSoon = () => {
          if (activeScroller && activeScroller.isConnected && bound.has(activeScroller)) return;
          if (rafId) return;
          rafId = raf(() => {
            rafId = 0;
            scan();
          });
        };

        const mo = new MutationObserver(scanSoon);
        mo.observe(doc.body, { childList: true, subtree: true });
        scan();

        env.dispose(() => {
          doc.documentElement.removeAttribute('data-beautify-scroll-fade');
          mo.disconnect();
          if (ro) ro.disconnect();
          if (rafId) cancelRaf(rafId);
          for (const el of doc.querySelectorAll('.beauty-scroll-scrim-top, .beauty-scroll-scrim-bottom')) {
            el.remove();
          }
        });
      },
    };
