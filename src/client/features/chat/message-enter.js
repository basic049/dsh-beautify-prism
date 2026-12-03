/* features/chat/message-enter.js — Smooth GPU entrance for newly appended chat items */
    const messageEnter = {
      id: 'message-enter',
      title: '新消息入场',
      defaultOn: true,
      setup(env) {
        const doc = document;
        doc.documentElement.setAttribute('data-beautify-msg-enter', '1');
        env.dispose(() => {
          doc.documentElement.removeAttribute('data-beautify-msg-enter');
          for (const el of doc.querySelectorAll('[data-beauty-enter]')) {
            el.removeAttribute('data-beauty-enter');
          }
        });

        env.style(
          [
            '@keyframes beauty-msg-in {',
            '  from { opacity: 0; transform: translate3d(0, 6px, 0); }',
            '  to   { opacity: 1; transform: translate3d(0, 0, 0); }',
            '}',
            'html[data-beautify-msg-enter="1"] [class*="_flowItem"][data-beauty-enter="1"] {',
            '  animation: beauty-msg-in calc(var(--b-dur-fade, 140ms) * 1.45) cubic-bezier(0.23, 1, 0.32, 1) both;',
            '  will-change: transform, opacity;',
            '}',
            '@media (prefers-reduced-motion: reduce) {',
            '  html[data-beautify-msg-enter="1"] [class*="_flowItem"][data-beauty-enter="1"] {',
            '    animation: beauty-msg-in 120ms ease both;',
            '    transform: none !important;',
            '  }',
            '}',
          ].join('\n'),
          'beauty-message-enter-style',
        );

        let suppressUntil = Date.now() + 600;
        let lastSession = '';

        const animateItem = (el) => {
          if (!el || el.nodeType !== 1) return;
          if (configApi.get('motion', 'balanced') === 'off') return;
          if (el.hasAttribute('hidden') || el.hasAttribute('data-turn-process-hidden')) return;
          if (el.hasAttribute('data-beauty-enter')) return;
          el.setAttribute('data-beauty-enter', '1');
          const clear = () => el.removeAttribute('data-beauty-enter');
          el.addEventListener('animationend', clear, { once: true });
          setTimeout(clear, 320);
        };

        const mo = new MutationObserver((records) => {
          const sessEl = doc.querySelector('[data-conversation-session]');
          const sess = sessEl ? sessEl.getAttribute('data-conversation-session') || '' : '';
          if (sess !== lastSession) {
            lastSession = sess;
            suppressUntil = Date.now() + 500;
            return;
          }
          if (Date.now() < suppressUntil) return;

          for (const r of records) {
            const target = r.target;
            if (!target || !target.closest) continue;
            if (!target.closest('[data-conversation-scroll], [class*="_column"], [data-slot="conversation.chat.flow"]')) continue;
            for (const n of r.addedNodes) {
              if (n.nodeType !== 1) continue;
              if (n.matches && n.matches('[class*="_flowItem"]')) {
                animateItem(n);
              }
            }
          }
        });

        mo.observe(doc.body, { childList: true, subtree: true });
        env.dispose(() => mo.disconnect());
      },
    };
