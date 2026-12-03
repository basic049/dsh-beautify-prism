/* features/chat/perf-boost.js — Offscreen content-visibility, session load shedding & GPU-only sidebar/rightbar motion */
    const perfBoost = {
      id: 'perf-boost',
      title: '对话与侧栏性能优化',
      defaultOn: true,
      setup(env) {
        const doc = document;
        const root = doc.documentElement;
        root.setAttribute('data-beautify-perf', '1');
        env.dispose(() => {
          root.removeAttribute('data-beautify-perf');
          root.removeAttribute('data-beauty-switching');
          root.style.removeProperty('--beauty-rb-lock-w');
          window.__dshBeautifySwitching = false;
        });

        env.style(
          [
            'html[data-beautify-perf="1"] [data-chat-flow] > [class*="V4vHZW_flowItem"] {',
            '  contain: style;',
            '}',
            'html[data-beautify-perf="1"] [data-chat-flow] > [class*="V4vHZW_flowItem"]:not(:nth-last-child(-n+16)):not(:hover):not(:focus-within) {',
            '  content-visibility: auto;',
            '  contain-intrinsic-size: auto 72px;',
            '}',
            'html[data-beautify-perf="1"] [data-textpreview-plain] > [data-textpreview-page]:not(:first-child) {',
            '  content-visibility: auto;',
            '  contain-intrinsic-size: auto 600px;',
            '}',
            'html[data-beautify-perf="1"] [data-code-preview] [class*="_line_"] {',
            '  contain: style;',
            '}',
            'html[data-beautify-perf="1"] [data-code-preview] [class*="_line_"]:nth-child(n+80) {',
            '  content-visibility: auto;',
            '  contain-intrinsic-size: auto 20px;',
            '}',
            /* Keep smooth drawer animation on sidebar/rightbar open & close with --ease-drawer,
               while locking closing rightbar inner width (zero code/text reflow!) and shedding
               expensive blur/shadows during the transition so closing is even smoother than native. */
            'html[data-beautify-perf="1"] [class*="mP3x-q_frame"][data-animating] {',
            '  transition: grid-template-columns var(--b-dur-drawer, 210ms) cubic-bezier(0.32, 0.72, 0, 1) !important;',
            '}',
            'html[data-beautify-perf="1"] [class*="mP3x-q_frame"][data-animating] [class*="mP3x-q_handle"] {',
            '  transition: left var(--b-dur-drawer, 210ms) cubic-bezier(0.32, 0.72, 0, 1) !important;',
            '}',
            'html[data-beautify-perf="1"] [class*="mP3x-q_frame"][data-animating] [class*="mP3x-q_centerCol"],',
            'html[data-beautify-perf="1"] [class*="mP3x-q_frame"][data-animating] [class*="mP3x-q_rightbarCol"],',
            'html[data-beautify-perf="1"] [class*="mP3x-q_frame"][data-animating] [class*="mP3x-q_sidebarCol"] {',
            '  contain: layout style !important;',
            '  overflow: hidden !important;',
            '}',
            'html[data-beautify-perf="1"] [class*="mP3x-q_frame"][data-animating][data-rightbar-collapsed] [class*="mP3x-q_rightbarCol"] > * {',
            '  min-width: var(--beauty-rb-lock-w, 420px) !important;',
            '  contain: layout style paint !important;',
            '  pointer-events: none !important;',
            '  opacity: 0 !important;',
            '  transition: opacity 110ms cubic-bezier(0.23, 1, 0.32, 1) !important;',
            '}',
            'html[data-beautify-perf="1"] [class*="mP3x-q_frame"][data-animating] [data-composer-card],',
            'html[data-beautify-perf="1"] [class*="mP3x-q_frame"][data-animating] [data-beauty-surface="1"] {',
            '  -webkit-backdrop-filter: none !important;',
            '  backdrop-filter: none !important;',
            '}',
            'html[data-beautify-perf="1"] [class*="mP3x-q_frame"][data-animating] .beauty-prism-glint-layer {',
            '  display: none !important;',
            '}',
            'html[data-beautify-perf="1"] [class*="mP3x-q_frame"][data-sidebar-drawer] [class*="mP3x-q_sidebarCol"],',
            'html[data-beautify-perf="1"] [class*="mP3x-q_frame"][data-sidebar-drawer][data-sidebar-collapsed] [class*="mP3x-q_sidebarCol"] {',
            '  transition-duration: var(--b-dur-drawer, 245ms) !important;',
            '  transition-timing-function: cubic-bezier(0.32, 0.72, 0, 1) !important;',
            '}',
            'html[data-beautify-perf="1"][data-beauty-switching="1"] [data-terminal][data-running]::after {',
            '  animation-play-state: paused !important;',
            '}',
            'html[data-beautify-perf="1"][data-beauty-switching="1"] .beauty-prism-sheen {',
            '  opacity: 0 !important;',
            '}',
            'html[data-beautify-perf="1"][data-beauty-switching="1"] [data-composer-card] {',
            '  -webkit-backdrop-filter: none !important;',
            '  backdrop-filter: none !important;',
            '}',
            '@media (prefers-reduced-motion: reduce) {',
            '  html[data-beautify-perf="1"] [class*="mP3x-q_frame"] * { animation: none !important; }',
            '}',
          ].join('\n'),
          'beauty-perf-boost-style',
        );

        let lastSession = '';
        let switchTimer = 0;
        let lastRightCollapsed = null;
        let lastLeftCollapsed = null;

        const markSwitching = (ms = 220) => {
          root.setAttribute('data-beauty-switching', '1');
          window.__dshBeautifySwitching = true;
          if (switchTimer) clearTimeout(switchTimer);
          switchTimer = setTimeout(() => {
            switchTimer = 0;
            root.removeAttribute('data-beauty-switching');
            window.__dshBeautifySwitching = false;
            try { window.dispatchEvent(new Event('dsh-beautify-switch-end')); } catch (_) {}
          }, ms);
        };

        const animatePane = (el, fromX, dur) => {
          if (!el || !el.isConnected || typeof el.animate !== 'function') return;
          if (prefersReducedMotion() || configApi.get('motion', 'balanced') === 'off') return;
          if (el.__beautyPaneAnim) {
            try { el.__beautyPaneAnim.cancel(); } catch (_) {}
          }
          const anim = el.animate(
            [
              { opacity: 0.01, transform: 'translate3d(' + fromX + 'px, 0, 0)' },
              { opacity: 1, transform: 'translate3d(0, 0, 0)' },
            ],
            { duration: dur, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' },
          );
          el.__beautyPaneAnim = anim;
          anim.onfinish = () => { if (el.__beautyPaneAnim === anim) el.__beautyPaneAnim = null; };
          anim.oncancel = () => { if (el.__beautyPaneAnim === anim) el.__beautyPaneAnim = null; };
        };

        const getDrawerDur = () => {
          const raw = getComputedStyle(root).getPropertyValue('--b-dur-drawer');
          return Math.max(120, Math.round(parseFloat(raw) || 210));
        };

        const mo = new MutationObserver((records) => {
          for (const r of records) {
            const target = r.target;
            if (!target || target.nodeType !== 1) continue;
            if (r.attributeName === 'data-conversation-session') {
              const sess = target.getAttribute('data-conversation-session') || '';
              if (sess && sess !== lastSession) {
                lastSession = sess;
                markSwitching(180);
                break;
              }
            } else if (r.attributeName === 'data-rightbar-collapsed') {
              const collapsed = target.hasAttribute('data-rightbar-collapsed');
              if (lastRightCollapsed !== null && collapsed !== lastRightCollapsed) {
                const dur = getDrawerDur();
                const rightCol = target.querySelector('[class*="mP3x-q_rightbarCol"]');
                if (collapsed && rightCol) {
                  const lockW = Math.round(rightCol.getBoundingClientRect().width);
                  if (lockW > 120) root.style.setProperty('--beauty-rb-lock-w', lockW + 'px');
                }
                markSwitching(dur + 40);
                if (!collapsed && rightCol) {
                  requestAnimationFrame(() => animatePane(rightCol, 16, dur));
                }
              }
              lastRightCollapsed = collapsed;
            } else if (r.attributeName === 'data-sidebar-collapsed') {
              const collapsed = target.hasAttribute('data-sidebar-collapsed');
              if (lastLeftCollapsed !== null && collapsed !== lastLeftCollapsed && !target.hasAttribute('data-sidebar-drawer')) {
                const dur = getDrawerDur();
                markSwitching(dur + 40);
                if (!collapsed) {
                  const leftCol = target.querySelector('[class*="mP3x-q_sidebarCol"]');
                  requestAnimationFrame(() => animatePane(leftCol, -16, dur));
                }
              }
              lastLeftCollapsed = collapsed;
            }
          }
        });

        const frame = doc.querySelector('[class*="mP3x-q_frame"]');
        if (frame) {
          lastRightCollapsed = frame.hasAttribute('data-rightbar-collapsed');
          lastLeftCollapsed = frame.hasAttribute('data-sidebar-collapsed');
        }

        if (doc.body) {
          mo.observe(doc.body, {
            attributes: true,
            subtree: true,
            attributeFilter: ['data-conversation-session', 'data-rightbar-collapsed', 'data-sidebar-collapsed'],
          });
        }

        env.dispose(() => {
          mo.disconnect();
          if (switchTimer) clearTimeout(switchTimer);
        });
      },
    };
