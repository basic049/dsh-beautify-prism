/* features/chat/view-transition.js — GPU session & view-tab (Chat / Trajectory / Context) transitions + sliding ink */
    const viewTransition = {
      id: 'view-transition',
      title: '会话与视图切换动效',
      defaultOn: true,
      setup(env) {
        const doc = document;
        doc.documentElement.setAttribute('data-beautify-view-tx', '1');
        env.dispose(() => doc.documentElement.removeAttribute('data-beautify-view-tx'));

        env.style(
          [
            'html[data-beautify-view-tx="1"] [data-conversation-tabs] [role="tab"] {',
            '  transition: color 160ms ease, transform 120ms cubic-bezier(0.23, 1, 0.32, 1);',
            '}',
            'html[data-beautify-view-tx="1"] [data-conversation-tabs] [role="tab"]:active {',
            '  transform: scale(0.97);',
            '}',
            'html[data-beautify-view-tx="1"] [class*="an3WzG_tabs"][data-beauty-ink="1"] [class*="an3WzG_tabActive"]::after {',
            '  background: transparent !important;',
            '}',
            '.beauty-view-ink {',
            '  position: absolute;',
            '  left: 0;',
            '  bottom: -1px;',
            '  width: 100px;',
            '  height: 2px;',
            '  border-radius: 2px;',
            '  pointer-events: none;',
            '  transform-origin: left center;',
            '  opacity: 0;',
            '  background: var(--dsw-alias-state-business-primary, var(--b-accent, #4f8dff));',
            '  will-change: transform, opacity;',
            '}',
            '.beauty-view-ink[data-ready="1"] {',
            '  transition: transform calc(var(--b-dur-slide, 145ms) * 1.45) cubic-bezier(0.23, 1, 0.32, 1), opacity 140ms ease;',
            '}',
            '@media (prefers-reduced-motion: reduce) {',
            '  .beauty-view-ink { transition: none !important; }',
            '  html[data-beautify-view-tx="1"] [data-conversation-tabs] [role="tab"] { transition-duration: 1ms !important; transform: none !important; }',
            '}',
          ].join('\n'),
          'beauty-view-transition-style',
        );

        const getDurations = () => {
          if (prefersReducedMotion() || configApi.get('motion', 'balanced') === 'off') return null;
          const raw = getComputedStyle(doc.documentElement).getPropertyValue('--b-dur-fade');
          const fade = parseFloat(raw) || 140;
          return {
            sessionDur: Math.max(140, Math.round(fade * 1.45)),
            viewDur: Math.max(130, Math.round(fade * 1.35)),
          };
        };

        const animateEl = (el, keyframes, duration) => {
          if (!el || typeof el.animate !== 'function') return;
          if (el.__beautyViewAnim) {
            try {
              el.__beautyViewAnim.cancel();
            } catch (_) {}
          }
          const anim = el.animate(keyframes, {
            duration,
            easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
          });
          el.__beautyViewAnim = anim;
          anim.onfinish = () => {
            if (el.__beautyViewAnim === anim) el.__beautyViewAnim = null;
          };
          anim.oncancel = () => {
            if (el.__beautyViewAnim === anim) el.__beautyViewAnim = null;
          };
        };

        let observedTabsWrap = null;
        let ro = null;
        let deferredTabInk = false;
        env.on(window, 'dsh-beautify-switch-end', () => {
          if (deferredTabInk && observedTabsWrap && observedTabsWrap.isConnected) {
            deferredTabInk = false;
            syncTabInk(observedTabsWrap, true);
          }
        });

        const syncTabInk = (tabsWrap, immediate) => {
          if (!tabsWrap || !tabsWrap.isConnected) return;
          let ink = tabsWrap.querySelector(':scope > .beauty-view-ink');
          if (!ink) {
            ink = doc.createElement('span');
            ink.className = 'beauty-view-ink';
            ink.setAttribute('data-beautify-owned', '');
            ink.setAttribute('aria-hidden', 'true');
            tabsWrap.appendChild(ink);
          }
          tabsWrap.setAttribute('data-beauty-ink', '1');

          if (observedTabsWrap !== tabsWrap) {
            if (ro) ro.disconnect();
            observedTabsWrap = tabsWrap;
            if (typeof ResizeObserver === 'function') {
              ro = new ResizeObserver(() => {
                if (window.__dshBeautifySwitching) {
                  deferredTabInk = true;
                  return;
                }
                syncTabInk(tabsWrap, true);
              });
              ro.observe(tabsWrap);
            }
          }

          const activeTab = tabsWrap.querySelector('[data-conversation-tabs] [role="tab"][aria-selected="true"]');
          if (!activeTab) {
            ink.style.opacity = '0';
            return;
          }

          const wrapRect = tabsWrap.getBoundingClientRect();
          const tabRect = activeTab.getBoundingClientRect();
          if (tabRect.width <= 0) return;

          const inset = Math.min(10, tabRect.width * 0.2);
          const x = tabRect.left - wrapRect.left + inset;
          const w = Math.max(12, tabRect.width - inset * 2);
          const tx = 'translate3d(' + x.toFixed(1) + 'px, 0, 0) scaleX(' + (w / 100).toFixed(4) + ')';

          const reduced = prefersReducedMotion() || configApi.get('motion', 'balanced') === 'off';
          if (immediate || reduced) {
            ink.setAttribute('data-ready', '0');
            ink.style.transform = tx;
            ink.style.opacity = '1';
            if (!reduced) {
              requestAnimationFrame(() => {
                if (ink.isConnected) ink.setAttribute('data-ready', '1');
              });
            }
          } else {
            ink.setAttribute('data-ready', '1');
            ink.style.transform = tx;
            ink.style.opacity = '1';
          }
        };

        let initialized = false;
        let lastSession = '';
        let lastPhase = '';
        let lastViewKey = '';
        let lastTabIndex = -1;
        let evalRaf = 0;

        const evaluateState = () => {
          const content = doc.querySelector('[data-conversation-content]');
          const tabsWrap = doc.querySelector('[class*="an3WzG_tabs"]');
          const viewArea = content ? content.querySelector('[class*="an3WzG_viewArea"]') : null;
          const titleCluster = doc.querySelector('[class*="an3WzG_titleCluster"]');

          const session = content ? content.getAttribute('data-conversation-session') || '' : '';
          const phase = content ? content.getAttribute('data-content-phase') || '' : '';
          const tabs = tabsWrap ? Array.from(tabsWrap.querySelectorAll('[data-conversation-tabs] [role="tab"]')) : [];
          const tabIdx = tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true');
          const viewKey = tabIdx >= 0 ? (tabs[tabIdx].textContent || '').trim() || String(tabIdx) : '';

          if (!initialized) {
            initialized = true;
            lastSession = session;
            lastPhase = phase;
            lastViewKey = viewKey;
            lastTabIndex = tabIdx;
            if (tabsWrap) syncTabInk(tabsWrap, true);
            return;
          }

          const durs = getDurations();

          if (session && session !== lastSession) {
            lastSession = session;
            lastPhase = phase;
            lastViewKey = viewKey;
            lastTabIndex = tabIdx;
            if (tabsWrap) syncTabInk(tabsWrap, true);
            if (durs && viewArea) {
              requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                  if (viewArea.isConnected) {
                    /* Pure opacity crossfade on the heavy viewArea avoids rasterizing the entire
                       conversation subtree with a transform layer during React commit. */
                    animateEl(
                      viewArea,
                      [
                        { opacity: 0.01 },
                        { opacity: 1 },
                      ],
                      Math.round(durs.sessionDur * 0.85),
                    );
                  }
                  if (titleCluster && titleCluster.isConnected) {
                    animateEl(
                      titleCluster,
                      [
                        { opacity: 0, transform: 'translate3d(0, 3px, 0)' },
                        { opacity: 1, transform: 'translate3d(0, 0, 0)' },
                      ],
                      Math.round(durs.sessionDur * 0.85),
                    );
                  }
                });
              });
            }
            return;
          }

          if (session === lastSession && phase === 'active' && lastPhase && lastPhase !== 'active') {
            lastPhase = phase;
            if (durs && viewArea) {
              animateEl(
                viewArea,
                [
                  { opacity: 0, transform: 'translate3d(0, 6px, 0)' },
                  { opacity: 1, transform: 'translate3d(0, 0, 0)' },
                ],
                durs.viewDur,
              );
            }
            return;
          }
          lastPhase = phase;

          if (session === lastSession && viewKey && viewKey !== lastViewKey) {
            const dir = tabIdx >= 0 && lastTabIndex >= 0 && tabIdx !== lastTabIndex ? (tabIdx > lastTabIndex ? 1 : -1) : 1;
            lastViewKey = viewKey;
            lastTabIndex = tabIdx;
            if (tabsWrap) syncTabInk(tabsWrap, false);
            if (durs && viewArea) {
              requestAnimationFrame(() => {
                if (viewArea.isConnected) {
                  animateEl(
                    viewArea,
                    [
                      { opacity: 0, transform: 'translate3d(' + dir * 10 + 'px, 0, 0)' },
                      { opacity: 1, transform: 'translate3d(0, 0, 0)' },
                    ],
                    durs.viewDur,
                  );
                }
              });
            }
            return;
          }

          if (tabsWrap && !tabsWrap.querySelector(':scope > .beauty-view-ink')) {
            syncTabInk(tabsWrap, true);
          }
        };

        const scheduleEval = () => {
          if (evalRaf) return;
          evalRaf = requestAnimationFrame(() => {
            evalRaf = 0;
            evaluateState();
          });
        };

        const mo = new MutationObserver((records) => {
          let relevant = !observedTabsWrap || !observedTabsWrap.isConnected;
          if (!relevant) {
            for (const r of records) {
              if (r.type === 'attributes') {
                relevant = true;
                break;
              }
            }
          }
          if (relevant) scheduleEval();
        });
        mo.observe(doc.body, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ['data-conversation-session', 'data-content-phase', 'aria-selected'],
        });
        evaluateState();

        env.dispose(() => {
          mo.disconnect();
          if (ro) ro.disconnect();
          if (evalRaf) cancelAnimationFrame(evalRaf);
          for (const el of doc.querySelectorAll('.beauty-view-ink')) el.remove();
          for (const el of doc.querySelectorAll('[data-beauty-ink]')) el.removeAttribute('data-beauty-ink');
        });
      },
    };
