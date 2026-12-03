/* 44-send-ripple.js — tactile GPU-only ring ripple on composer send */
    const sendRipple = {
      id: 'send-ripple',
      title: '发送涟漪',
      defaultOn: true,
      setup(env) {
        env.style(
          [
            '@keyframes beauty-send-ripple {',
            '  0% { opacity: 0.46; transform: scale(1); }',
            '  100% { opacity: 0; transform: scale(1.58); }',
            '}',
            '.beauty-send-ripple {',
            '  position: fixed; pointer-events: none; z-index: 2147482500;',
            '  border-radius: 999px; box-sizing: border-box;',
            '  border: 1.5px solid var(--b-accent, #4f8dff);',
            '  animation: beauty-send-ripple 260ms cubic-bezier(0.23, 1, 0.32, 1) forwards;',
            '  will-change: transform, opacity;',
            '}',
            '@media (prefers-reduced-motion: reduce) {',
            '  .beauty-send-ripple { display: none !important; }',
            '}',
          ].join('\n'),
          'beauty-send-ripple-style',
        );

        const active = new Set();
        env.dispose(() => {
          for (const el of active) el.remove();
          active.clear();
        });

        const spawnRipple = (btn) => {
          if (prefersReducedMotion() || configApi.get('motion', 'balanced') === 'off') return;
          if (!btn || btn.disabled) return;
          const r = btn.getBoundingClientRect();
          if (!r.width || !r.height) return;

          const ring = doc.createElement('span');
          ring.className = 'beauty-send-ripple';
          ring.setAttribute('data-beautify-owned', '');
          ring.setAttribute('aria-hidden', 'true');
          ring.style.left = Math.round(r.left) + 'px';
          ring.style.top = Math.round(r.top) + 'px';
          ring.style.width = Math.round(r.width) + 'px';
          ring.style.height = Math.round(r.height) + 'px';
          doc.body.appendChild(ring);
          active.add(ring);

          let done = false;
          const cleanup = () => {
            if (done) return;
            done = true;
            active.delete(ring);
            if (ring.parentNode) ring.remove();
          };
          ring.addEventListener('animationend', cleanup, { once: true });
          setTimeout(cleanup, 320);
        };

        env.on(
          doc,
          'click',
          (e) => {
            const btn =
              e.target &&
              e.target.closest &&
              e.target.closest(
                '[data-composer-card] button[class*="_primary"], [data-composer-card] button[aria-busy]:not([aria-haspopup])',
              );
            if (btn) spawnRipple(btn);
          },
          true,
        );

        env.on(
          doc,
          'keydown',
          (e) => {
            if (e.key !== 'Enter' || e.shiftKey || e.isComposing) return;
            const editor =
              e.target &&
              e.target.closest &&
              e.target.closest('[data-composer-card] [contenteditable="true"], [data-composer-card] textarea');
            if (!editor) return;
            const card = editor.closest('[data-composer-card]');
            const btn =
              card &&
              card.querySelector('button[class*="_primary"], button[aria-busy]:not([aria-haspopup])');
            if (btn && !btn.disabled) spawnRipple(btn);
          },
          true,
        );
      },
    };
