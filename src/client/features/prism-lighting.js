/* features/prism-lighting.js — Restrained obsidian-prism optical specular rim & pointer glint */
    const prismLighting = {
      id: 'prism-lighting',
      title: '边框高光与微光效',
      defaultOn: true,
      setup(env) {
        const doc = document;
        doc.documentElement.setAttribute('data-beautify-prism', '1');
        env.dispose(() => doc.documentElement.removeAttribute('data-beautify-prism'));

        env.style(
          [
            'html[data-beautify-prism="1"] [data-composer-card] {',
            '  position: relative;',
            '}',
            'html[data-beautify-prism="1"] [data-composer-card]:not([class*="cardWorkspaceTrigger"])::before {',
            '  content: "";',
            '  position: absolute;',
            '  inset: 0 16px auto 16px;',
            '  height: 1px;',
            '  border: 0;',
            '  border-radius: 999px;',
            '  pointer-events: none;',
            '  z-index: 4;',
            '  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.9) 50%, transparent);',
            '  transition: background 180ms ease, box-shadow 180ms ease, opacity 180ms ease;',
            '}',
            'html[data-beautify-prism="1"] body[data-ds-dark-theme] [data-composer-card]:not([class*="cardWorkspaceTrigger"])::before {',
            '  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.18) 35%, rgba(255, 255, 255, 0.24) 50%, rgba(255, 255, 255, 0.18) 65%, transparent);',
            '}',
            'html[data-beautify-prism="1"] [data-composer-card]:not([class*="cardWorkspaceTrigger"]):focus-within::before {',
            '  background: linear-gradient(90deg, transparent 4%, color-mix(in srgb, var(--b-accent, #4f8dff) 55%, #ffffff) 50%, transparent 96%);',
            '  box-shadow: 0 0 8px color-mix(in srgb, var(--b-accent, #4f8dff) 36%, transparent);',
            '}',
            'html[data-beautify-prism="1"] [data-composer-card][data-beauty-glint="1"] {',
            '  background-image: radial-gradient(220px circle at var(--beauty-px, 50%) var(--beauty-py, 0%), color-mix(in srgb, var(--b-accent, #4f8dff) 12%, rgba(255, 255, 255, 0.08)), transparent 68%) !important;',
            '}',
            'html[data-beautify-prism="1"] .beauty-stat-pop,',
            'html[data-beautify-prism="1"] .beauty-omni,',
            'html[data-beautify-prism="1"] button[class*="V4vHZW_toBottom"],',
            'html[data-beautify-prism="1"] [class*="SNx2jG_preview"] {',
            '  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.92), 0 8px 24px -8px rgba(15, 23, 42, 0.14);',
            '}',
            'html[data-beautify-prism="1"] body[data-ds-dark-theme] .beauty-stat-pop,',
            'html[data-beautify-prism="1"] body[data-ds-dark-theme] .beauty-omni,',
            'html[data-beautify-prism="1"] body[data-ds-dark-theme] button[class*="V4vHZW_toBottom"],',
            'html[data-beautify-prism="1"] body[data-ds-dark-theme] [class*="SNx2jG_preview"],',
            'html[data-beautify-prism="1"] body[data-ds-dark-theme] [data-terminal],',
            'html[data-beautify-prism="1"] body[data-ds-dark-theme] [data-diff],',
            'html[data-beautify-prism="1"] body[data-ds-dark-theme] [data-read],',
            'html[data-beautify-prism="1"] body[data-ds-dark-theme] [data-changed-files],',
            'html[data-beautify-prism="1"] body[data-ds-dark-theme] [class*="_0cITKW_root"] {',
            '  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08);',
            '}',
            '@media (prefers-reduced-motion: reduce) {',
            '  html[data-beautify-prism="1"] [data-composer-card]:not([class*="cardWorkspaceTrigger"])::before { transition: none !important; }',
            '}',
          ].join('\n'),
          'beauty-prism-lighting-style',
        );

        let glintRaf = 0;
        let activeCard = null;

        env.on(
          doc,
          'pointermove',
          (e) => {
            if (prefersReducedMotion() || configApi.get('motion', 'balanced') === 'off') return;
            const card = e.target && e.target.closest ? e.target.closest('[data-composer-card]') : null;
            if (!card) {
              if (activeCard) {
                activeCard.removeAttribute('data-beauty-glint');
                activeCard = null;
              }
              return;
            }
            activeCard = card;
            if (glintRaf) return;
            const cx = e.clientX;
            const cy = e.clientY;
            glintRaf = requestAnimationFrame(() => {
              glintRaf = 0;
              if (!activeCard || !activeCard.isConnected) return;
              const r = activeCard.getBoundingClientRect();
              activeCard.style.setProperty('--beauty-px', Math.round(cx - r.left) + 'px');
              activeCard.style.setProperty('--beauty-py', Math.round(cy - r.top) + 'px');
              activeCard.setAttribute('data-beauty-glint', '1');
            });
          },
          { passive: true },
        );

        env.dispose(() => {
          if (glintRaf) cancelAnimationFrame(glintRaf);
          for (const el of doc.querySelectorAll('[data-beauty-glint]')) {
            el.removeAttribute('data-beauty-glint');
          }
        });
      },
    };
