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
            'html[data-beautify-prism="1"] .beauty-prism-glint-layer {',
            '  position: absolute;',
            '  inset: 0;',
            '  border-radius: inherit;',
            '  overflow: hidden;',
            '  pointer-events: none;',
            '  z-index: 1;',
            '}',
            'html[data-beautify-prism="1"] .beauty-prism-glint-orb {',
            '  position: absolute;',
            '  top: 0;',
            '  left: 0;',
            '  width: 280px;',
            '  height: 280px;',
            '  margin: -140px 0 0 -140px;',
            '  border-radius: 50%;',
            '  pointer-events: none;',
            '  opacity: 0;',
            '  background: radial-gradient(circle at center, color-mix(in srgb, var(--b-accent, #4f8dff) 11%, rgba(255, 255, 255, 0.14)) 0%, color-mix(in srgb, var(--b-accent, #4f8dff) 4%, transparent) 44%, transparent 72%);',
            '  transition: opacity 220ms cubic-bezier(0.23, 1, 0.32, 1);',
            '  will-change: transform, opacity;',
            '}',
            'html[data-beautify-prism="1"] body[data-ds-dark-theme] .beauty-prism-glint-orb {',
            '  background: radial-gradient(circle at center, color-mix(in srgb, var(--b-accent, #4f8dff) 14%, rgba(255, 255, 255, 0.08)) 0%, color-mix(in srgb, var(--b-accent, #4f8dff) 5%, transparent) 44%, transparent 72%);',
            '}',
            'html[data-beautify-prism="1"] .beauty-prism-glint-layer[data-on="1"] .beauty-prism-glint-orb {',
            '  opacity: 1;',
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
        let lastX = 0;
        let lastY = 0;
        const glintLayers = new WeakMap();

        const ensureGlintLayer = (card) => {
          let entry = glintLayers.get(card);
          if (entry && entry.layer.isConnected) return entry;
          const layer = doc.createElement('div');
          layer.className = 'beauty-prism-glint-layer';
          layer.setAttribute('data-beautify-owned', '');
          layer.setAttribute('aria-hidden', 'true');
          const orb = doc.createElement('div');
          orb.className = 'beauty-prism-glint-orb';
          layer.appendChild(orb);
          card.prepend(layer);
          entry = { layer, orb };
          glintLayers.set(card, entry);
          return entry;
        };

        const hideActiveGlint = () => {
          if (!activeCard) return;
          const entry = glintLayers.get(activeCard);
          if (entry && entry.layer.isConnected) entry.layer.setAttribute('data-on', '0');
          activeCard = null;
        };

        env.on(
          doc,
          'pointermove',
          (e) => {
            if (prefersReducedMotion() || configApi.get('motion', 'balanced') === 'off') return;
            const card = e.target && e.target.closest ? e.target.closest('[data-composer-card]') : null;
            if (!card) {
              hideActiveGlint();
              return;
            }
            if (activeCard && activeCard !== card) hideActiveGlint();
            activeCard = card;
            lastX = e.clientX;
            lastY = e.clientY;
            if (glintRaf) return;
            glintRaf = requestAnimationFrame(() => {
              glintRaf = 0;
              if (!activeCard || !activeCard.isConnected) return;
              const r = activeCard.getBoundingClientRect();
              const entry = ensureGlintLayer(activeCard);
              const px = Math.round(lastX - r.left);
              const py = Math.round(lastY - r.top);
              entry.orb.style.transform = 'translate3d(' + px + 'px, ' + py + 'px, 0)';
              entry.layer.setAttribute('data-on', '1');
            });
          },
          { passive: true },
        );
        env.on(doc, 'pointerleave', hideActiveGlint, { passive: true });

        env.dispose(() => {
          if (glintRaf) cancelAnimationFrame(glintRaf);
          for (const el of doc.querySelectorAll('.beauty-prism-glint-layer')) el.remove();
        });
      },
    };
