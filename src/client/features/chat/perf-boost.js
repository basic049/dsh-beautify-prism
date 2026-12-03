/* features/chat/perf-boost.js — Offscreen content-visibility & session-switch load shedding */
    const perfBoost = {
      id: 'perf-boost',
      title: '对话与长文件性能优化',
      defaultOn: true,
      setup(env) {
        const doc = document;
        const root = doc.documentElement;
        root.setAttribute('data-beautify-perf', '1');
        env.dispose(() => {
          root.removeAttribute('data-beautify-perf');
          root.removeAttribute('data-beauty-switching');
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
          ].join('\n'),
          'beauty-perf-boost-style',
        );

        let lastSession = '';
        let switchTimer = 0;

        const markSwitching = () => {
          root.setAttribute('data-beauty-switching', '1');
          window.__dshBeautifySwitching = true;
          if (switchTimer) clearTimeout(switchTimer);
          switchTimer = setTimeout(() => {
            switchTimer = 0;
            root.removeAttribute('data-beauty-switching');
            window.__dshBeautifySwitching = false;
          }, 180);
        };

        const mo = new MutationObserver((records) => {
          for (const r of records) {
            const target = r.target;
            if (!target || target.nodeType !== 1) continue;
            const sess = target.getAttribute('data-conversation-session') || '';
            if (sess && sess !== lastSession) {
              lastSession = sess;
              markSwitching();
              break;
            }
          }
        });

        if (doc.body) {
          mo.observe(doc.body, {
            attributes: true,
            subtree: true,
            attributeFilter: ['data-conversation-session'],
          });
        }

        env.dispose(() => {
          mo.disconnect();
          if (switchTimer) clearTimeout(switchTimer);
        });
      },
    };