/* 90-apply.js 鈥?feature list, mount/unmount, public API */
    /** Add new visual features here. Order = load order = paint order. */
    const FEATURES = [
  hud,
  themeScheme,
  smoothCaret,
  smoothText,
  caretTrail,
  agyShell,
  prismLighting,
  effortSlider,
  addRotator,
  menuMotion,
  sendRipple,
  omni,
  voicePill,
  selectionBar,
  thoughtVeil,
  messageEnter,
  perfBoost,
  scrollFade,
  scrollNav,
  workflowPolish,
  viewTransition,
  diffPolish,
  codeLineno,
  filePreviewFirst,
  fileChips,
  sidebarNoGuide,
  sidebarFileNav,
  sidebarCompact,
  homeHero,
];
    window.__dshBeautifyFeatures = FEATURES;

    function registerBeautifyPanel(ctx) {
      try {
        if (!ctx || !ctx.slots || typeof ctx.slots.inject !== 'function') return;
        let react = null;
        try {
          react = require('react');
        } catch (_) {
          return;
        }
        if (!react || typeof react.createElement !== 'function') return;

        const BeautifyNavIcon = ({ size = 16 }) =>
          react.createElement(
            'svg',
            {
              width: size,
              height: size,
              viewBox: '0 0 24 24',
              fill: 'none',
              stroke: 'currentColor',
              strokeWidth: 1.75,
              strokeLinecap: 'round',
              strokeLinejoin: 'round',
              'aria-hidden': 'true',
            },
            react.createElement('path', {
              d: 'M12 3v3M12 18v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M3 12h3M18 12h3M4.9 19.1 7 17M17 7l2.1-2.1',
            }),
          );

        const BeautifyMainPage = () => {
          const hostRef = react.useRef(null);
          react.useEffect(() => {
            if (!hostRef.current || typeof mountBeautifyPage !== 'function') return;
            return mountBeautifyPage(hostRef.current);
          }, []);
          return react.createElement('div', {
            ref: hostRef,
            style: { width: '100%', height: '100%', minHeight: 0, overflow: 'hidden' },
          });
        };

        ctx.slots.inject('sidebar.panellist', () =>
          ctx.slots.register(
            {
              name: 'sidebar.panellist',
              id: 'beautify',
              order: 25,
              label: () => 'Beautify',
            },
            BeautifyNavIcon,
          ),
        );
        ctx.slots.inject('main', () =>
          ctx.slots.register(
            {
              name: 'main',
              key: 'beautify',
              inject: () => ({}),
            },
            BeautifyMainPage,
          ),
        );

        let layoutSvc = null;
        if (typeof ctx.inject === 'function') {
          ctx.inject(['layout'], (lctx) => {
            layoutSvc = lctx.layout || null;
            lctx.effect(() => () => {
              layoutSvc = null;
            });
          });
        }

        window.__dshBeautifyOpenPage = (tab) => {
          try {
            if (typeof tab === 'string') {
              beautyActiveTab = tab;
              if (typeof window.__dshBeautifySetTab === 'function') {
                window.__dshBeautifySetTab(tab);
              }
            }
            if (layoutSvc && typeof layoutSvc.selectPanel === 'function') {
              layoutSvc.selectPanel('beautify');
              return;
            }
            const btns = doc.querySelectorAll('aside button, nav button, [class*="sidebar"] button');
            for (const b of btns) {
              if ((b.textContent || '').trim() === 'Beautify') {
                b.click();
                return;
              }
            }
          } catch (_) {}
        };
      } catch (err) {
        console.warn('[' + NS + '] registerBeautifyPanel failed', err);
      }
    }

    function registerModelBridge(ctx) {
      try {
        if (!ctx || typeof ctx.inject !== 'function') return;
        ctx.inject(['modelDirectories', 'sessions'], (sctx) => {
          const models = sctx.modelDirectories;
          const sessions = sctx.sessions;
          const activeSessionId = () => {
            const el = doc.querySelector('[data-conversation-session]');
            const attr = el && el.getAttribute('data-conversation-session');
            if (attr) return attr;
            try {
              const list = sessions && sessions.list && sessions.list.getSnapshot();
              if (Array.isArray(list) && list.length) return list[0].sessionId || list[0].id || null;
            } catch (_) {}
            return null;
          };

          window.__dshBeautifyModels = {
            snapshot() {
              const sid = activeSessionId();
              if (!sid || !models || typeof models.directoryFor !== 'function') return null;
              const dir = models.directoryFor(sid);
              const st = dir && dir.store && dir.store.getSnapshot ? dir.store.getSnapshot() : null;
              if (!st || !st.current) return null;
              const groups = Array.isArray(st.groups) ? st.groups : [];
              let currentModel = null;
              for (const g of groups) {
                if (g.id === st.current.provider && Array.isArray(g.models)) {
                  currentModel = g.models.find((m) => m.id === st.current.model) || null;
                  if (currentModel) break;
                }
              }
              const reasoning = currentModel && currentModel.reasoning;
              if (!reasoning || !Array.isArray(reasoning.efforts) || reasoning.efforts.length < 2) {
                return null;
              }
              const effectiveEffort =
                st.current.reasoningEffort !== undefined
                  ? st.current.reasoningEffort
                  : reasoning.defaultEffort;
              return {
                provider: st.current.provider,
                model: st.current.model,
                efforts: reasoning.efforts.map((e) => ({ id: e.id, name: e.name || e.id })),
                effectiveEffort,
              };
            },
            selectEffort(effortId) {
              const sid = activeSessionId();
              if (!sid || !models || typeof models.directoryFor !== 'function') return;
              const dir = models.directoryFor(sid);
              const st = dir && dir.store && dir.store.getSnapshot ? dir.store.getSnapshot() : null;
              if (!st || !st.current) return;
              if (typeof dir.setReasoningEffort === 'function') { dir.setReasoningEffort(effortId); return; }
              if (typeof dir.select !== 'function') return;
              dir.select({
                provider: st.current.provider,
                model: st.current.model,
                reasoningEffort: effortId,
              });
            },
          };

          sctx.effect(() => () => {
            delete window.__dshBeautifyModels;
          });
        });
      } catch (_) {}
    }

    function registerContextBridge(ctx) {
      try {
        if (!ctx || typeof ctx.inject !== 'function') return;
        ctx.inject(['sessions'], (sctx) => {
          const sessions = sctx.sessions;
          const pickNum = (...vals) => {
            for (const v of vals) {
              if (typeof v === 'number' && Number.isFinite(v)) return v;
            }
            return null;
          };
          const activeSessionId = () => {
            const el = doc.querySelector('[data-conversation-session]');
            const attr = el && el.getAttribute('data-conversation-session');
            if (attr) return attr;
            try {
              const list = sessions && sessions.list && sessions.list.getSnapshot ? sessions.list.getSnapshot() : null;
              if (Array.isArray(list) && list.length) return list[0].sessionId || list[0].id || null;
            } catch (_) {}
            return null;
          };
          const extractFromObj = (obj) => {
            if (!obj || typeof obj !== 'object') return null;
            const pressure = obj.contextPressure || obj.pressure || (obj.projections && obj.projections.contextPressure) || null;
            const breakdown = obj.contextBreakdown || obj.breakdown || (obj.projections && obj.projections.contextBreakdown) || null;
            const usage = obj.usage || obj.tokenUsage || obj.stats || obj.metrics || null;
            const used = pickNum(
              pressure && pressure.usedTokens,
              pressure && pressure.tokens,
              pressure && pressure.used,
              pressure && pressure.currentTokens,
              breakdown && breakdown.totalTokens,
              breakdown && breakdown.usedTokens,
              breakdown && breakdown.total,
              usage && usage.contextTokens,
              usage && usage.promptTokens,
              usage && usage.inputTokens,
              obj.contextTokens,
            );
            const limit = pickNum(
              pressure && pressure.maxTokens,
              pressure && pressure.limit,
              pressure && pressure.contextWindow,
              pressure && pressure.windowTokens,
              breakdown && breakdown.maxTokens,
              breakdown && breakdown.contextWindow,
              usage && usage.contextWindow,
              usage && usage.maxTokens,
              obj.contextWindow,
              obj.maxContextTokens,
            );
            let pct = pickNum(
              pressure && pressure.percent,
              pressure && pressure.percentage,
              pressure && (typeof pressure.ratio === 'number' ? pressure.ratio * 100 : null),
              pressure && (typeof pressure.utilization === 'number' ? pressure.utilization * 100 : null),
              breakdown && breakdown.percent,
              breakdown && (typeof breakdown.ratio === 'number' ? breakdown.ratio * 100 : null),
            );
            if (pct !== null && pct > 0 && pct <= 1 && (used === null || (limit !== null && used / limit > 0.02))) {
              pct = pct * 100;
            }
            if (pct === null && used !== null && limit !== null && limit > 0) {
              pct = (used / limit) * 100;
            }
            const totalTokens = pickNum(
              usage && usage.totalTokens,
              usage && usage.billedTokens,
              obj.totalTokens,
              used,
            );
            const cacheHit = pickNum(
              usage && usage.cacheHitRate,
              usage && usage.cacheHitPercent,
              obj.cacheHitRate,
            );
            const tps = pickNum(
              usage && usage.tokensPerSecond,
              usage && usage.tps,
              obj.tokensPerSecond,
              obj.tps,
            );
            const turns = pickNum(obj.turnCount, obj.turns, usage && usage.turns);
            const steps = pickNum(obj.stepCount, obj.steps, usage && usage.steps);
            const cacheRead = pickNum(
              usage && usage.cacheReadTokens,
              usage && usage.cachedTokens,
              usage && usage.cacheRead,
              obj.cacheReadTokens,
            );
            const uncachedInput = pickNum(
              usage && usage.uncachedInputTokens,
              usage && usage.newInputTokens,
              usage && usage.inputTokens,
              obj.uncachedInputTokens,
            );
            const CAT_META = [
              { keys: ['messages', 'conversation', 'history', 'userMessages', 'answers', 'assistant'], label: '消息', color: '#3b82f6' },
              { keys: ['systemPrompt', 'system', 'systemInstruction'], label: '系统提示', color: '#f97316' },
              { keys: ['systemTools', 'tools', 'toolDefinitions', 'toolCalls'], label: '系统工具', color: '#10b981' },
              { keys: ['rules', 'instructions', 'injectedContext', 'context'], label: '规则', color: '#94a3b8' },
              { keys: ['subagents', 'subagent', 'agents'], label: '子智能体', color: '#6366f1' },
              { keys: ['skills', 'skillInjections', 'skill'], label: '技能', color: '#a8a29e' },
              { keys: ['plugins', 'plugin'], label: '插件', color: '#8b5cf6' },
              { keys: ['mcpTools', 'mcp', 'mcpServers'], label: 'MCP 工具', color: '#64748b' },
              { keys: ['reasoning', 'thinking'], label: '推理', color: '#0ea5e9' },
              { keys: ['other', 'overhead', 'misc'], label: '其他开销', color: '#71717a' },
            ];
            const breakdownItems = [];
            if (breakdown && typeof breakdown === 'object') {
              const list = Array.isArray(breakdown.categories)
                ? breakdown.categories
                : Array.isArray(breakdown.items)
                  ? breakdown.items
                  : Array.isArray(breakdown.buckets)
                    ? breakdown.buckets
                    : null;
              if (list) {
                for (const it of list) {
                  if (!it || typeof it !== 'object') continue;
                  const tk = pickNum(it.tokens, it.usedTokens, it.value, it.count);
                  if (tk === null || tk <= 0) continue;
                  const idKey = String(it.id || it.key || it.category || it.name || '').toLowerCase();
                  const hit = CAT_META.find((m) => m.keys.some((k) => idKey.includes(k.toLowerCase())));
                  breakdownItems.push({
                    label: it.label || (hit ? hit.label : it.name || it.id || '其他'),
                    tokens: tk,
                    color: it.color || (hit ? hit.color : '#71717a'),
                  });
                }
              } else {
                for (const m of CAT_META) {
                  let tk = null;
                  for (const k of m.keys) {
                    const v = breakdown[k];
                    if (typeof v === 'number' && Number.isFinite(v) && v > 0) {
                      tk = v;
                      break;
                    }
                    if (v && typeof v === 'object') {
                      const sub = pickNum(v.tokens, v.usedTokens, v.total, v.value);
                      if (sub !== null && sub > 0) {
                        tk = sub;
                        break;
                      }
                    }
                  }
                  if (tk !== null) breakdownItems.push({ label: m.label, tokens: tk, color: m.color });
                }
              }
            }
            if (pct === null && used === null && totalTokens === null && tps === null && turns === null && breakdownItems.length === 0) return null;
            return { used, limit, pct, totalTokens, cacheHit, cacheRead, uncachedInput, tps, turns, steps, breakdown: breakdownItems };
          };
          let latestProjection = null;
          try {
            ctx.inject(['sessionProjections'], (pctx) => {
              const sp = pctx.sessionProjections;
              const readProj = () => {
                const sid = activeSessionId();
                if (!sid || !sp) return null;
                for (const fn of ['get', 'forSession', 'getSnapshot', 'projectionFor']) {
                  if (typeof sp[fn] === 'function') {
                    const v = sp[fn](sid);
                    if (v) return v && typeof v.getSnapshot === 'function' ? v.getSnapshot() : v;
                  }
                }
                if (sp.byId && sp.byId[sid]) return sp.byId[sid];
                return null;
              };
              latestProjection = readProj;
              if (sp && typeof sp.subscribe === 'function') {
                try {
                  const u = sp.subscribe(() => window.dispatchEvent(new CustomEvent(NS + ':context-update')));
                  pctx.effect(() => () => { if (typeof u === 'function') u(); });
                } catch (_) {}
              }
            });
          } catch (_) {}
          window.__dshBeautifyContext = {
            snapshot() {
              try {
                const sid = activeSessionId();
                if (!sid || !sessions) return null;
                const candidates = [];
                if (typeof latestProjection === 'function') {
                  const p = latestProjection();
                  if (p) candidates.push(p);
                }
                const snap = typeof sessions.getSnapshot === 'function' ? sessions.getSnapshot() : null;
                if (snap && snap.byId && snap.byId[sid]) candidates.push(snap.byId[sid]);
                if (sessions.byId && sessions.byId[sid]) candidates.push(sessions.byId[sid]);
                for (const fnName of ['sessionFor', 'get', 'getSession', 'conversationFor']) {
                  if (typeof sessions[fnName] === 'function') {
                    const s = sessions[fnName](sid);
                    if (s) {
                      candidates.push(s);
                      if (s.store && typeof s.store.getSnapshot === 'function') candidates.push(s.store.getSnapshot());
                      if (typeof s.getSnapshot === 'function') candidates.push(s.getSnapshot());
                    }
                  }
                }
                for (const c of candidates) {
                  const res = extractFromObj(c);
                  if (res) return res;
                }
              } catch (_) {}
              return null;
            },
          };
          const notify = () => window.dispatchEvent(new CustomEvent(NS + ':context-update'));
          let unsub = null;
          if (sessions && typeof sessions.subscribe === 'function') {
            try { unsub = sessions.subscribe(notify); } catch (_) {}
          }
          sctx.effect(() => () => {
            if (typeof unsub === 'function') unsub();
            delete window.__dshBeautifyContext;
          });
        });
      } catch (_) {}
    }

    function registerSidebarBridge(ctx) {
      try {
        if (!ctx || typeof ctx.inject !== 'function') return;
        ctx.inject(['sidebarRight'], (sctx) => {
          const sr = sctx.sidebarRight || null;
          window.__dshBeautifySidebarRight = sr;
          window.dispatchEvent(new CustomEvent(NS + ':sidebar-ready'));
          sctx.effect(() => () => {
            if (window.__dshBeautifySidebarRight === sr) {
              delete window.__dshBeautifySidebarRight;
            }
          });
        });
      } catch (_) {}
    }

    function registerWorkspaceFilesBridge(ctx) {
      try {
        if (!ctx || typeof ctx.inject !== 'function') return;
        ctx.inject(['remote', 'remote.workspaceFiles', 'sessions', 'sidebarRight'], (fctx) => {
          const remote = fctx.remote;
          const sessions = fctx.sessions;
          const sidebarRight = fctx.sidebarRight;
          const dirCache = new Map();
          const IGNORED_DIRS = new Set([
            'node_modules', '.git', '.hg', '.svn', 'dist', 'build', 'out',
            '.next', '.nuxt', '.cache', '__pycache__', '.venv', 'target', '.idea', '.vscode',
          ]);

          const normSlash = (p) => String(p || '').replace(/\\/g, '/').replace(/\/+$/, '');
          const encodeSeg = (s) => encodeURIComponent(s).replace(/%3A/gi, ':');
          const encodePath = (p) => p.split('/').map(encodeSeg).join('/');

          const getSessionInfo = () => {
            let sid = '';
            const el = doc.querySelector('[data-conversation-session]');
            if (el) sid = el.getAttribute('data-conversation-session') || '';
            const snap = sessions && sessions.getSnapshot ? sessions.getSnapshot() : null;
            const byId = (snap && snap.byId) || (sessions && sessions.byId) || {};
            if (!sid) {
              try {
                const list = sessions && sessions.list && sessions.list.getSnapshot ? sessions.list.getSnapshot() : null;
                if (Array.isArray(list) && list.length) sid = list[0].sessionId || list[0].id || '';
              } catch (_) {}
              if (!sid) {
                const keys = Object.keys(byId);
                if (keys.length) sid = keys[0];
              }
            }
            const cwd = (sid && byId[sid] && byId[sid].cwd) || '';
            return { sessionId: sid, cwd: normSlash(cwd) };
          };

          const listDir = async (sessionId, dirPath, forceRefresh) => {
            if (!sessionId || !dirPath || !remote || !remote.workspaceFiles || typeof remote.workspaceFiles.list !== 'function') {
              return { ok: false, entries: [] };
            }
            const key = sessionId + '::' + normSlash(dirPath);
            const now = Date.now();
            if (!forceRefresh && dirCache.has(key)) {
              const cached = dirCache.get(key);
              if (now - cached.at < 10000) return cached.res;
            }
            try {
              const r = await remote.workspaceFiles.list(sessionId, dirPath);
              const out = r && r.ok && r.value
                ? { ok: true, entries: Array.isArray(r.value.entries) ? r.value.entries : [], truncated: !!r.value.truncated }
                : { ok: false, entries: [] };
              dirCache.set(key, { at: now, res: out });
              return out;
            } catch (_) {
              return { ok: false, entries: [] };
            }
          };

          const listFilesRecursive = async (sessionId, rootDir, maxDepth = 1, maxFiles = 80, maxSubdirs = 12) => {
            const root = normSlash(rootDir);
            if (!root) return { files: [], truncated: false };
            const files = [];
            let truncated = false;
            const res = await listDir(sessionId, root, false);
            if (!res.ok) return { files, truncated };
            if (res.truncated) truncated = true;

            const subdirs = [];
            for (const ent of res.entries) {
              if (!ent || !ent.name) continue;
              if (ent.type === 'directory') {
                if (maxDepth > 0 && !IGNORED_DIRS.has(ent.name)) subdirs.push(ent.name);
              } else if (ent.type === 'file') {
                files.push({ name: ent.name, relPath: ent.name, fullPath: root + '/' + ent.name });
                if (files.length >= maxFiles) {
                  truncated = true;
                  return { files, truncated };
                }
              }
            }

            if (maxDepth > 0 && subdirs.length > 0) {
              const picked = subdirs.slice(0, maxSubdirs);
              if (subdirs.length > maxSubdirs) truncated = true;
              const subResults = await Promise.all(
                picked.map(async (dname) => {
                  const subRes = await listDir(sessionId, root + '/' + dname, false);
                  return { dname, subRes };
                }),
              );
              for (const { dname, subRes } of subResults) {
                if (!subRes.ok) continue;
                if (subRes.truncated) truncated = true;
                for (const ent of subRes.entries) {
                  if (!ent || ent.type !== 'file' || !ent.name) continue;
                  files.push({ name: ent.name, relPath: dname + '/' + ent.name, fullPath: root + '/' + dname + '/' + ent.name });
                  if (files.length >= maxFiles) {
                    truncated = true;
                    return { files, truncated };
                  }
                }
              }
            }
            return { files, truncated };
          };

          const openFile = (sessionId, filePath, opts) => {
            if (!sessionId || !filePath || !sidebarRight) return;
            const norm = normSlash(filePath).replace(/^(?:\.\/)+/, '');
            const address = 'dsh-resource://file/session/' + encodeSeg(sessionId) + '/' + encodePath(norm);
            const newTab = !!(opts && opts.newTab);
            let prevTabId = null;
            if (!newTab) {
              try {
                const snap = typeof sidebarRight.getSnapshot === 'function'
                  ? sidebarRight.getSnapshot()
                  : sidebarRight.store && typeof sidebarRight.store.getSnapshot === 'function'
                    ? sidebarRight.store.getSnapshot()
                    : null;
                if (snap) prevTabId = snap.activeTabId || snap.activeId || (snap.activeTab && snap.activeTab.id) || null;
              } catch (_) {}
            }
            const openOpts = newTab
              ? { replaceTab: false, replace: false, newTab: true }
              : { replaceTab: true, replace: true, reuseActiveTab: true, newTab: false };
            if (!newTab && typeof sidebarRight.replaceActiveResource === 'function') {
              sidebarRight.replaceActiveResource(address);
              return;
            }
            if (typeof sidebarRight.openResource === 'function') sidebarRight.openResource(address, openOpts);
            else if (typeof sidebarRight.openResourceIn === 'function') sidebarRight.openResourceIn(sessionId, address, openOpts);
            if (!newTab && prevTabId) {
              setTimeout(() => {
                try {
                  const snap = typeof sidebarRight.getSnapshot === 'function'
                    ? sidebarRight.getSnapshot()
                    : sidebarRight.store && typeof sidebarRight.store.getSnapshot === 'function'
                      ? sidebarRight.store.getSnapshot()
                      : null;
                  const nextId = snap && (snap.activeTabId || snap.activeId || (snap.activeTab && snap.activeTab.id));
                  if (nextId && nextId !== prevTabId) {
                    if (typeof sidebarRight.closeTab === 'function') sidebarRight.closeTab(prevTabId);
                    else if (typeof sidebarRight.removeTab === 'function') sidebarRight.removeTab(prevTabId);
                  }
                } catch (_) {}
              }, 60);
            }
          };
          const _unusedOpenFileEnd = () => {
            if (!sessionId || !filePath || !sidebarRight) return;
            const norm = normSlash(filePath).replace(/^(?:\.\/)+/, '');
            const address = 'dsh-resource://file/session/' + encodeSeg(sessionId) + '/' + encodePath(norm);
            if (typeof sidebarRight.openResource === 'function') {
              sidebarRight.openResource(address, { replaceTab: true });
            } else if (typeof sidebarRight.openResourceIn === 'function') {
              sidebarRight.openResourceIn(sessionId, address, { replaceTab: true });
            }
          };

          window.__dshBeautifyFiles = { getSessionInfo, listDir, listFilesRecursive, openFile };
          fctx.effect(() => () => {
            dirCache.clear();
            if (window.__dshBeautifyFiles && window.__dshBeautifyFiles.openFile === openFile) {
              delete window.__dshBeautifyFiles;
            }
          });
        });
      } catch (_) {}
    }

    function registerHostSettingsBridge(ctx) {
      try {
        if (!ctx || typeof ctx.inject !== 'function') return;
        ctx.inject(['theme'], (tctx) => {
          const theme = tctx.theme;
          if (!theme) return;
          window.__dshBeautifyTheme = {
            get() {
              const s = theme.getTheme();
              return {
                preference: s?.preference || 'system',
                fontSizes: { ...(s?.fontSizes || {}) },
                fontFamilies: { ...(s?.fontFamilies || {}) },
              };
            },
            setTheme(id) {
              theme.setTheme(id);
            },
            setFontSize(role, px) {
              theme.setFontSize(role, px);
            },
            setFontFamily(role, value) {
              theme.setFontFamily(role, value);
            },
          };
          const unsubTheme = tctx.on('theme/change', () => {
            window.dispatchEvent(new CustomEvent(NS + ':host-sync'));
          });
          window.dispatchEvent(new CustomEvent(NS + ':theme-ready'));
          tctx.effect(() => () => {
            if (typeof unsubTheme === 'function') unsubTheme();
            delete window.__dshBeautifyTheme;
          });
        });

        ctx.inject(['configForms'], (fctx) => {
          const forms = fctx.configForms;
          if (!forms) return;
          const chatForm = typeof forms.get === 'function' ? forms.get('ui-chat') : null;
          const devTools = forms.developerTools || null;
          window.__dshBeautifyHostSettings = {
            get() {
              const v = (chatForm && chatForm.getSnapshot && chatForm.getSnapshot().value) || {};
              const tv = v.transcriptView;
              const normalizedTv = tv === 'normal' || tv === 'expanded' ? 'detailed' : (tv || 'standard');
              return {
                transcriptView: normalizedTv,
                collapseTiming: v.collapseTiming || 'completion',
                foldedReplies: v.foldedReplies || 'all',
                linkOpening: v.linkOpening || 'sidebar',
                performanceUsage: v.performanceUsage || 'detailed',
                developerTools: !!(devTools && devTools.enabled && devTools.enabled.getSnapshot()),
              };
            },
            setChat(field, value) {
              if (chatForm && typeof chatForm.set === 'function') {
                Promise.resolve(chatForm.set(field, value)).catch(() => {});
              }
            },
            setDeveloperTools(enabled) {
              if (devTools && typeof devTools.setEnabled === 'function') {
                Promise.resolve(devTools.setEnabled(!!enabled)).catch(() => {});
              }
            },
          };
          const emitSync = () => window.dispatchEvent(new CustomEvent(NS + ':host-sync'));
          const unsubChat = chatForm && typeof chatForm.subscribe === 'function' ? chatForm.subscribe(emitSync) : null;
          const unsubDev =
            devTools && devTools.enabled && typeof devTools.enabled.subscribe === 'function'
              ? devTools.enabled.subscribe(emitSync)
              : null;
          fctx.effect(() => () => {
            if (typeof unsubChat === 'function') unsubChat();
            if (typeof unsubDev === 'function') unsubDev();
            delete window.__dshBeautifyHostSettings;
          });
        });
      } catch (_) {}
    }

    function registerGeneralSettingsTakeover(ctx) {
      try {
        if (!ctx || !ctx.slots || typeof ctx.slots.inject !== 'function') return;
        let react = null;
        try {
          react = require('react');
        } catch (_) {
          return;
        }
        if (!react || typeof react.createElement !== 'function') return;

        const BeautifyGeneralTakeoverRow = () =>
          react.createElement(
            'div',
            {
              style: {
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '16px',
                padding: '14px 0',
                borderBottom: '0.5px solid var(--dsw-alias-border-l2)',
              },
            },
            react.createElement(
              'div',
              { style: { minWidth: 0, flex: 1 } },
              react.createElement(
                'div',
                {
                  style: {
                    fontSize: '14px',
                    fontWeight: 500,
                    lineHeight: '22px',
                    color: 'var(--dsw-alias-label-primary)',
                  },
                },
                '外观与对话展示（已由 Beautify 接管）',
              ),
              react.createElement(
                'div',
                {
                  style: {
                    marginTop: '2px',
                    fontSize: '12px',
                    lineHeight: '18px',
                    color: 'var(--dsw-alias-label-tertiary)',
                  },
                },
                '浅色/深色/跟随系统、字号与字体、工作步骤展示、收起时机、收起后显示的回复、显示代码工作视图、链接打开与性能用量已整合至 Beautify 设置页统一管理。',
              ),
            ),
            react.createElement(
              'button',
              {
                type: 'button',
                onClick: () => {
                  try {
                    const closeBtn = doc.querySelector('[class*="AnXs9G_close"]');
                    if (closeBtn) closeBtn.click();
                  } catch (_) {}
                  if (typeof window.__dshBeautifyOpenPage === 'function') {
                    window.__dshBeautifyOpenPage('appearance');
                  }
                },
                style: {
                  flex: 'none',
                  height: '32px',
                  padding: '0 14px',
                  borderRadius: '8px',
                  border: '1px solid var(--dsw-alias-border-l2)',
                  background: 'var(--dsw-alias-interactive-bg-hover)',
                  color: 'var(--dsw-alias-label-primary)',
                  fontSize: '13px',
                  fontWeight: 500,
                  cursor: 'pointer',
                },
              },
              '前往 Beautify 设置',
            ),
          );

        ctx.slots.inject('settings.general.item', () =>
          ctx.slots.register({ name: 'settings.general.item', id: 'beautify-general-takeover', order: 10 }, BeautifyGeneralTakeoverRow),
        );
      } catch (_) {}
    }

    /* =====================================================================================
     * 3. APPLY
     * =================================================================================== */
    function apply(ctx) {
      if (!document || !document.body) return;
      registerBeautifyPanel(ctx);
      registerGeneralSettingsTakeover(ctx);
      registerModelBridge(ctx);
      registerContextBridge(ctx);
      registerSidebarBridge(ctx);
      registerWorkspaceFilesBridge(ctx);
      registerHostSettingsBridge(ctx);

      let mounted = [];

      /* A failed setup is silent in the console, which makes "nothing happened" impossible to
         distinguish from "the feature threw on line 3". Paint it on screen instead. */
      const reportMountError = (id, err) => {
        const probe = (window.__dshBeautifyProbe = window.__dshBeautifyProbe || {});
        probe.err = id + ': ' + (err && err.message ? err.message : String(err));
        let box = document.querySelector('.beauty-err');
        if (!box) {
          box = document.createElement('div');
          box.className = 'beauty-err';
          box.setAttribute('data-beautify-owned', '');
          box.style.cssText =
            'position:fixed;left:8px;bottom:48px;z-index:2147483003;max-width:90vw;' +
            'font:500 10px/14px ui-monospace,Consolas,monospace;color:#ffb4b4;' +
            'background:#2a0d0de6;border:1px solid #ff6b6b55;border-radius:6px;' +
            'padding:3px 6px;pointer-events:none;white-space:pre-wrap;';
          document.body.appendChild(box);
        }
        box.textContent = 'beautify ✗ ' + probe.err;
      };

      const unmount = () => {
        for (const item of mounted.slice().reverse()) item.env.teardown();
        mounted = [];
      };

      const mount = () => {
        unmount();
        applyTokens();
        for (const feature of FEATURES) {
          if (!configApi.enabled(feature.id, feature.defaultOn)) continue;
          try {
            const env = createEnv();
            feature.setup(env);
            mounted.push({ feature, env });
          } catch (err) {
            console.warn('[' + NS + '] feature "' + feature.id + '" failed to mount', err);
            reportMountError(feature.id, err);
          }
        }
      };

      mount();

      // A newer bundle instance calls this before mounting, so two instances never co-exist.
      const disposeAll = () => unmount();

      const onReload = (e) => {
        const key = e.detail && e.detail.key;
        // Values that only repaint tokens must not rebuild features: a slider drag fires one
        // of these per input event, and remounting would destroy the slider under the cursor.
        const tokenOnly =
          key === 'motion' ||
          key === 'palette' ||
          key === 'caretWidth' ||
          key === 'caretGlow' ||
          key === 'fontSize' ||
          key === 'codeFontSize' ||
          key === 'surfaceAlpha' ||
          key === 'surfaceBlur' ||
          key === 'fileNavOrder' ||
          key === 'fileNavStrip';
        if (tokenOnly) {
          applyTokens();
          return;
        }
        applyTokens();
        mount();
      };
      window.addEventListener(NS + ':reload', onReload);

      const media = window.matchMedia
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;
      const onMedia = () => applyTokens();
      if (media) {
        if (media.addEventListener) media.addEventListener('change', onMedia);
        else if (media.addListener) media.addListener(onMedia);
      }

      window.__dshBeautify = {
        version: VERSION,
        features: () => FEATURES.map((f) => ({
          id: f.id,
          title: f.title,
          on: configApi.enabled(f.id, f.defaultOn),
        })),
        get: (k, d) => configApi.get(k, d),
        set: (k, v) => {
          configApi.set(k, v);
          return configApi.all();
        },
        setFeature: (id, on) => {
          configApi.set(id, !!on);
          return window.__dshBeautify.features();
        },
        reset: () => {
          configApi.reset();
          return { features: window.__dshBeautify.features(), config: configApi.all() };
        },
        hud: (on) => window.__dshBeautify.setFeature('hud', on),
      };
      window.__dshBeautifyDispose = disposeAll;

      ctx.effect(() => () => {
        window.removeEventListener(NS + ':reload', onReload);
        if (media) {
          if (media.removeEventListener) media.removeEventListener('change', onMedia);
          else if (media.removeListener) media.removeListener(onMedia);
        }
        unmount();
        if (window.__dshBeautifyDispose === disposeAll) window.__dshBeautifyDispose = null;
        delete window.__dshBeautifyOpenPage;
        delete window.__dshBeautify;
        delete window.__dshBeautifyFeatures;
      });
    }


