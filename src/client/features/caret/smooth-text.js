/* features/caret/smooth-text.js — GPU feathered ink curtain for smooth typing & deletion */
    const smoothText = {
      id: 'smooth-text',
      title: '平滑文本输入与删除',
      defaultOn: true,
      setup(env) {
        const doc = env.doc;
        env.style(
          [
            '.beauty-type-veil {',
            '  position: absolute;',
            '  top: 0;',
            '  left: 0;',
            '  pointer-events: none;',
            '  z-index: 1;',
            '  transform-origin: right center;',
            '  will-change: transform, opacity;',
            '}',
            '.beauty-type-veil[data-dir="del"] {',
            '  transform-origin: left center;',
            '  border-radius: 3px;',
            '}',
          ].join('\n'),
          'beauty-smooth-text-style',
        );

        const parseRgba = (str) => {
          if (!str) return null;
          const m = str.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+))?\s*\)/i);
          if (!m) return null;
          return {
            r: Number(m[1]),
            g: Number(m[2]),
            b: Number(m[3]),
            a: m[4] === undefined ? 1 : Number(m[4]),
          };
        };

        const blendOver = (fg, bg) => {
          if (!fg || fg.a <= 0) return bg;
          if (fg.a >= 0.99) return { r: fg.r, g: fg.g, b: fg.b, a: 1 };
          const a = fg.a;
          return {
            r: Math.round(fg.r * a + bg.r * (1 - a)),
            g: Math.round(fg.g * a + bg.g * (1 - a)),
            b: Math.round(fg.b * a + bg.b * (1 - a)),
            a: 1,
          };
        };

        let cachedBg = '';
        let cachedAt = 0;
        let cachedHost = null;
        let cachedDark = false;

        const resolveSurfaceBg = (hostEl) => {
          const isDark = !!(doc.body && doc.body.hasAttribute('data-ds-dark-theme'));
          const t = now();
          if (cachedBg && cachedHost === hostEl && cachedDark === isDark && t - cachedAt < 250) {
            return cachedBg;
          }
          let cur = isDark ? { r: 14, g: 14, b: 17, a: 1 } : { r: 255, g: 255, b: 255, a: 1 };
          const chain = [
            doc.body,
            hostEl && hostEl.closest ? hostEl.closest('[data-composer-card]') : null,
            hostEl,
          ];
          for (const el of chain) {
            if (!el) continue;
            const c = parseRgba(window.getComputedStyle(el).backgroundColor);
            if (c) cur = blendOver(c, cur);
          }
          cachedBg = 'rgb(' + cur.r + ', ' + cur.g + ', ' + cur.b + ')';
          cachedAt = t;
          cachedHost = hostEl;
          cachedDark = isDark;
          return cachedBg;
        };

        const activeVeils = [];

        env.on(window, NS + ':caret', (e) => {
          if (prefersReducedMotion() || configApi.get('motion', 'balanced') === 'off') return;
          const d = e.detail || {};
          if (!d.visible || d.composing || !d.layer || !d.host) return;
          if (d.prevPx === null || d.prevPx === undefined || d.prevPy === null || d.prevPy === undefined) return;

          const isInsert = !!d.recentInsert;
          const isDelete = !!d.recentDelete;
          if (!isInsert && !isDelete) return;

          const dx = d.px - d.prevPx;
          const dy = Math.abs(d.py - d.prevPy);
          const h = d.h || 18;
          if (dy > Math.max(6, h * 0.45)) return;

          const rawSlide = getComputedStyle(doc.documentElement).getPropertyValue('--b-dur-slide');
          const slideDur = parseFloat(rawSlide) || 145;

          if (isInsert && dx >= 1.5 && dx <= 340) {
            const dur = Math.min(240, Math.max(85, Math.round(slideDur * 1.05)));
            const bg = resolveSurfaceBg(d.host);

            while (activeVeils.length >= 8) {
              const oldest = activeVeils.shift();
              if (oldest) oldest.cleanup();
            }

            const veil = doc.createElement('div');
            veil.className = 'beauty-type-veil';
            veil.setAttribute('data-beautify-owned', '');
            veil.setAttribute('aria-hidden', 'true');
            veil.style.left = (d.prevPx - 1) + 'px';
            veil.style.top = (d.py - 2) + 'px';
            veil.style.width = (dx + 4) + 'px';
            veil.style.height = (h + 4) + 'px';
            veil.style.background = 'linear-gradient(90deg, transparent 0%, ' + bg + ' 38%, ' + bg + ' 100%)';

            d.layer.appendChild(veil);

            let cleaned = false;
            const entry = {
              cleanup: () => {
                if (cleaned) return;
                cleaned = true;
                const idx = activeVeils.indexOf(entry);
                if (idx >= 0) activeVeils.splice(idx, 1);
                if (veil.parentNode) veil.remove();
              },
            };
            activeVeils.push(entry);

            if (typeof veil.animate === 'function') {
              const anim = veil.animate(
                [
                  { transform: 'scaleX(1)', opacity: 0.92 },
                  { transform: 'scaleX(0)', opacity: 0 },
                ],
                { duration: dur, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'forwards' },
              );
              anim.onfinish = entry.cleanup;
              anim.oncancel = entry.cleanup;
            }
            setTimeout(entry.cleanup, dur + 80);
            return;
          }

          if (isDelete && dx <= -1.5 && dx >= -340) {
            const span = Math.abs(dx);
            const dur = Math.min(200, Math.max(75, Math.round(slideDur * 0.85)));
            const isDark = !!(doc.body && doc.body.hasAttribute('data-ds-dark-theme'));
            const tint = isDark ? 'rgba(255, 255, 255, 0.13)' : 'rgba(15, 23, 42, 0.10)';

            while (activeVeils.length >= 8) {
              const oldest = activeVeils.shift();
              if (oldest) oldest.cleanup();
            }

            const veil = doc.createElement('div');
            veil.className = 'beauty-type-veil';
            veil.setAttribute('data-dir', 'del');
            veil.setAttribute('data-beautify-owned', '');
            veil.setAttribute('aria-hidden', 'true');
            veil.style.left = d.px + 'px';
            veil.style.top = (d.py + 1) + 'px';
            veil.style.width = (span + 2) + 'px';
            veil.style.height = Math.max(12, h - 2) + 'px';
            veil.style.background =
              'linear-gradient(90deg, ' + tint + ' 0%, color-mix(in srgb, var(--b-accent, #4f8dff) 16%, ' + tint + ') 55%, transparent 100%)';

            d.layer.appendChild(veil);

            let cleaned = false;
            const entry = {
              cleanup: () => {
                if (cleaned) return;
                cleaned = true;
                const idx = activeVeils.indexOf(entry);
                if (idx >= 0) activeVeils.splice(idx, 1);
                if (veil.parentNode) veil.remove();
              },
            };
            activeVeils.push(entry);

            if (typeof veil.animate === 'function') {
              const anim = veil.animate(
                [
                  { transform: 'scaleX(1)', opacity: 0.72 },
                  { transform: 'scaleX(0.15)', opacity: 0 },
                ],
                { duration: dur, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'forwards' },
              );
              anim.onfinish = entry.cleanup;
              anim.oncancel = entry.cleanup;
            }
            setTimeout(entry.cleanup, dur + 80);
          }
        });

        env.dispose(() => {
          while (activeVeils.length > 0) {
            const item = activeVeils.pop();
            if (item) item.cleanup();
          }
        });
      },
    };
