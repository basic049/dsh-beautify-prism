/* settings/page.js — Beautify settings page & HUD feature */
    let beautyActiveTab = 'appearance';

    function mountBeautifyPage(hostEl) {
      if (!hostEl) return () => {};
      const cleanups = [];
      const addEl = (tag, props, parent) => {
        const node = doc.createElement(tag);
        node.setAttribute('data-beautify-owned', '');
        if (props) {
          for (const k of Object.keys(props)) {
            const v = props[k];
            if (k === 'text') node.textContent = v;
            else if (v !== null && v !== undefined) node.setAttribute(k, String(v));
          }
        }
        (parent || hostEl).appendChild(node);
        return node;
      };
      const listen = (target, type, fn, opts) => {
        target.addEventListener(type, fn, opts);
        cleanups.push(() => target.removeEventListener(type, fn, opts));
      };

      hostEl.textContent = '';
      const root = addEl('div', { class: 'beauty-page-root', role: 'region', 'aria-label': 'Beautify 设置' }, hostEl);

      const header = addEl('header', { class: 'beauty-page-head' }, root);
      const headInner = addEl('div', { class: 'beauty-page-head-inner' }, header);
      const brand = addEl('div', { class: 'beauty-page-brand' }, headInner);
      const iconWrap = addEl('span', { class: 'beauty-page-icon', 'aria-hidden': 'true' }, brand);
      iconWrap.innerHTML =
        '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" ' +
        'stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M12 3v3M12 18v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M3 12h3M18 12h3M4.9 19.1 ' +
        '17 17M17 7l2.1-2.1"/></svg>';
      addEl('h1', { class: 'beauty-page-title', text: 'Beautify' }, brand);
      addEl('span', { class: 'beauty-page-ver', text: 'v' + VERSION }, brand);
      const resetBtn = addEl('button', { class: 'beauty-page-reset', type: 'button', text: '恢复默认' }, headInner);
      listen(resetBtn, 'click', () => configApi.reset());

      const subnavBar = addEl('div', { class: 'beauty-subnav-bar' }, root);
      const nav = addEl('nav', { class: 'beauty-subnav', role: 'tablist', 'aria-label': '设置分类' }, subnavBar);
      const scroll = addEl('div', { class: 'beauty-page-scroll' }, root);
      const col = addEl('div', { class: 'beauty-page-col' }, scroll);

      const syncers = [];
      const panels = new Map();
      const navButtons = new Map();

      const TABS = [
        {
          id: 'appearance',
          label: '外观与材质',
          icon: '<circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/>',
        },
        {
          id: 'interaction',
          label: '输入与交互',
          icon: '<rect width="18" height="12" x="3" y="6" rx="2"/><path d="M7 10h.01M11 10h.01M15 10h.01M7 14h10"/>',
        },
        {
          id: 'motion',
          label: '光标与动效',
          icon: '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>',
        },
        {
          id: 'quota',
          label: '额度查询',
          icon: '<path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0 0 4h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5"/><path d="M16 12h.01"/>',
        },
        {
          id: 'about',
          label: '关于与鸣谢',
          icon: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
        },
      ];

      const switchTab = (tabId) => {
        if (!panels.has(tabId)) return;
        beautyActiveTab = tabId;
        for (const [id, p] of panels) p.hidden = id !== tabId;
        for (const [id, b] of navButtons) {
          const active = id === tabId;
          b.setAttribute('data-active', active ? '1' : '0');
          b.setAttribute('aria-selected', active ? 'true' : 'false');
        }
      };

      window.__dshBeautifySetTab = switchTab;
      cleanups.push(() => {
        if (window.__dshBeautifySetTab === switchTab) delete window.__dshBeautifySetTab;
      });

      for (const tab of TABS) {
        const paneId = 'beauty-panel-' + tab.id;
        const btn = addEl('button', {
          class: 'beauty-subnav-btn',
          type: 'button',
          role: 'tab',
          id: 'beauty-tab-' + tab.id,
          'aria-selected': 'false',
          'aria-controls': paneId,
          'data-tab': tab.id,
        }, nav);
        const ic = addEl('span', { class: 'beauty-subnav-ic', 'aria-hidden': 'true' }, btn);
        ic.innerHTML =
          '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">' +
          tab.icon +
          '</svg>';
        addEl('span', { text: tab.label }, btn);
        listen(btn, 'click', () => switchTab(tab.id));
        navButtons.set(tab.id, btn);

        const pane = addEl('div', {
          class: 'beauty-tab-pane',
          role: 'tabpanel',
          id: paneId,
          'aria-labelledby': 'beauty-tab-' + tab.id,
        }, col);
        pane.hidden = true;
        panels.set(tab.id, pane);
      }

      const group = (pane, title, hint) => {
        const sec = addEl('section', { class: 'beauty-group' }, pane);
        const hdr = addEl('div', { class: 'beauty-group-hdr' }, sec);
        addEl('h2', { class: 'beauty-group-title', text: title }, hdr);
        if (hint) addEl('p', { class: 'beauty-group-hint', text: hint }, hdr);
        return addEl('div', { class: 'beauty-group-card' }, sec);
      };

      const row = (card, label, hint) => {
        const line = addEl('div', { class: 'beauty-row-item' }, card);
        const copy = addEl('div', { class: 'beauty-row-copy' }, line);
        addEl('span', { class: 'beauty-row-label', text: label }, copy);
        if (hint) addEl('span', { class: 'beauty-row-hint', text: hint }, copy);
        return line;
      };

      const switchFor = (line, id, defaultOn) => {
        const sw = addEl('button', {
          class: 'beauty-sw',
          type: 'button',
          role: 'switch',
          'aria-checked': 'false',
          'aria-label': line.querySelector('.beauty-row-label')?.textContent || id,
        }, line);
        const paint = () => {
          const on = configApi.enabled(id, defaultOn);
          sw.setAttribute('data-on', on ? '1' : '0');
          sw.setAttribute('aria-checked', on ? 'true' : 'false');
        };
        const flip = () => {
          configApi.toggle(id, defaultOn);
          paint();
        };
        listen(sw, 'click', flip);
        paint();
        syncers.push(paint);
        return sw;
      };

      const slider = (line, key, min, max, step, fallback, fmt) => {
        const wrap = addEl('div', { class: 'beauty-slide' }, line);
        const input = addEl('input', { type: 'range', min, max, step }, wrap);
        const out = addEl('span', { class: 'beauty-slide-val' }, wrap);
        const paint = () => {
          const v = num(configApi.get(key, fallback));
          input.value = String(v);
          const pct = max > min ? ((v - min) / (max - min)) * 100 : 0;
          input.style.setProperty('--pct', clamp(pct, 0, 100).toFixed(1) + '%');
          out.textContent = fmt ? fmt(v) : String(v);
        };
        paint();
        listen(input, 'input', () => {
          const v = num(input.value);
          const pct = max > min ? ((v - min) / (max - min)) * 100 : 0;
          input.style.setProperty('--pct', clamp(pct, 0, 100).toFixed(1) + '%');
          out.textContent = fmt ? fmt(v) : String(v);
          configApi.set(key, v);
        });
        syncers.push(paint);
        return input;
      };

      const segmented = (line, key, options, fallback) => {
        const seg = addEl('div', { class: 'beauty-seg', role: 'radiogroup' }, line);
        const paint = () => {
          const cur = configApi.get(key, fallback);
          for (const button of seg.children) {
            const active = button.getAttribute('data-value') === cur;
            button.setAttribute('data-on', active ? '1' : '0');
            button.setAttribute('aria-checked', active ? 'true' : 'false');
          }
        };
        for (const opt of options) {
          const b = addEl('button', {
            class: 'beauty-seg-btn',
            type: 'button',
            role: 'radio',
            'data-value': opt.value,
            text: opt.label,
          }, seg);
          listen(b, 'click', () => {
            configApi.set(key, opt.value);
            paint();
          });
        }
        paint();
        syncers.push(paint);
        return seg;
      };

      const swatches = (line, key, fallback) => {
        const wrap = addEl('div', { class: 'beauty-swatches-wrap' }, line);
        const badge = addEl('span', { class: 'beauty-palette-name' }, wrap);
        const rowWrap = addEl('div', { class: 'beauty-swatches' }, wrap);
        const paint = () => {
          const cur = configApi.get(key, fallback);
          const p = PALETTES[cur] || PALETTES[fallback];
          badge.textContent = p ? p.label : cur;
          for (const button of rowWrap.children) {
            const active = button.getAttribute('data-value') === cur;
            button.setAttribute('data-on', active ? '1' : '0');
            button.setAttribute('aria-pressed', active ? 'true' : 'false');
          }
        };
        for (const name of Object.keys(PALETTES)) {
          const b = addEl('button', {
            class: 'beauty-swatch',
            type: 'button',
            'data-value': name,
            title: PALETTES[name].label,
            'aria-label': PALETTES[name].label,
          }, rowWrap);
          b.style.setProperty('--sw', PALETTES[name].caret || PALETTES[name].accent);
          listen(b, 'click', () => {
            configApi.set(key, name);
            paint();
          });
        }
        paint();
        syncers.push(paint);
        return wrap;
      };

      /* ---- Tab 1: 外观与材质 ------------------------------------------------------- */
      const pApp = panels.get('appearance');

      const gScheme = group(pApp, '主题与配色', '选择界面配色，默认深黑，可随时切换为浅白或跟随原版。');
      const schemeWrap = addEl('div', { class: 'beauty-scheme-grid', role: 'radiogroup', 'aria-label': '配色方案' }, gScheme);
      const SCHEMES = [
        { id: 'obsidian', name: '深黑', desc: '默认 · 深色低噪', bg: '#0E0E11', sb: '#09090B', fg: '#F2F4F8' },
        { id: 'porcelain', name: '浅白', desc: '简洁浅色界面', bg: '#FFFFFF', sb: '#F3F6FA', fg: '#0F172A' },
        { id: 'host', name: '跟随原版', desc: '使用软件默认配色', bg: 'linear-gradient(135deg,#0E0E11 50%,#FFFFFF 50%)', sb: '#1e293b', fg: '#94a3b8' },
      ];
      const paintSchemes = () => {
        const cur = configApi.get('colorScheme', 'obsidian');
        for (const card of schemeWrap.children) {
          const active = card.getAttribute('data-value') === cur;
          card.setAttribute('data-on', active ? '1' : '0');
          card.setAttribute('aria-checked', active ? 'true' : 'false');
        }
      };
      for (const s of SCHEMES) {
        const card = addEl('button', {
          class: 'beauty-scheme-card',
          type: 'button',
          role: 'radio',
          'data-value': s.id,
        }, schemeWrap);
        const thumb = addEl('span', { class: 'beauty-scheme-thumb', 'aria-hidden': 'true' }, card);
        thumb.style.background = s.bg;
        const sb = addEl('span', { class: 'beauty-scheme-thumb-sb' }, thumb);
        sb.style.background = s.sb;
        const bar = addEl('span', { class: 'beauty-scheme-thumb-bar' }, sb);
        bar.style.background = 'var(--b-accent, #4f8dff)';
        const meta = addEl('span', { class: 'beauty-scheme-meta' }, card);
        addEl('span', { class: 'beauty-scheme-name', text: s.name }, meta);
        addEl('span', { class: 'beauty-scheme-desc', text: s.desc }, meta);
        listen(card, 'click', () => {
          configApi.set('colorScheme', s.id);
          paintSchemes();
        });
      }
      paintSchemes();
      syncers.push(paintSchemes);

      const hostThemeRow = row(gScheme, '官方明暗模式', '同步控制宿主官方 浅色 / 深色 / 跟随系统');
      const hostThemeSeg = addEl('div', { class: 'beauty-seg', role: 'radiogroup' }, hostThemeRow);
      const THEME_MODES = [
        { value: 'light', label: '浅色' },
        { value: 'dark', label: '深色' },
        { value: 'system', label: '跟随系统' },
      ];
      const paintHostTheme = () => {
        const cur = window.__dshBeautifyTheme ? window.__dshBeautifyTheme.get().preference : 'system';
        for (const b of hostThemeSeg.children) {
          const active = b.getAttribute('data-value') === cur;
          b.setAttribute('data-on', active ? '1' : '0');
          b.setAttribute('aria-checked', active ? 'true' : 'false');
        }
      };
      for (const opt of THEME_MODES) {
        const b = addEl('button', { class: 'beauty-seg-btn', type: 'button', role: 'radio', 'data-value': opt.value, text: opt.label }, hostThemeSeg);
        listen(b, 'click', () => {
          if (opt.value === 'system') configApi.set('colorScheme', 'host');
          else if (opt.value === 'dark') configApi.set('colorScheme', 'obsidian');
          else if (opt.value === 'light') configApi.set('colorScheme', 'porcelain');
          if (window.__dshBeautifyTheme) window.__dshBeautifyTheme.setTheme(opt.value);
          paintHostTheme();
          paintSchemes();
        });
      }
      paintHostTheme();
      syncers.push(paintHostTheme);
      swatches(row(gScheme, '强调色', '驱动光标、开关、侧栏发光条与焦点环'), 'palette', DEFAULT_PALETTE);

      const gType = group(pApp, '字体与字号', '调整正文、代码和终端的字号与字体。');
      const hostFontSlider = (line, role, min, max, fallback) => {
        const wrap = addEl('div', { class: 'beauty-slide' }, line);
        const input = addEl('input', { type: 'range', min, max, step: 1 }, wrap);
        const out = addEl('span', { class: 'beauty-slide-val' }, wrap);
        const paint = () => {
          const fs = window.__dshBeautifyTheme ? window.__dshBeautifyTheme.get().fontSizes[role] : undefined;
          const v = clamp(num(fs !== undefined ? fs : fallback), min, max);
          input.value = String(v);
          const pct = ((v - min) / (max - min)) * 100;
          input.style.setProperty('--pct', pct.toFixed(1) + '%');
          out.textContent = v + ' px';
        };
        paint();
        listen(input, 'input', () => {
          const v = num(input.value);
          const pct = ((v - min) / (max - min)) * 100;
          input.style.setProperty('--pct', pct.toFixed(1) + '%');
          out.textContent = v + ' px';
          if (window.__dshBeautifyTheme) window.__dshBeautifyTheme.setFontSize(role, v);
        });
        syncers.push(paint);
      };
      hostFontSlider(row(gType, '正文字号', '对话正文与输入框字号 (10–22 px)'), 'text', 10, 22, 14);
      hostFontSlider(row(gType, '代码字号', '代码块与行内代码字号 (10–16 px)'), 'code', 10, 16, 11);
      hostFontSlider(row(gType, '终端字号', '侧边栏与内嵌终端字号 (10–20 px)'), 'terminal', 10, 20, 13);

      const FONT_PRESETS = {
        text: [
          { value: '', label: '官方默认字体' },
          { value: '"PingFang SC", "Microsoft YaHei", system-ui, sans-serif', label: '苹方 / 微软雅黑（清晰中文）' },
          { value: '"Inter", "PingFang SC", system-ui, sans-serif', label: 'Inter + 系统中文' },
          { value: '"Noto Sans SC", "HarmonyOS Sans SC", sans-serif', label: '思源黑体 / 鸿蒙黑体' },
          { value: 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif', label: '系统原生无衬线' },
        ],
        code: [
          { value: '', label: '官方默认等宽字体' },
          { value: '"JetBrains Mono", "Cascadia Code", Consolas, monospace', label: 'JetBrains Mono' },
          { value: '"Cascadia Code", "Fira Code", Consolas, monospace', label: 'Cascadia Code' },
          { value: '"Fira Code", "JetBrains Mono", monospace', label: 'Fira Code' },
          { value: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace', label: '系统默认等宽' },
        ],
        terminal: [
          { value: '', label: '官方默认终端字体' },
          { value: '"Cascadia Mono", "JetBrains Mono", Consolas, monospace', label: 'Cascadia Mono' },
          { value: '"JetBrains Mono", Consolas, monospace', label: 'JetBrains Mono' },
          { value: 'Consolas, "Courier New", monospace', label: 'Consolas' },
        ],
      };

      const hostFontFamily = (line, role) => {
        const select = addEl('select', { class: 'beauty-select', 'aria-label': line.querySelector('.beauty-row-label')?.textContent || role }, line);
        const presets = FONT_PRESETS[role] || FONT_PRESETS.text;
        for (const opt of presets) {
          addEl('option', { value: opt.value, text: opt.label }, select);
        }
        const paint = () => {
          const ff = (window.__dshBeautifyTheme ? window.__dshBeautifyTheme.get().fontFamilies[role] : '') || '';
          const has = Array.from(select.options).some((o) => o.value === ff);
          if (!has && ff) {
            addEl('option', { value: ff, text: '自定义：' + ff }, select);
          }
          select.value = ff;
        };
        paint();
        listen(select, 'change', () => {
          if (window.__dshBeautifyTheme) window.__dshBeautifyTheme.setFontFamily(role, select.value);
        });
        syncers.push(paint);
      };
      hostFontFamily(row(gType, '正文字体', '选择对话正文与界面字体'), 'text');
      hostFontFamily(row(gType, '代码字体', '选择代码块与行内代码字体'), 'code');
      hostFontFamily(row(gType, '终端字体', '选择内嵌终端等宽字体'), 'terminal');

      const gSurface = group(pApp, '界面外观与光效', '调整输入框样式、高光细节、侧栏样式和浮层透明度。');
      switchFor(row(gSurface, '输入框布局与质感', '优化输入框外观、底部工具栏排版和按钮样式'), 'agy-shell', true);
      switchFor(row(gSurface, '边框高光与微光效', '输入框顶部细高光、悬停光晕和卡片高光'), 'prism-lighting', true);
      switchFor(row(gSurface, '左侧边栏样式', '优化会话列表间距、选中指示条与平滑切换'), 'sidebar-compact', true);
      switchFor(row(gSurface, '新会话首页美化', '为新会话页添加柔和背景光和简洁标题排版'), 'home-hero', true);
      slider(row(gSurface, '浮层不透明度', '100% 为实色，低值透出底层内容'), 'surfaceAlpha', 40, 100, 1, 88, (v) => v + '%');
      slider(row(gSurface, '浮层磨砂', '0 为无模糊，数值越大毛玻璃越强'), 'surfaceBlur', 0, 30, 1, 10, (v) => (v > 0 ? v + ' px' : '关闭'));

      const gHostChat = group(pApp, '工作步骤与对话显示', '控制工作步骤展开方式、代码视图、链接打开与用量显示。');
      const hostSegmented = (line, field, options, fallback) => {
        const seg = addEl('div', { class: 'beauty-seg', role: 'radiogroup' }, line);
        const paint = () => {
          const cur = window.__dshBeautifyHostSettings ? window.__dshBeautifyHostSettings.get()[field] : fallback;
          for (const b of seg.children) {
            const active = b.getAttribute('data-value') === cur;
            b.setAttribute('data-on', active ? '1' : '0');
            b.setAttribute('aria-checked', active ? 'true' : 'false');
          }
        };
        for (const opt of options) {
          const b = addEl('button', { class: 'beauty-seg-btn', type: 'button', role: 'radio', 'data-value': opt.value, text: opt.label }, seg);
          listen(b, 'click', () => {
            if (window.__dshBeautifyHostSettings) window.__dshBeautifyHostSettings.setChat(field, opt.value);
            paint();
          });
        }
        paint();
        syncers.push(paint);
      };
      hostSegmented(row(gHostChat, '工作步骤展示', '选择希望看到多少工具调用细节'), 'transcriptView', [
        { value: 'compact', label: '简洁' },
        { value: 'standard', label: '标准' },
        { value: 'detailed', label: '详细' },
        { value: 'verbose', label: '完全展开' },
      ], 'standard');
      hostSegmented(row(gHostChat, '工作步骤收起时机', '选择何时自动收起工作步骤'), 'collapseTiming', [
        { value: 'completion', label: '回答结束后' },
        { value: 'next-input', label: '下次有新消息时' },
      ], 'completion');
      hostSegmented(row(gHostChat, '收起后显示的回复', '工作步骤收起后，保留哪些助手回复'), 'foldedReplies', [
        { value: 'all', label: '全部回复' },
        { value: 'final', label: '仅最终回答' },
      ], 'all');
      const devRow = row(gHostChat, '显示代码工作视图', '开启后，显示轨迹、本轮代码差异，可选择完整的 Agent 预设切换');
      const devSw = addEl('button', { class: 'beauty-sw', type: 'button', role: 'switch', 'aria-checked': 'false', 'aria-label': '显示代码工作视图' }, devRow);
      const paintDev = () => {
        const on = !!(window.__dshBeautifyHostSettings && window.__dshBeautifyHostSettings.get().developerTools);
        devSw.setAttribute('data-on', on ? '1' : '0');
        devSw.setAttribute('aria-checked', on ? 'true' : 'false');
      };
      listen(devSw, 'click', () => {
        const next = !(window.__dshBeautifyHostSettings && window.__dshBeautifyHostSettings.get().developerTools);
        if (window.__dshBeautifyHostSettings) window.__dshBeautifyHostSettings.setDeveloperTools(next);
        paintDev();
      });
      paintDev();
      syncers.push(paintDev);
      hostSegmented(row(gHostChat, '网页链接打开方式', '对话中网页链接默认打开位置'), 'linkOpening', [
        { value: 'sidebar', label: '应用内侧边栏' },
        { value: 'new-tab', label: '默认浏览器' },
      ], 'sidebar');
      hostSegmented(row(gHostChat, '性能与用量展示', '性能与用量信息详细程度'), 'performanceUsage', [
        { value: 'compact', label: '简洁' },
        { value: 'detailed', label: '详细' },
      ], 'detailed');

      const gChat = group(pApp, '对话流与性能', '调整思考块、工具卡片动画、代码块行号和长列表性能。');
      switchFor(row(gChat, '对话与长文件性能优化', '减少长对话和长文件的渲染开销，切换更流畅'), 'perf-boost', true);
      switchFor(row(gChat, '思考块样式', '为展开的思考过程添加柔和底色与左侧细线'), 'thought-veil', true);
      switchFor(row(gChat, '工作步骤美化与展开动画', '美化命令、文件读写和步骤分组卡片，补齐展开与收起动画'), 'workflow-polish', true);
      switchFor(row(gChat, '会话与视图切换动画', '切换对话和顶部标签页时的平滑过渡效果'), 'view-transition', true);
      switchFor(row(gChat, '新消息入场动画', '新消息出现时柔和上浮，切换旧会话不触发'), 'message-enter', true);
      switchFor(row(gChat, '消息区边缘渐隐', '消息列表顶部和底部边缘柔和过渡'), 'scroll-fade', true);
      switchFor(row(gChat, '平滑滚底与进度条导航', '点击回到底部按钮或右侧消息进度条时平滑滚动到位'), 'scroll-nav', true);
      switchFor(row(gChat, '代码差异与审查样式', '优化代码审查、变更文件卡片和红绿差异高亮'), 'diff-polish', true);
      switchFor(row(gChat, '代码块行号与行数', '给对话里的代码块加上行号和行数，复制代码不会带上行号'), 'code-lineno', true);
      switchFor(row(gChat, '文件卡片与类型图标', '把可点击的文件链接显示为带类型图标的卡片，普通行内代码保持无框'), 'file-chips', true);

      /* ---- Tab 2: 输入与交互 ------------------------------------------------------- */
      const pInt = panels.get('interaction');
      const gInt = group(pInt, '输入与交互', '调整模型选择、菜单动画、选区浮条和快捷命令面板。');
      switchFor(row(gInt, '模型直开与推理滑杆', '点击模型直接展开列表，底部提供拖拽式推理等级滑杆'), 'effort-slider', true);
      switchFor(row(gInt, '加号旋转动画', '点击 + 旋转为 × 并平滑收放指令菜单'), 'add-rotator', true);
      switchFor(row(gInt, '菜单弹出与收起动画', '让下拉菜单和弹层从按钮位置平滑展开和收起'), 'menu-motion', true);
      switchFor(row(gInt, '发送按钮涟漪', '点击或回车发送时从按钮中心扩散轻柔光环'), 'send-ripple', true);
      switchFor(row(gInt, '快捷命令面板', '按 Ctrl + K 打开面板，快速搜索和切换设置'), 'omni', true);
      switchFor(row(gInt, '紧凑语音收音条', '语音输入时保持输入栏完整不挤压'), 'voice-pill', true);
      switchFor(row(gInt, '选中文本快捷浮条', '选中对话或侧边栏文件可快速引用/复制/解释，选中输入框可快捷排版（不覆盖右键菜单）'), 'selection-bar', true);

      const gNav = group(pInt, '文件与侧边栏', '控制对话文件预览方式和右侧边栏文件导航。');
      switchFor(row(gNav, '对话流文件优先展开预览', '点击工具行中的文件名先展开下方预览栏，并在预览栏最右侧提供「侧边栏」按钮；思考流中的引用文件保持直接打开侧边栏'), 'file-preview-first', true);
      switchFor(row(gNav, '隐藏侧边栏默认开始页', '通过文件或代码审查打开右侧边栏时自动关闭默认的「开始」标签页；仍可通过右上角手动打开开始页'), 'sidebar-no-guide', true);
      switchFor(row(gNav, '右侧边栏文件路径导航', '隐藏原生「显示文件树」，改为顶部可点击路径面包屑'), 'sidebar-file-nav', true);

      /* ---- Tab 3: 光标与动效 ------------------------------------------------------- */
      const pMot = panels.get('motion');
      const gMot = group(pMot, '全局动效', '统一控制界面动画的节奏，自动尊重系统减少动态设置。');
      segmented(row(gMot, '动效档位', '控制滑动、淡入淡出与光晕强度'), 'motion', [
        { value: 'off', label: '关闭' },
        { value: 'subtle', label: '轻微' },
        { value: 'balanced', label: '均衡' },
        { value: 'ultra', label: '极致' },
      ], 'balanced');

      const gCaret = group(pMot, '平滑光标与输入', '让输入光标平滑滑动，可选开启文字渐显和拖尾。');
      switchFor(row(gCaret, '平滑光标', '打字和移动光标时平滑滑动'), 'smooth-caret', true);
      switchFor(row(gCaret, '平滑文本输入', '新输入的文字随光标柔和显示'), 'smooth-text', true);
      switchFor(row(gCaret, '光标拖尾', '输入时跟随光标的轻量光点'), 'caret-trail', false);
      slider(row(gCaret, '光标宽度', '更细更利落，更粗更醒目'), 'caretWidth', 1, 4, 0.5, 2, (v) => v + ' px');
      slider(row(gCaret, '光标发光', '0 为纯色不带光晕'), 'caretGlow', 0, 6, 1, 0, (v) => (v > 0 ? v + ' px' : '关'));

      const tabUi = { addEl, listen, group, row };
      buildQuotaTab(panels.get('quota'), tabUi);
      buildAboutTab(panels.get('about'), tabUi);
      switchTab(beautyActiveTab);

      listen(window, NS + ':reload', () => {
        for (const fn of syncers) fn();
      });
      listen(window, NS + ':host-sync', () => {
        for (const fn of syncers) fn();
      });

      return () => {
        for (let i = cleanups.length - 1; i >= 0; i--) {
          try {
            cleanups[i]();
          } catch (_) {}
        }
        cleanups.length = 0;
        if (root.parentNode) root.remove();
      };
    }

    const hud = {
      id: 'hud',
      title: '控制面板',
      defaultOn: true,
      setup(env) {
        document.documentElement.setAttribute('data-beautify-takeover', '1');
        env.dispose(() => document.documentElement.removeAttribute('data-beautify-takeover'));
        env.style(SETTINGS_PAGE_CSS, 'beauty-page-style');
        env.style(
          [
            'html[data-beautify-takeover="1"] [class*="RmVo8q_section"] [class*="Iwzhua_group"],',
            'html[data-beautify-takeover="1"] [class*="RmVo8q_section"] [class*="IUsUBa_group"],',
            'html[data-beautify-takeover="1"] [class*="RmVo8q_section"] [class*="-TO4SG_row"],',
            'html[data-beautify-takeover="1"] [class*="RmVo8q_section"] [class*="uYSObG_row"] {',
            '  display: none !important;',
            '}',
          ].join('\n'),
          'beauty-general-takeover-style',
        );

        env.on(
          document,
          'keydown',
          (e) => {
            if ((e.ctrlKey || e.metaKey) && e.altKey && (e.key === 'b' || e.key === 'B')) {
              e.preventDefault();
              if (typeof window.__dshBeautifyOpenPage === 'function') {
                window.__dshBeautifyOpenPage();
              }
            }
          },
          { capture: true },
        );
      },
    };
