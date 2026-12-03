/* features/theme-scheme.js — Obsidian Dark (default) & Porcelain Light surface tokens + host theme sync */
    const themeScheme = {
      id: 'theme-scheme',
      title: '曜石 / 瓷白主题配色',
      defaultOn: true,
      setup(env) {
        const doc = document;
        const root = doc.documentElement;
        const scheme = configApi.get('colorScheme', 'obsidian');
        root.setAttribute('data-beautify-scheme', scheme);
        env.dispose(() => root.removeAttribute('data-beautify-scheme'));

        let appliedFallbackDark = false;
        const hadDarkBefore = doc.body && doc.body.hasAttribute('data-ds-dark-theme');

        const syncHostTheme = () => {
          const bridge = window.__dshBeautifyTheme;
          if (scheme === 'obsidian') {
            if (bridge && typeof bridge.get === 'function' && typeof bridge.setTheme === 'function') {
              const cur = bridge.get();
              if (!cur || cur.preference !== 'dark') bridge.setTheme('dark');
            } else if (doc.body && !doc.body.hasAttribute('data-ds-dark-theme')) {
              doc.body.setAttribute('data-ds-dark-theme', 'true');
              appliedFallbackDark = true;
            }
          } else if (scheme === 'porcelain') {
            if (bridge && typeof bridge.get === 'function' && typeof bridge.setTheme === 'function') {
              const cur = bridge.get();
              if (!cur || cur.preference !== 'light') bridge.setTheme('light');
            } else if (doc.body && doc.body.hasAttribute('data-ds-dark-theme')) {
              doc.body.removeAttribute('data-ds-dark-theme');
            }
          }
        };

        syncHostTheme();
        env.on(window, NS + ':theme-ready', syncHostTheme);
        env.dispose(() => {
          if (appliedFallbackDark && !hadDarkBefore && doc.body) {
            doc.body.removeAttribute('data-ds-dark-theme');
          }
        });

        env.style(
          [
            'html[data-beautify-scheme="obsidian"],',
            'html[data-beautify-scheme="obsidian"] body,',
            'html[data-beautify-scheme="obsidian"] body[data-ds-dark-theme] {',
            '  --dsw-alias-bg-base: #0E0E11 !important;',
            '  --dsw-specific-sidebar-fill: #09090B !important;',
            '  --dsw-alias-bg-layer-1: #131419 !important;',
            '  --dsw-alias-bg-layer-2: #17181E !important;',
            '  --dsw-alias-bg-layer-3: #1C1D24 !important;',
            '  --dsw-alias-markdown-code-block: #121318 !important;',
            '  --dsw-alias-markdown-code-block-banner: #17181F !important;',
            '  --dsw-alias-markdown-inline-code: rgba(255, 255, 255, 0.075) !important;',
            '  --dsw-alias-settings-card-fill: #131419 !important;',
            '  --dsw-alias-settings-card-stroke: rgba(255, 255, 255, 0.085) !important;',
            '  --dsw-alias-border-l1: rgba(255, 255, 255, 0.12) !important;',
            '  --dsw-alias-border-l2: rgba(255, 255, 255, 0.085) !important;',
            '  --dsw-alias-border-l3: rgba(255, 255, 255, 0.06) !important;',
            '  --dsw-alias-interactive-bg-hover: rgba(255, 255, 255, 0.058) !important;',
            '  --dsw-alias-interactive-bg-active: rgba(255, 255, 255, 0.095) !important;',
            '  --dsw-alias-label-primary: #F2F4F8 !important;',
            '  --dsw-alias-label-secondary: #B4BAC6 !important;',
            '  --dsw-alias-label-tertiary: #7D8596 !important;',
            '  --dsw-alias-button-floating-fill: #17181E !important;',
            '  --dsw-alias-button-floating-hover: #1F212A !important;',
            '  --b-agy-line: rgba(255, 255, 255, 0.09) !important;',
            '  --b-agy-line-strong: rgba(255, 255, 255, 0.16) !important;',
            '}',
            'html[data-beautify-scheme="porcelain"],',
            'html[data-beautify-scheme="porcelain"] body {',
            '  --dsw-alias-bg-base: #FFFFFF !important;',
            '  --dsw-specific-sidebar-fill: #F3F6FA !important;',
            '  --dsw-alias-bg-layer-1: #FFFFFF !important;',
            '  --dsw-alias-bg-layer-2: #FFFFFF !important;',
            '  --dsw-alias-bg-layer-3: #F1F5F9 !important;',
            '  --dsw-alias-markdown-code-block: #F8FAFC !important;',
            '  --dsw-alias-markdown-code-block-banner: #F1F5F9 !important;',
            '  --dsw-alias-markdown-inline-code: rgba(15, 23, 42, 0.055) !important;',
            '  --dsw-alias-settings-card-fill: #FFFFFF !important;',
            '  --dsw-alias-settings-card-stroke: rgba(15, 23, 42, 0.09) !important;',
            '  --dsw-alias-border-l1: rgba(15, 23, 42, 0.12) !important;',
            '  --dsw-alias-border-l2: rgba(15, 23, 42, 0.08) !important;',
            '  --dsw-alias-border-l3: rgba(15, 23, 42, 0.055) !important;',
            '  --dsw-alias-interactive-bg-hover: rgba(15, 23, 42, 0.045) !important;',
            '  --dsw-alias-interactive-bg-active: rgba(15, 23, 42, 0.08) !important;',
            '  --dsw-alias-label-primary: #0F172A !important;',
            '  --dsw-alias-label-secondary: #475569 !important;',
            '  --dsw-alias-label-tertiary: #64748B !important;',
            '  --dsw-alias-button-floating-fill: #FFFFFF !important;',
            '  --dsw-alias-button-floating-hover: #F8FAFC !important;',
            '  --b-agy-line: rgba(15, 23, 42, 0.09) !important;',
            '  --b-agy-line-strong: rgba(15, 23, 42, 0.16) !important;',
            '}',
            'html[data-beautify-scheme] body {',
            '  transition: background-color 180ms ease, color 180ms ease;',
            '}',
            '@media (prefers-reduced-motion: reduce) {',
            '  html[data-beautify-scheme] body { transition: none !important; }',
            '}',
          ].join('\n'),
          'beauty-theme-scheme-style',
        );
      },
    };
