/* features/chat/scroll-nav.js — Smooth ease-out scroll for To-Bottom & Turn Navigator + arrival highlight */
    const scrollNav = {
      id: 'scroll-nav',
      title: '平滑滚底与对话导航动效',
      defaultOn: true,
      setup(env) {
        const doc = document;
        doc.documentElement.setAttribute('data-beautify-scroll-nav', '1');
        env.dispose(() => doc.documentElement.removeAttribute('data-beautify-scroll-nav'));

        env.style(
          [
            '@keyframes beauty-to-bottom-in {',
            '  from { opacity: 0; transform: translate3d(0, 8px, 0) scale(0.95); }',
            '  to   { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }',
            '}',
            '@keyframes beauty-nav-preview-in {',
            '  from { opacity: 0; transform: translate3d(6px, 0, 0) scale(0.97); }',
            '  to   { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }',
            '}',
            '@keyframes beauty-turn-arrive {',
            '  0%   { background-color: color-mix(in srgb, var(--b-accent, #4f8dff) 10%, transparent); }',
            '  100% { background-color: transparent; }',
            '}',
            'html[data-beautify-scroll-nav="1"] button[class*="V4vHZW_toBottom"] {',
            '  border: 1px solid var(--b-agy-line, rgba(15, 23, 42, 0.1)) !important;',
            '  animation: beauty-to-bottom-in calc(var(--b-dur-fade, 140ms) * 1.35) cubic-bezier(0.23, 1, 0.32, 1) both;',
            '  transition: background-color 140ms ease, border-color 140ms ease, transform 140ms cubic-bezier(0.23, 1, 0.32, 1), box-shadow 140ms ease !important;',
            '}',
            '@media (hover: hover) and (pointer: fine) {',
            '  html[data-beautify-scroll-nav="1"] button[class*="V4vHZW_toBottom"]:hover {',
            '    transform: translate3d(0, -1px, 0);',
            '    border-color: var(--b-agy-line-strong, rgba(15, 23, 42, 0.18)) !important;',
            '  }',
            '}',
            'html[data-beautify-scroll-nav="1"] button[class*="V4vHZW_toBottom"]:active {',
            '  transform: scale(0.92);',
            '}',
            'html[data-beautify-scroll-nav="1"] button[class*="V4vHZW_toBottom"]:focus-visible {',
            '  outline: 2px solid var(--b-accent, #4f8dff);',
            '  outline-offset: 2px;',
            '}',
            'html[data-beautify-scroll-nav="1"] [class*="SNx2jG_mark"]::before {',
            '  transition: background-color 150ms ease, width 160ms cubic-bezier(0.23, 1, 0.32, 1), transform 160ms cubic-bezier(0.23, 1, 0.32, 1), opacity 140ms ease !important;',
            '}',
            'html[data-beautify-scroll-nav="1"] [class*="SNx2jG_mark"]:active::before {',
            '  transform: scaleX(0.85);',
            '}',
            'html[data-beautify-scroll-nav="1"] [class*="SNx2jG_preview"] {',
            '  border-radius: 12px !important;',
            '  border: 1px solid var(--b-agy-line, rgba(15, 23, 42, 0.1)) !important;',
            '  animation: beauty-nav-preview-in 150ms cubic-bezier(0.23, 1, 0.32, 1) both;',
            '}',
            'html[data-beautify-scroll-nav="1"] [data-beauty-turn-arrive="1"] {',
            '  border-radius: 10px;',
            '  animation: beauty-turn-arrive 520ms cubic-bezier(0.23, 1, 0.32, 1) both;',
            '}',
            '@media (prefers-reduced-motion: reduce) {',
            '  html[data-beautify-scroll-nav="1"] button[class*="V4vHZW_toBottom"],',
            '  html[data-beautify-scroll-nav="1"] [class*="SNx2jG_preview"],',
            '  html[data-beautify-scroll-nav="1"] [data-beauty-turn-arrive="1"] {',
            '    animation: none !important;',
            '  }',
            '  html[data-beautify-scroll-nav="1"] button[class*="V4vHZW_toBottom"],',
            '  html[data-beautify-scroll-nav="1"] [class*="SNx2jG_mark"]::before {',
            '    transition-duration: 1ms !important;',
            '  }',
            '}',
          ].join('\n'),
          'beauty-scroll-nav-style',
        );

        let activeScroll = null;
        const arriveTimers = new Set();

        const cancelActiveScroll = () => {
          if (activeScroll) {
            activeScroll.cancel();
            activeScroll = null;
          }
        };

        const getMotionFactor = () => {
          if (prefersReducedMotion() || configApi.get('motion', 'balanced') === 'off') return 0;
          const raw = getComputedStyle(doc.documentElement).getPropertyValue('--b-dur-fade');
          const fade = parseFloat(raw) || 140;
          return Math.max(0.65, Math.min(1.5, fade / 140));
        };

        const smoothScrollTo = (scroller, getTargetTop, onDone, onInterrupt) => {
          cancelActiveScroll();
          const factor = getMotionFactor();
          if (factor === 0) {
            onDone?.();
            return;
          }

          const startTop = scroller.scrollTop;
          const dist = Math.abs(getTargetTop() - startTop);
          const duration = Math.round(Math.max(220, Math.min(480, 210 + Math.sqrt(dist) * 5.2)) * factor);
          const startTime = performance.now();
          let rafId = 0;
          let finished = false;

          const INTERRUPT_KEYS = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ']);
          const onUserInterrupt = () => {
            if (finished) return;
            cleanup();
            onInterrupt?.();
          };
          const onKeyInterrupt = (e) => {
            if (INTERRUPT_KEYS.has(e.key)) onUserInterrupt();
          };

          const cleanup = () => {
            finished = true;
            if (rafId) cancelAnimationFrame(rafId);
            scroller.removeEventListener('wheel', onUserInterrupt);
            scroller.removeEventListener('touchstart', onUserInterrupt);
            scroller.removeEventListener('pointerdown', onUserInterrupt);
            window.removeEventListener('keydown', onKeyInterrupt);
            if (activeScroll && activeScroll.cancel === cancel) activeScroll = null;
          };

          const cancel = () => {
            if (!finished) cleanup();
          };
          activeScroll = { cancel };

          scroller.addEventListener('wheel', onUserInterrupt, { passive: true });
          scroller.addEventListener('touchstart', onUserInterrupt, { passive: true });
          scroller.addEventListener('pointerdown', onUserInterrupt, { passive: true });
          window.addEventListener('keydown', onKeyInterrupt, { passive: true });

          const step = (now) => {
            if (finished) return;
            const elapsed = now - startTime;
            const t = Math.min(1, elapsed / duration);
            const ease = 1 - Math.pow(1 - t, 3.6);
            const target = getTargetTop();
            scroller.scrollTop = startTop + (target - startTop) * ease;
            if (t < 1) {
              rafId = requestAnimationFrame(step);
            } else {
              cleanup();
              scroller.scrollTop = getTargetTop();
              onDone?.();
            }
          };

          rafId = requestAnimationFrame(step);
        };

        const pulseArrival = (row) => {
          if (!row || !row.isConnected) return;
          row.removeAttribute('data-beauty-turn-arrive');
          void row.offsetWidth;
          row.setAttribute('data-beauty-turn-arrive', '1');
          const t = setTimeout(() => {
            arriveTimers.delete(t);
            if (row.isConnected) row.removeAttribute('data-beauty-turn-arrive');
          }, 560);
          arriveTimers.add(t);
        };

        const findScroller = (el) =>
          doc.querySelector('[data-conversation-scroll]') ||
          (el && el.closest && el.closest('[class*="V4vHZW_frame"]')?.querySelector('[class*="V4vHZW_scroll"]')) ||
          null;

        const resolveTurnRow = (scroller, mark) => {
          if (!scroller || !mark) return null;
          const rows = scroller.querySelectorAll('[data-chat-turn]:not([hidden]):not([hidden] *)');
          const firstByTurn = new Map();
          for (const r of rows) {
            const turn = Number(r.getAttribute('data-chat-turn'));
            if (Number.isSafeInteger(turn) && !firstByTurn.has(turn)) firstByTurn.set(turn, r);
          }
          const m = (mark.getAttribute('aria-label') || '').match(/\d+/);
          if (m && firstByTurn.has(Number(m[0]))) return firstByTurn.get(Number(m[0]));

          const marksWrap = mark.closest('[class*="SNx2jG_marks"]');
          if (!marksWrap || !marksWrap.querySelector('[class*="SNx2jG_markUnloaded"]')) {
            const idx = Number(mark.getAttribute('data-index'));
            const orderedTurns = Array.from(firstByTurn.keys());
            if (Number.isSafeInteger(idx) && idx >= 0 && idx < orderedTurns.length) {
              return firstByTurn.get(orderedTurns[idx]);
            }
          }
          return null;
        };

        env.on(
          doc,
          'click',
          (e) => {
            if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            if (getMotionFactor() === 0) return;

            const toBottom = e.target && e.target.closest ? e.target.closest('button[class*="V4vHZW_toBottom"]') : null;
            if (toBottom) {
              if (toBottom.__beautyPassThrough) return;
              const scroller = findScroller(toBottom);
              if (!scroller) return;
              const getFloor = () => Math.max(0, scroller.scrollHeight - scroller.clientHeight);
              if (getFloor() - scroller.scrollTop < 8) return;

              e.preventDefault();
              e.stopImmediatePropagation();
              e.stopPropagation();

              toBottom.style.pointerEvents = 'none';
              const btnAnim =
                typeof toBottom.animate === 'function'
                  ? toBottom.animate(
                      [
                        { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' },
                        { opacity: 0, transform: 'translate3d(0, 8px, 0) scale(0.88)' },
                      ],
                      { duration: 150, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'forwards' },
                    )
                  : null;

              smoothScrollTo(
                scroller,
                getFloor,
                () => {
                  if (!toBottom.isConnected) return;
                  toBottom.__beautyPassThrough = true;
                  try {
                    toBottom.click();
                  } finally {
                    toBottom.__beautyPassThrough = false;
                  }
                },
                () => {
                  if (btnAnim) {
                    try {
                      btnAnim.cancel();
                    } catch (_) {}
                  }
                  if (toBottom.isConnected) toBottom.style.pointerEvents = '';
                },
              );
              return;
            }

            const mark = e.target && e.target.closest ? e.target.closest('button[class*="SNx2jG_mark"]') : null;
            if (mark) {
              if (mark.__beautyPassThrough) return;
              const scroller = findScroller(mark);
              if (!scroller) return;

              if (mark.className.includes('SNx2jG_markUnloaded')) {
                const start = performance.now();
                const watch = () => {
                  if (!mark.isConnected || performance.now() - start > 2000) return;
                  if (mark.getAttribute('aria-busy') === 'true') {
                    requestAnimationFrame(watch);
                    return;
                  }
                  pulseArrival(resolveTurnRow(scroller, mark));
                };
                requestAnimationFrame(watch);
                return;
              }

              const targetRow = resolveTurnRow(scroller, mark);
              if (!targetRow) return;

              const getTargetTop = () => {
                const floor = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
                const relTop = targetRow.getBoundingClientRect().top - scroller.getBoundingClientRect().top;
                return Math.max(0, Math.min(floor, scroller.scrollTop + relTop - 24));
              };

              if (Math.abs(getTargetTop() - scroller.scrollTop) < 8) {
                pulseArrival(targetRow);
                return;
              }

              e.preventDefault();
              e.stopImmediatePropagation();
              e.stopPropagation();

              smoothScrollTo(scroller, getTargetTop, () => {
                if (mark.isConnected) {
                  mark.__beautyPassThrough = true;
                  try {
                    mark.click();
                  } finally {
                    mark.__beautyPassThrough = false;
                  }
                }
                pulseArrival(targetRow);
              });
            }
          },
          true,
        );

        env.dispose(() => {
          cancelActiveScroll();
          for (const t of arriveTimers) clearTimeout(t);
          arriveTimers.clear();
          for (const el of doc.querySelectorAll('[data-beauty-turn-arrive]')) {
            el.removeAttribute('data-beauty-turn-arrive');
          }
        });
      },
    };
