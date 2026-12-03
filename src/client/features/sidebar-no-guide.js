/* features/sidebar-no-guide.js — Auto-close default "Start" (guide) tab when real content tabs open */
    const sidebarNoGuide = {
      id: 'sidebar-no-guide',
      title: '隐藏侧边栏默认开始页',
      defaultOn: true,
      setup(env) {
        const seen = new Map();
        const pendingClose = new Set();
        let unsub = null;

        const reconcile = (sr, isInitial) => {
          if (!sr || !sr.openTabs || typeof sr.openTabs.getSnapshot !== 'function') return;
          const tabs = sr.openTabs.getSnapshot();
          if (!Array.isArray(tabs)) return;

          const bySession = new Map();
          for (const t of tabs) {
            if (!t || !t.sessionId) continue;
            let group = bySession.get(t.sessionId);
            if (!group) {
              group = { guides: [], nonGuides: [] };
              bySession.set(t.sessionId, group);
            }
            if (t.kind === 'guide') group.guides.push(t);
            else group.nonGuides.push(t);
          }

          for (const sid of Array.from(seen.keys())) {
            if (!bySession.has(sid)) seen.delete(sid);
          }

          for (const [sid, group] of bySession) {
            const prev = seen.get(sid);
            const newNonGuide = group.nonGuides.some((t) => !prev || !prev.nonGuideIds.has(t.tabId));
            const userAddedGuide =
              !isInitial &&
              prev &&
              prev.nonGuideIds.size > 0 &&
              !newNonGuide &&
              group.guides.some((g) => !prev.guideIds.has(g.tabId));

            if (group.guides.length > 0 && group.nonGuides.length > 0 && !userAddedGuide) {
              for (const g of group.guides) {
                const key = sid + ':' + g.tabId;
                if (pendingClose.has(key)) continue;
                pendingClose.add(key);
                queueMicrotask(() => {
                  try {
                    if (typeof sr.closeIn === 'function') sr.closeIn(sid, g.tabId);
                  } catch (_) {
                  } finally {
                    pendingClose.delete(key);
                  }
                });
              }
            }

            seen.set(sid, {
              guideIds: new Set(group.guides.map((t) => t.tabId)),
              nonGuideIds: new Set(group.nonGuides.map((t) => t.tabId)),
            });
          }
        };

        const attach = () => {
          if (typeof unsub === 'function') {
            try {
              unsub();
            } catch (_) {}
            unsub = null;
          }
          const sr = window.__dshBeautifySidebarRight;
          if (sr && sr.openTabs && typeof sr.openTabs.subscribe === 'function') {
            unsub = sr.openTabs.subscribe(() => reconcile(sr, false));
            reconcile(sr, true);
          }
        };

        attach();
        env.on(window, NS + ':sidebar-ready', attach);
        env.dispose(() => {
          if (typeof unsub === 'function') {
            try {
              unsub();
            } catch (_) {}
            unsub = null;
          }
          seen.clear();
          pendingClose.clear();
        });
      },
    };
