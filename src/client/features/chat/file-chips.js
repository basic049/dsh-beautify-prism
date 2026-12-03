/* features/chat/file-chips.js — Antigravity-style inline file micro-cards & large borderless file-type SVG icons */
    const fileChips = {
      id: 'file-chips',
      title: '文件卡片与类型图标',
      defaultOn: true,
      setup(env) {
        const doc = document;
        doc.documentElement.setAttribute('data-beautify-file-chips', '1');
        env.dispose(() => {
          doc.documentElement.removeAttribute('data-beautify-file-chips');
          if (window.__dshBeautifyFileIcon === iconForPath) delete window.__dshBeautifyFileIcon;
        });

        const textGlyph = (text, fontSize = 11.2, viewW = 18) =>
          '<svg viewBox="0 0 ' +
          viewW +
          ' 16" aria-hidden="true">' +
          '<text x="' +
          viewW / 2 +
          '" y="12.2" text-anchor="middle" font-size="' +
          fontSize +
          '" font-weight="800" letter-spacing="-0.4" font-family="ui-sans-serif,system-ui,-apple-system,Segoe UI,sans-serif" fill="currentColor">' +
          text +
          '</text></svg>';

        const ICONS = {
          js: { light: '#CA8A04', dark: '#F7DF1E', svg: textGlyph('JS', 11.2, 18) },
          ts: { light: '#2563EB', dark: '#60A5FA', svg: textGlyph('TS', 11.2, 18) },
          md: {
            light: '#0284C7',
            dark: '#38BDF8',
            svg:
              '<svg viewBox="0 0 18 16" aria-hidden="true">' +
              '<path d="M1.2 12.5V3.5h2.2l2.6 3.5 2.6-3.5h2.2v9h-2V6.8L6 10.4 3.2 6.8v5.7zM14.4 3.5v5.8h1.8l-2.8 3.2-2.8-3.2h1.8V3.5z" fill="currentColor"/>' +
              '</svg>',
          },
          java: {
            light: '#DC2626',
            dark: '#F87171',
            svg:
              '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
              '<path d="M6.2 2.2c-.8 1 .8 1.8 0 2.8M9.5 1.8c-.8 1 .8 1.8 0 2.8"/>' +
              '<path d="M3.2 7h7.6v3.4a3.2 3.2 0 0 1-3.2 3.2H6.4a3.2 3.2 0 0 1-3.2-3.2V7Z"/>' +
              '<path d="M10.8 7.6h1.3a1.6 1.6 0 0 1 0 3.2h-1.3"/>' +
              '</svg>',
          },
          class: { light: '#EA580C', dark: '#FB923C', svg: textGlyph('CL', 10.6, 18) },
          xml: {
            light: '#0D9488',
            dark: '#2DD4BF',
            svg:
              '<svg viewBox="0 0 18 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
              '<path d="M5.2 4.2 1.6 8l3.6 3.8M12.8 4.2 16.4 8l-3.6 3.8M10.2 2.8 7.8 13.2"/>' +
              '</svg>',
          },
          html: {
            light: '#EA580C',
            dark: '#FB923C',
            svg:
              '<svg viewBox="0 0 18 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
              '<path d="M5.5 4.2 1.8 8l3.7 3.8M12.5 4.2 16.2 8l-3.7 3.8M10.2 2.8 7.8 13.2"/>' +
              '</svg>',
          },
          smali: { light: '#15803D', dark: '#4ADE80', svg: textGlyph('SM', 10.2, 19) },
          dex: { light: '#059669', dark: '#34D399', svg: textGlyph('DEX', 8.6, 20) },
          apk: {
            light: '#16A34A',
            dark: '#4ADE80',
            svg:
              '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
              '<path d="M5.2 3.2 4 1.6M10.8 3.2 12 1.6"/>' +
              '<path d="M3 10.5V8a5 5 0 0 1 10 0v2.5a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 3 10.5Z"/>' +
              '<circle cx="6" cy="7.5" r=".7" fill="currentColor" stroke="none"/><circle cx="10" cy="7.5" r=".7" fill="currentColor" stroke="none"/>' +
              '</svg>',
          },
          c: { light: '#2563EB', dark: '#60A5FA', svg: textGlyph('C', 12.5, 16) },
          cpp: { light: '#0284C7', dark: '#38BDF8', svg: textGlyph('C++', 9.4, 21) },
          cs: { light: '#7C3AED', dark: '#A78BFA', svg: textGlyph('C#', 11.0, 18) },
          py: { light: '#2563EB', dark: '#60A5FA', svg: textGlyph('PY', 11.0, 18) },
          kt: { light: '#7C3AED', dark: '#C084FC', svg: textGlyph('KT', 10.8, 18) },
          rs: { light: '#C2410C', dark: '#FB923C', svg: textGlyph('RS', 10.8, 18) },
          go: { light: '#0891B2', dark: '#22D3EE', svg: textGlyph('GO', 10.8, 18) },
          swift: { light: '#EA580C', dark: '#FB923C', svg: textGlyph('SW', 10.2, 19) },
          php: { light: '#4F46E5', dark: '#818CF8', svg: textGlyph('PHP', 8.6, 20) },
          rb: { light: '#DC2626', dark: '#F87171', svg: textGlyph('RB', 10.8, 18) },
          dart: { light: '#0284C7', dark: '#38BDF8', svg: textGlyph('DT', 10.8, 18) },
          lua: { light: '#2563EB', dark: '#60A5FA', svg: textGlyph('LUA', 8.6, 20) },
          sql: { light: '#7C3AED', dark: '#A78BFA', svg: textGlyph('SQL', 8.6, 20) },
          vue: { light: '#059669', dark: '#34D399', svg: textGlyph('VU', 10.8, 18) },
          svelte: { light: '#EA580C', dark: '#FB923C', svg: textGlyph('SV', 10.8, 18) },
          pdf: { light: '#DC2626', dark: '#F87171', svg: textGlyph('PDF', 8.6, 20) },
          bin: { light: '#7C3AED', dark: '#A78BFA', svg: textGlyph('01', 10.8, 18) },
          json: {
            light: '#B45309',
            dark: '#FBBF24',
            svg:
              '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
              '<path d="M5.5 2.4C4.1 2.4 3.8 3.2 3.8 4.4v1.9c0 .9-.6 1.4-1.4 1.7.8.3 1.4.8 1.4 1.7v1.9c0 1.2.3 2 1.7 2"/>' +
              '<path d="M10.5 2.4c1.4 0 1.7.8 1.7 2v1.9c0 .9.6 1.4 1.4 1.7-.8.3-1.4.8-1.4 1.7v1.9c0 1.2-.3 2-1.7 2"/>' +
              '</svg>',
          },
          css: {
            light: '#7C3AED',
            dark: '#A78BFA',
            svg:
              '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true">' +
              '<path d="M3 5.8h10M2.2 10.2h10M6.4 2.4 4.8 13.6M11.2 2.4 9.6 13.6"/>' +
              '</svg>',
          },
          sh: {
            light: '#15803D',
            dark: '#4ADE80',
            svg:
              '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
              '<path d="m3 4.8 3.6 3.2L3 11.2M8.4 11.5h4.8"/>' +
              '</svg>',
          },
          cfg: {
            light: '#4F46E5',
            dark: '#818CF8',
            svg:
              '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" aria-hidden="true">' +
              '<path d="M2 5h12M2 11h12"/><circle cx="5.8" cy="5" r="1.8" fill="currentColor"/><circle cx="10.2" cy="11" r="1.8" fill="currentColor"/>' +
              '</svg>',
          },
          img: {
            light: '#059669',
            dark: '#34D399',
            svg:
              '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
              '<rect x="1.8" y="2.4" width="12.4" height="11.2" rx="2.2"/><circle cx="5.6" cy="6" r="1.1"/><path d="m2.8 11.6 3.4-3.3 2.5 2.4 1.9-1.7 2.6 2.6"/>' +
              '</svg>',
          },
          zip: {
            light: '#B45309',
            dark: '#FBBF24',
            svg:
              '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
              '<path d="M2.5 4.2h11v8.6a1.2 1.2 0 0 1-1.2 1.2H3.7a1.2 1.2 0 0 1-1.2-1.2V4.2Z"/><path d="M2.5 4.2 4.2 2h7.6l1.7 2.2M8 4.2v9.8M6.5 6.8h3M6.5 9.4h3"/>' +
              '</svg>',
          },
          txt: {
            light: '#475569',
            dark: '#94A3B8',
            svg:
              '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
              '<path d="M3.5 2h6l3 3v9a1 1 0 0 1-1 1h-8a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1Z"/><path d="M5.5 8h5M5.5 11h3.5"/>' +
              '</svg>',
          },
          folder: {
            light: '#D97706',
            dark: '#FBBF24',
            svg:
              '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round" aria-hidden="true">' +
              '<path d="M1.8 4.2A1.4 1.4 0 0 1 3.2 2.8h3l1.4 1.4h5.2a1.4 1.4 0 0 1 1.4 1.4v6.2a1.4 1.4 0 0 1-1.4 1.4H3.2a1.4 1.4 0 0 1-1.4-1.4V4.2Z"/>' +
              '</svg>',
          },
          file: {
            light: '#64748B',
            dark: '#94A3B8',
            svg:
              '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
              '<path d="M3.5 2h6l3 3v9a1 1 0 0 1-1 1h-8a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1Z"/>' +
              '</svg>',
          },
        };

        const EXT_MAP = {
          js: 'js', mjs: 'js', cjs: 'js', jsx: 'js',
          ts: 'ts', mts: 'ts', cts: 'ts', tsx: 'ts',
          md: 'md', mdx: 'md', markdown: 'md',
          java: 'java', gradle: 'java',
          class: 'class', jar: 'class',
          xml: 'xml', xsd: 'xml', xsl: 'xml', plist: 'xml', axml: 'xml', xaml: 'xml', manifest: 'xml',
          html: 'html', htm: 'html', svg: 'html',
          smali: 'smali',
          dex: 'dex', odex: 'dex', vdex: 'dex',
          apk: 'apk', aab: 'apk',
          c: 'c', h: 'c',
          cpp: 'cpp', cc: 'cpp', cxx: 'cpp', hpp: 'cpp', hh: 'cpp', hxx: 'cpp',
          cs: 'cs', csx: 'cs', csproj: 'cs', sln: 'cs',
          py: 'py', pyw: 'py', pyi: 'py', ipynb: 'py',
          kt: 'kt', kts: 'kt',
          rs: 'rs', go: 'go', swift: 'swift', php: 'php', rb: 'rb', dart: 'dart', lua: 'lua',
          sql: 'sql', vue: 'vue', svelte: 'svelte',
          json: 'json', jsonc: 'json', json5: 'json',
          css: 'css', scss: 'css', sass: 'css', less: 'css',
          sh: 'sh', bash: 'sh', zsh: 'sh', ps1: 'sh', bat: 'sh', cmd: 'sh',
          yml: 'cfg', yaml: 'cfg', toml: 'cfg', env: 'cfg', ini: 'cfg', conf: 'cfg', properties: 'cfg', gitignore: 'cfg', dockerfile: 'cfg', makefile: 'cfg',
          so: 'bin', dll: 'bin', exe: 'bin', elf: 'bin', bin: 'bin', wasm: 'bin',
          png: 'img', jpg: 'img', jpeg: 'img', gif: 'img', webp: 'img', ico: 'img', avif: 'img',
          pdf: 'pdf',
          zip: 'zip', tar: 'zip', gz: 'zip', '7z': 'zip', rar: 'zip',
          txt: 'txt', log: 'txt',
        };

        const iconForPath = (raw) => {
          const clean = String(raw || '')
            .trim()
            .replace(/^["'`(]+|["'`)]+$/g, '')
            .split(/[?#]/)[0]
            .replace(/:\d+(?::\d+)?(?:-\d+)?$/, '');
          if (!clean) return { key: 'file', ...ICONS.file };
          if (clean.endsWith('/') || clean.endsWith('\\')) return { key: 'folder', ...ICONS.folder };
          const base = clean.split(/[\\/]/).pop() || clean;
          const dot = base.lastIndexOf('.');
          const ext = dot >= 0 ? base.slice(dot + 1).toLowerCase() : base.toLowerCase();
          const key = EXT_MAP[ext] || 'file';
          return { key, ...(ICONS[key] || ICONS.file) };
        };
        window.__dshBeautifyFileIcon = iconForPath;

        env.style(
          [
            /* ---- Differentiate non-clickable inline <code> from clickable file cards ---- */
            'html[data-beautify-file-chips="1"] [class*="_markdown_"] :not(pre) > code {',
            '  border: none !important;',
            '  box-shadow: none !important;',
            '  background-color: rgba(15, 23, 42, 0.055) !important;',
            '  color: var(--dsw-alias-label-secondary, #475569) !important;',
            '  border-radius: 4px !important;',
            '  padding: 0.5px 5px !important;',
            '}',
            'html[data-beautify-file-chips="1"] body[data-ds-dark-theme] [class*="_markdown_"] :not(pre) > code {',
            '  background-color: rgba(255, 255, 255, 0.065) !important;',
            '  color: var(--dsw-alias-label-secondary, #b4bac6) !important;',
            '}',
            'html[data-beautify-file-chips="1"] [class*="_markdown_"] :not(pre) > code:has(> button[class*="_fileMention_"], > button[class*="_fileLink_"]) {',
            '  background: transparent !important;',
            '  border: none !important;',
            '  padding: 0 !important;',
            '}',
            'html[data-beautify-file-chips="1"] button[class*="_fileMention_"],',
            'html[data-beautify-file-chips="1"] button[class*="_fileLink_"],',
            'html[data-beautify-file-chips="1"] [class*="_refChip_"][data-beauty-file-chip="1"] {',
            '  display: inline-flex !important;',
            '  align-items: center !important;',
            '  gap: 5px !important;',
            '  vertical-align: -2px !important;',
            '  padding: 1px 8px 1px 6px !important;',
            '  margin: 0 2px !important;',
            '  border-radius: 6px !important;',
            '  border: 1px solid var(--b-agy-line, rgba(15, 23, 42, 0.1)) !important;',
            '  background: rgba(15, 23, 42, 0.04) !important;',
            '  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.05) !important;',
            '  color: var(--dsw-alias-label-primary, #0F172A) !important;',
            '  font-size: 0.92em !important;',
            '  line-height: 1.45 !important;',
            '  font-weight: 500 !important;',
            '  cursor: pointer !important;',
            '  text-decoration: none !important;',
            '  transition: background-color 140ms ease, border-color 140ms ease, transform 120ms cubic-bezier(0.23, 1, 0.32, 1) !important;',
            '}',
            'html[data-beautify-file-chips="1"] body[data-ds-dark-theme] button[class*="_fileMention_"],',
            'html[data-beautify-file-chips="1"] body[data-ds-dark-theme] button[class*="_fileLink_"],',
            'html[data-beautify-file-chips="1"] body[data-ds-dark-theme] [class*="_refChip_"][data-beauty-file-chip="1"] {',
            '  background: rgba(255, 255, 255, 0.055) !important;',
            '  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08) !important;',
            '  color: var(--dsw-alias-label-primary, #F2F4F8) !important;',
            '}',
            '@media (hover: hover) and (pointer: fine) {',
            '  html[data-beautify-file-chips="1"] button[class*="_fileMention_"]:hover,',
            '  html[data-beautify-file-chips="1"] button[class*="_fileLink_"]:hover,',
            '  html[data-beautify-file-chips="1"] [class*="_refChip_"][data-beauty-file-chip="1"]:hover {',
            '    background: rgba(15, 23, 42, 0.075) !important;',
            '    border-color: color-mix(in srgb, var(--b-accent, #4f8dff) 48%, var(--b-agy-line-strong, rgba(15, 23, 42, 0.18))) !important;',
            '    text-decoration: none !important;',
            '  }',
            '  html[data-beautify-file-chips="1"] body[data-ds-dark-theme] button[class*="_fileMention_"]:hover,',
            '  html[data-beautify-file-chips="1"] body[data-ds-dark-theme] button[class*="_fileLink_"]:hover,',
            '  html[data-beautify-file-chips="1"] body[data-ds-dark-theme] [class*="_refChip_"][data-beauty-file-chip="1"]:hover {',
            '    background: rgba(255, 255, 255, 0.095) !important;',
            '  }',
            '}',
            'html[data-beautify-file-chips="1"] button[class*="_fileMention_"]:active,',
            'html[data-beautify-file-chips="1"] button[class*="_fileLink_"]:active,',
            'html[data-beautify-file-chips="1"] [class*="_refChip_"][data-beauty-file-chip="1"]:active {',
            '  transform: scale(0.975);',
            '}',
            'html[data-beautify-file-chips="1"] button[class*="_fileMention_"]:focus-visible,',
            'html[data-beautify-file-chips="1"] button[class*="_fileLink_"]:focus-visible,',
            'html[data-beautify-file-chips="1"] [class*="_refChip_"][data-beauty-file-chip="1"]:focus-visible {',
            '  outline: 2px solid var(--b-accent, #4f8dff);',
            '  outline-offset: 1px;',
            '}',
            'html[data-beautify-file-chips="1"] [data-beauty-file-chip="1"] [class*="_linkIcon_"],',
            'html[data-beautify-file-chips="1"] [data-beauty-file-chip="1"] [data-beauty-host-icon="1"],',
            'html[data-beautify-file-chips="1"] [data-beauty-file-chip="1"] > svg:not([data-beautify-owned]) {',
            '  display: none !important;',
            '}',
            'html[data-beautify-file-chips="1"] button[class*="hKdVjq_fileLink"][data-beauty-file-chip="1"] {',
            '  display: inline-flex !important;',
            '  align-items: center !important;',
            '  gap: 5px !important;',
            '  height: 22px !important;',
            '  padding: 0 7px 0 5px !important;',
            '  border-radius: 6px !important;',
            '  border: 1px solid var(--b-agy-line, rgba(15, 23, 42, 0.09)) !important;',
            '  background: color-mix(in srgb, var(--dsw-alias-label-primary) 4.2%, transparent) !important;',
            '  color: var(--dsw-alias-label-primary) !important;',
            '  text-decoration: none !important;',
            '  transition: background-color 140ms ease, border-color 140ms ease, transform 120ms cubic-bezier(0.23, 1, 0.32, 1) !important;',
            '}',
            '@media (hover: hover) and (pointer: fine) {',
            '  html[data-beautify-file-chips="1"] button[class*="hKdVjq_fileLink"][data-beauty-file-chip="1"]:hover {',
            '    background: color-mix(in srgb, var(--dsw-alias-label-primary) 7.5%, transparent) !important;',
            '    border-color: var(--b-agy-line-strong, rgba(15, 23, 42, 0.16)) !important;',
            '  }',
            '}',
            'html[data-beautify-file-chips="1"] [class*="HOHHba_path"][data-beauty-file-chip="1"] {',
            '  display: inline-flex !important;',
            '  align-items: center !important;',
            '  gap: 6px !important;',
            '}',
            '.beauty-ftype-ic {',
            '  display: inline-flex;',
            '  align-items: center;',
            '  justify-content: center;',
            '  min-width: 14px;',
            '  height: 14px;',
            '  flex: none;',
            '  color: var(--ft-light);',
            '}',
            'body[data-ds-dark-theme] .beauty-ftype-ic {',
            '  color: var(--ft-dark);',
            '}',
            '.beauty-ftype-ic svg {',
            '  height: 13px;',
            '  width: auto;',
            '  min-width: 13px;',
            '  max-width: 18px;',
            '  display: block;',
            '}',
            '@media (prefers-reduced-motion: reduce) {',
            '  html[data-beautify-file-chips="1"] button[class*="_fileMention_"],',
            '  html[data-beautify-file-chips="1"] button[class*="_fileLink_"],',
            '  html[data-beautify-file-chips="1"] [class*="_refChip_"][data-beauty-file-chip="1"],',
            '  html[data-beautify-file-chips="1"] button[class*="hKdVjq_fileLink"][data-beauty-file-chip="1"] {',
            '    transition-duration: 1ms !important;',
            '    transform: none !important;',
            '  }',
            '}',
          ].join('\n'),
          'beauty-file-chips-style',
        );

        const iconTemplateCache = new Map();
        const getIconNode = (meta) => {
          let tpl = iconTemplateCache.get(meta.key);
          if (!tpl) {
            tpl = doc.createElement('span');
            tpl.className = 'beauty-ftype-ic';
            tpl.setAttribute('data-beautify-owned', '');
            tpl.setAttribute('aria-hidden', 'true');
            tpl.style.setProperty('--ft-light', meta.light);
            tpl.style.setProperty('--ft-dark', meta.dark);
            tpl.innerHTML = meta.svg;
            iconTemplateCache.set(meta.key, tpl);
          }
          return tpl.cloneNode(true);
        };

        const applyChip = (el) => {
          if (!el || !el.isConnected) return;
          const rawPath = el.getAttribute('title') || el.textContent || '';
          const isFolderHint =
            el.getAttribute('data-kind') === 'folder' ||
            el.getAttribute('data-type') === 'directory' ||
            /folder|dir/i.test(String(el.className || '')) ||
            Array.from(el.querySelectorAll('svg')).some(
              (s) => !s.closest('.beauty-ftype-ic') && /folder/i.test(String(s.getAttribute('class') || '') + ' ' + String(s.getAttribute('data-icon') || '')),
            );
          const meta = isFolderHint ? { key: 'folder', ...ICONS.folder } : iconForPath(rawPath);
          /* Hide any native leading icon inside the chip so two icons never appear side-by-side. */
          for (const child of Array.from(el.children)) {
            if (child.classList && child.classList.contains('beauty-ftype-ic')) continue;
            if (child.tagName === 'BUTTON' || (child.querySelector && child.querySelector('button'))) continue;
            const hasSvg = child.tagName === 'svg' || child.tagName === 'SVG' || !!(child.querySelector && child.querySelector('svg'));
            const txt = (child.textContent || '').trim();
            if (hasSvg && !txt) child.setAttribute('data-beauty-host-icon', '1');
          }
          if (el.getAttribute('data-beauty-file-key') === meta.key && el.querySelector(':scope > .beauty-ftype-ic')) {
            return;
          }
          for (const old of el.querySelectorAll(':scope > .beauty-ftype-ic')) old.remove();
          el.prepend(getIconNode(meta));
          el.setAttribute('data-beauty-file-chip', '1');
          el.setAttribute('data-beauty-file-key', meta.key);
        };

        const CHIP_SEL = 'button[class*="_fileMention_"], button[class*="_fileLink_"], button[class*="hKdVjq_fileLink"], [class*="HOHHba_path"]';
        const REF_SEL = '[class*="_refChip_"]:not([class*="_slashChip_"])';

        const collectChipsIn = (root, outLinks, outRefs) => {
          if (!root || root.nodeType !== 1) return;
          if (root.hasAttribute('data-beautify-owned')) return;
          if (root.matches && root.matches(CHIP_SEL)) outLinks.add(root);
          else if (root.matches && root.matches(REF_SEL)) outRefs.add(root);
          if (root.querySelectorAll) {
            for (const el of root.querySelectorAll(CHIP_SEL)) outLinks.add(el);
            for (const el of root.querySelectorAll(REF_SEL)) outRefs.add(el);
          }
        };

        const pendingLinks = new Set();
        const pendingRefs = new Set();
        let rafId = 0;
        let idleId = 0;
        let disposed = false;

        const scheduleIdle = (fn) => {
          if (typeof requestIdleCallback === 'function') {
            idleId = requestIdleCallback(fn, { timeout: 120 });
          } else {
            idleId = setTimeout(fn, 16);
          }
        };

        const cancelIdle = () => {
          if (!idleId) return;
          if (typeof cancelIdleCallback === 'function') cancelIdleCallback(idleId);
          else clearTimeout(idleId);
          idleId = 0;
        };

        const processBatch = (limit, fromTail) => {
          let count = 0;
          if (pendingLinks.size > 0) {
            const arr = fromTail && pendingLinks.size > limit ? Array.from(pendingLinks).slice(-limit) : Array.from(pendingLinks);
            for (const el of arr) {
              if (count >= limit) break;
              pendingLinks.delete(el);
              applyChip(el);
              count++;
            }
          }
          if (count < limit && pendingRefs.size > 0) {
            const arr = fromTail && pendingRefs.size > (limit - count) ? Array.from(pendingRefs).slice(-(limit - count)) : Array.from(pendingRefs);
            for (const el of arr) {
              if (count >= limit) break;
              pendingRefs.delete(el);
              const txt = (el.getAttribute('title') || el.textContent || '').trim();
              if (/[./\\]/.test(txt)) applyChip(el);
              count++;
            }
          }
        };

        const drainQueue = () => {
          if (disposed) return;
          if (pendingLinks.size === 0 && pendingRefs.size === 0) return;
          if (window.__dshBeautifySwitching) {
            scheduleIdle(drainQueue);
            return;
          }
          processBatch(24, false);
          if (pendingLinks.size > 0 || pendingRefs.size > 0) scheduleIdle(drainQueue);
        };

        const scheduleFlush = () => {
          if (rafId) return;
          rafId = requestAnimationFrame(() => {
            rafId = 0;
            if (disposed) return;
            processBatch(16, true);
            if (pendingLinks.size > 0 || pendingRefs.size > 0) scheduleIdle(drainQueue);
          });
        };

        const mo = new MutationObserver((records) => {
          let added = false;
          for (const r of records) {
            for (const n of r.addedNodes) {
              if (n.nodeType !== 1) continue;
              collectChipsIn(n, pendingLinks, pendingRefs);
              added = true;
            }
          }
          if (added && (pendingLinks.size > 0 || pendingRefs.size > 0)) scheduleFlush();
        });
        mo.observe(doc.body, { childList: true, subtree: true });

        collectChipsIn(doc.body, pendingLinks, pendingRefs);
        processBatch(16, true);
        if (pendingLinks.size > 0 || pendingRefs.size > 0) scheduleIdle(drainQueue);

        env.dispose(() => {
          disposed = true;
          mo.disconnect();
          if (rafId) cancelAnimationFrame(rafId);
          cancelIdle();
          pendingLinks.clear();
          pendingRefs.clear();
          iconTemplateCache.clear();
          for (const el of doc.querySelectorAll('.beauty-ftype-ic')) el.remove();
          for (const el of doc.querySelectorAll('[data-beauty-host-icon]')) {
            el.removeAttribute('data-beauty-host-icon');
          }
          for (const el of doc.querySelectorAll('[data-beauty-file-chip]')) {
            el.removeAttribute('data-beauty-file-chip');
            el.removeAttribute('data-beauty-file-key');
          }
        });
      },
    };
