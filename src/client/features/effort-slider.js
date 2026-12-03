/* features/effort-slider.js — AGY unified model picker + Codex Effort Slider (ported from Microqian2th/dsh-codex-effort-slider, MIT License) */
    const effortSlider = {
      id: 'effort-slider',
      title: '模型直开与推理滑杆',
      defaultOn: true,
      setup(env) {
        const doc = document;
        doc.documentElement.setAttribute('data-beautify-effort', '1');
        env.dispose(() => doc.documentElement.removeAttribute('data-beautify-effort'));

        const TRACK_HEIGHT = 28;
        const KNOB_SIZE = TRACK_HEIGHT;
        const KNOB_RADIUS = KNOB_SIZE / 2;
        const GOLDEN_RATIO = 0.6180339887498949;
        const STARFIELD_MIN = 0.5;
        const STARFIELD_DURATION_FIXED = 2;
        const STARFIELD_DURATION_SPREAD = 0.08;
        const ENERGY_START = 1 / 3;
        const ENERGY_END = 2 / 3;
        const COLOR_BLUE = [77, 147, 248];
        const COLOR_VIOLET = [147, 51, 234];
        const COLOR_DEEP = [76, 29, 149];
        const COLOR_TEXT_VIOLET = [139, 92, 246];
        const MOTION = { K: 20, A: 120, k: 40, amax: 240, vmax: 6, epsX: 0.0015, epsV: 0.02 };

        const FILL_RADIUS = 'border-radius:' + KNOB_RADIUS + 'px 0 0 ' + KNOB_RADIUS + 'px';
        env.style(
          [
            'html[data-beautify-effort="1"] [class*="_9r0rkG_menu"]:has(> [class*="_cell"]) {',
            '  opacity: 0 !important;',
            '  pointer-events: none !important;',
            '}',
            '[class*="_9r0rkG_menu"][data-beauty-effort-committing="1"] [class*="_9r0rkG_option"]:disabled {',
            '  color: inherit !important;',
            '  opacity: 1 !important;',
            '}',
            '.ces-wrap {',
            '  flex: none; margin-top: 6px; padding: 10px 10px 8px;',
            '  border-top: 1px solid var(--b-agy-line, rgba(15, 23, 42, 0.08));',
            '  user-select: none;',
            '}',
            '.ces-hdr {',
            '  display: flex; align-items: center; justify-content: space-between; gap: 8px;',
            '  margin-bottom: 6px;',
            '}',
            '.ces-title {',
            '  font-size: 12.5px; font-weight: 500; color: var(--dsw-alias-label-secondary, #475569);',
            '}',
            '.ces-val {',
            '  font-size: 12.5px; font-weight: 600; font-variant-numeric: tabular-nums;',
            '  color: var(--dsw-alias-label-secondary, #475569);',
            '  transition: color 140ms ease;',
            '}',
            '.ces-inline {',
            '  --ces-accent: var(--dsw-alias-state-business-primary, var(--dsw-static-blue-450, #4d93f8));',
            '  box-sizing: border-box; width: 100%; min-width: 0;',
            '}',
            '.ces-track {',
            '  position: relative; box-sizing: border-box; height: ' + TRACK_HEIGHT + 'px; margin-top: 2px;',
            '  border-radius: 9999px; corner-shape: round !important; background: var(--dsw-alias-border-l1, rgba(15, 17, 21, 0.08));',
            '  cursor: pointer; touch-action: none; user-select: none; -webkit-user-select: none;',
            '}',
            '.ces-track:focus-visible {',
            '  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--ces-accent));',
            '  outline-offset: 2px;',
            '}',
            '.ces-fill { position: absolute; top: 0; bottom: 0; left: 0; ' + FILL_RADIUS + '; corner-shape: round !important; pointer-events: none; }',
            '.ces-tick {',
            '  position: absolute; top: 50%; width: 4px; height: 4px; margin: -2px 0 0 -2px;',
            '  border-radius: 50%; corner-shape: round !important; pointer-events: none;',
            '  background: color-mix(in srgb, var(--dsw-alias-label-primary, #0f1115) 24%, transparent);',
            '}',
            '.ces-tick[data-on="1"] { background: rgba(255, 255, 255, 0.55); }',
            '.ces-knob {',
            '  position: absolute; top: 50%; width: ' + (KNOB_SIZE - 4) + 'px; height: ' + (KNOB_SIZE - 4) + 'px;',
            '  margin: ' + -(KNOB_RADIUS - 2) + 'px 0 0 ' + -(KNOB_RADIUS - 2) + 'px;',
            '  border-radius: 50%; corner-shape: round !important; background: #ffffff;',
            '  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.28), 0 0 0 1px rgba(0, 0, 0, 0.06);',
            '  transition: transform var(--b-dur-press, 125ms) cubic-bezier(0.23, 1, 0.32, 1);',
            '  pointer-events: none;',
            '}',
            '.ces-track:active .ces-knob { transform: scale(1.08); }',
            '.ces-inline[data-energy="1"] .ces-track {',
            '  box-shadow: 0 0 calc(var(--ces-energy, 0) * 16px) rgba(168, 85, 247, 0.5);',
            '}',
            '.ces-inline[data-energy="0"] .ces-star,',
            '.ces-inline[data-energy="0"] .ces-energy__sweep { animation-play-state: paused; }',
            '.ces-energy {',
            '  position: absolute; top: 0; bottom: 0; left: 0; ' + FILL_RADIUS + '; corner-shape: round !important; overflow: hidden;',
            '  pointer-events: none; opacity: var(--ces-energy, 0); transition: opacity 0.2s ease;',
            '  background: linear-gradient(90deg, #3b1178 0%, #6d28d9 30%, #9333ea 62%, #c084fc 100%);',
            '}',
            '.ces-stars {',
            '  position: absolute; top: 0; bottom: 0; left: 0; ' + FILL_RADIUS + '; corner-shape: round !important; overflow: hidden;',
            '  pointer-events: none; transition: opacity 0.2s ease;',
            '}',
            '.ces-star {',
            '  position: absolute; left: 0; right: 0; height: 3px; margin-top: -1.5px; pointer-events: none;',
            '  animation-name: ces-star-sweep; animation-timing-function: linear; animation-iteration-count: infinite;',
            '}',
            '.ces-star__dot {',
            '  position: absolute; left: 100%; top: 0; width: 3px; height: 3px; margin-left: -1.5px;',
            '  border-radius: 50%; background: #fff; box-shadow: 0 0 4px rgba(255, 255, 255, 0.85);',
            '  opacity: var(--ces-b, 1); transform: scale(var(--ces-b, 1));',
            '}',
            '@keyframes ces-star-sweep {',
            '  0%   { transform: translate3d(0, 0, 0); opacity: 0; }',
            '  6%   { opacity: 1; }',
            '  94%  { opacity: 1; }',
            '  100% { transform: translate3d(-100%, 0, 0); opacity: 0; }',
            '}',
            '.ces-energy__sweep {',
            '  position: absolute; inset: 0;',
            '  background: linear-gradient(100deg, transparent 18%, rgba(255, 255, 255, 0.30) 50%, transparent 82%);',
            '  transform: translateX(100%); animation: ces-sweep 2.4s linear infinite;',
            '}',
            '@keyframes ces-sweep {',
            '  0%   { transform: translateX(100%); }',
            '  100% { transform: translateX(-100%); }',
            '}',
            'body[data-ds-dark-theme] .ces-star__dot {',
            '  background: #f5f3ff; box-shadow: 0 0 5px rgba(216, 180, 254, 0.95);',
            '}',
            '@media (prefers-reduced-motion: reduce) {',
            '  .ces-energy { transition: none; }',
            '  .ces-energy__sweep { display: none; }',
            '}',
          ].join('\n'),
          'beauty-effort-style',
        );

        const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
        const clampAbs = (v, lim) => (v > lim ? lim : v < -lim ? -lim : v);
        const mixColor = (a, b, t) => {
          const k = clamp01(t);
          return [
            Math.round(a[0] + (b[0] - a[0]) * k),
            Math.round(a[1] + (b[1] - a[1]) * k),
            Math.round(a[2] + (b[2] - a[2]) * k),
          ];
        };
        const rgbOf = (c) => 'rgb(' + c[0] + ',' + c[1] + ',' + c[2] + ')';
        const fillColorFor = (pct) => {
          const t = clamp01(pct);
          if (t <= ENERGY_START) return rgbOf(COLOR_BLUE);
          if (t <= ENERGY_END) {
            return rgbOf(mixColor(COLOR_BLUE, COLOR_VIOLET, (t - ENERGY_START) / (ENERGY_END - ENERGY_START)));
          }
          return rgbOf(mixColor(COLOR_VIOLET, COLOR_DEEP, (t - ENERGY_END) / (1 - ENERGY_END)));
        };
        const fillBackgroundFor = (pct) => 'linear-gradient(90deg, ' + rgbOf(COLOR_BLUE) + ', ' + fillColorFor(pct) + ')';
        const energyFor = (pct) => clamp01((clamp01(pct) - ENERGY_START) / (1 - ENERGY_START));
        const speedFor = (pct) => Math.min(2, Math.max(0.55, 3 * clamp01(pct) - 1));
        const starLayerOpacityFor = (pct) => 0.6 + 0.4 * energyFor(pct);
        const isOffLevel = (level) => {
          if (!level) return false;
          for (const c of [level.id, level.name]) {
            if (typeof c !== 'string') continue;
            const flat = c.replace(/\s+/g, '').toLowerCase();
            if (flat === 'off' || flat === 'none' || flat === '关闭' || flat === '无') return true;
          }
          return false;
        };
        const valueColorFor = (pct, level) =>
          isOffLevel(level) ? '' : rgbOf(mixColor(COLOR_BLUE, COLOR_TEXT_VIOLET, energyFor(pct)));
        const knobOffsetOf = (pct) => {
          const t = Math.round(clamp01(pct) * 10000) / 10000;
          return 'calc(' + KNOB_RADIUS + 'px + ' + t + ' * (100% - ' + KNOB_RADIUS * 2 + 'px))';
        };
        const pctFromIndex = (index, count) => (count <= 1 ? 0 : clamp01(index / (count - 1)));
        const detentTargetIndex = (pos, cur, count) => {
          if (count <= 1) return 0;
          const th = 1 / 3;
          const lo = clamp(cur || 0, 0, count - 1);
          const p = clamp(pos, 0, count - 1);
          if (p >= lo + th) return Math.min(count - 1, Math.max(lo + 1, Math.round(p)));
          if (p <= lo - (1 - th)) return Math.max(0, Math.min(lo - 1, Math.round(p)));
          return lo;
        };

        const starHash01 = (index, salt) => {
          const v = ((index + 1) * salt * 2654435761) % 4294967296;
          return ((v >>> 8) % 1000) / 1000;
        };
        const PARTICLES = (() => {
          const count = 22;
          const out = [];
          for (let i = 0; i < count; i += 1) {
            out.push({ phase: (i * GOLDEN_RATIO) % 1, y: 8 + ((i * 7) % count) / (count - 1) * 84 });
          }
          return out;
        })();

        const motionSettled = (m, p) => Math.abs(m.target - m.x) < p.epsX && Math.abs(m.v) < p.epsV;
        const motionStep = (m, dt, p) => {
          const e = m.target - m.x;
          let vAbs = p.K * Math.abs(e);
          const brake = Math.sqrt(2 * p.A * Math.abs(e));
          if (brake < vAbs) vAbs = brake;
          if (vAbs > p.vmax) vAbs = p.vmax;
          const vDesired = e > 0 ? vAbs : e < 0 ? -vAbs : 0;
          m.a = clampAbs(p.k * (vDesired - m.v), p.amax);
          m.v = clampAbs(m.v + m.a * dt, p.vmax);
          if (e !== 0 && Math.abs(m.v * dt) >= Math.abs(e)) {
            m.x = m.target;
            m.v = 0;
            m.a = 0;
            return m;
          }
          const xRaw = m.x + m.v * dt;
          const xClamped = clamp01(xRaw);
          if (xClamped !== xRaw && ((xClamped === 0 && m.v < 0) || (xClamped === 1 && m.v > 0))) {
            m.v = 0;
            m.a = 0;
          }
          m.x = xClamped;
          if (motionSettled(m, p)) {
            m.x = m.target;
            m.v = 0;
            m.a = 0;
          }
          return m;
        };

        /* Capture-phase guard so clicks/drags inside .ces-wrap never trigger host outside-click menu dismissal. */
        for (const evType of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click']) {
          env.on(
            doc,
            evType,
            (e) => {
              if (e.target && e.target.closest && e.target.closest('.ces-wrap')) {
                e.stopPropagation();
              }
            },
            true,
          );
        }

        const reopenMenuIfDismissed = (triggerAnchor) => {
          setTimeout(() => {
            if (doc.querySelector('[class*="_9r0rkG_menu"]')) return;
            const btn =
              (triggerAnchor && triggerAnchor.isConnected && triggerAnchor) ||
              doc.querySelector('[data-composer-card] button[aria-haspopup="menu"]');
            if (btn) btn.click();
          }, 40);
        };

        const levelsCache = { key: null, efforts: [] };
        const drilledMenus = new WeakSet();
        let activeFooter = null;
        let commitTimer = 0;
        let busyTimer = 0;
        let frameId = 0;

        const clearTimers = () => {
          if (commitTimer) {
            clearTimeout(commitTimer);
            commitTimer = 0;
          }
          if (busyTimer) {
            clearTimeout(busyTimer);
            busyTimer = 0;
          }
          if (frameId) {
            cancelRaf(frameId);
            frameId = 0;
          }
        };

        function buildFooter(menu) {
          const api = window.__dshBeautifyModels;
          const snap = api && typeof api.snapshot === 'function' ? api.snapshot() : null;
          if (!snap) return;
          const cacheKey = snap.provider + '\0' + snap.model;
          let efforts = Array.isArray(snap.efforts) ? snap.efforts : [];
          if (efforts.length >= 2) {
            levelsCache.key = cacheKey;
            levelsCache.efforts = efforts;
          } else if (levelsCache.key === cacheKey && levelsCache.efforts.length >= 2) {
            efforts = levelsCache.efforts;
          }
          if (efforts.length < 2) return;
          if (menu.querySelector('.ces-wrap')) return;

          let idx = efforts.findIndex((e) => e.id === snap.effectiveEffort);
          if (idx < 0) idx = Math.floor((efforts.length - 1) / 2);
          let lastCommittedId = efforts[idx].id;

          const wrap = doc.createElement('div');
          wrap.className = 'ces-wrap';
          wrap.setAttribute('data-beautify-owned', '');
          /* Never let clicks or pointer events inside the effort slider bubble up to the
             host menu dismiss handler — changing reasoning effort must keep the card open. */
          for (const evType of ['click', 'mousedown', 'mouseup', 'pointerdown', 'pointerup']) {
            wrap.addEventListener(evType, (ev) => {
              ev.stopPropagation();
            });
          }

          const hdr = doc.createElement('div');
          hdr.className = 'ces-hdr';
          const title = doc.createElement('span');
          title.className = 'ces-title';
          title.textContent = '推理等级';
          const valEl = doc.createElement('span');
          valEl.className = 'ces-val';
          hdr.appendChild(title);
          hdr.appendChild(valEl);
          wrap.appendChild(hdr);

          const inline = doc.createElement('div');
          inline.className = 'ces-inline';
          wrap.appendChild(inline);

          const track = doc.createElement('div');
          track.className = 'ces-track';
          track.setAttribute('role', 'slider');
          track.setAttribute('tabindex', '0');
          track.setAttribute('aria-label', '推理等级');
          track.setAttribute('aria-valuemin', '0');
          track.setAttribute('aria-valuemax', String(efforts.length - 1));
          inline.appendChild(track);

          const fill = doc.createElement('div');
          fill.className = 'ces-fill';
          track.appendChild(fill);

          const energyLayer = doc.createElement('div');
          energyLayer.className = 'ces-energy';
          const sweep = doc.createElement('div');
          sweep.className = 'ces-energy__sweep';
          energyLayer.appendChild(sweep);
          track.appendChild(energyLayer);

          const starsLayer = doc.createElement('div');
          starsLayer.className = 'ces-stars';
          const starDots = [];
          const starEls = [];
          for (let s = 0; s < PARTICLES.length; s += 1) {
            const star = doc.createElement('span');
            star.className = 'ces-star';
            const dur = STARFIELD_DURATION_FIXED * (1 - STARFIELD_DURATION_SPREAD + 2 * STARFIELD_DURATION_SPREAD * starHash01(s, 29));
            const delay = -(((PARTICLES[s].phase + starHash01(s, 53) * 0.03) % 1) * dur);
            star.style.top = PARTICLES[s].y + '%';
            star.style.animationDuration = dur.toFixed(3) + 's';
            star.style.animationDelay = delay.toFixed(3) + 's';
            const dot = doc.createElement('span');
            dot.className = 'ces-star__dot';
            star.appendChild(dot);
            starsLayer.appendChild(star);
            starEls.push(star);
            starDots.push(dot);
          }
          track.appendChild(starsLayer);

          const tickEls = efforts.map((_, i) => {
            const t = doc.createElement('span');
            t.className = 'ces-tick';
            t.style.left = knobOffsetOf(pctFromIndex(i, efforts.length));
            track.appendChild(t);
            return t;
          });

          const knob = doc.createElement('div');
          knob.className = 'ces-knob';
          track.appendChild(knob);

          const starAnchor = efforts.length > 1 ? pctFromIndex(1, efforts.length) : 0;
          const starSpan = 1 - starAnchor;

          const paint = (pct, shownIdx) => {
            idx = clamp(shownIdx, 0, efforts.length - 1);
            const p = clamp01(pct);
            const energy = energyFor(p);
            const offset = knobOffsetOf(p);
            inline.setAttribute('data-energy', energy > 0 ? '1' : '0');
            inline.style.setProperty('--ces-energy', String(energy));
            fill.style.width = offset;
            fill.style.background = fillBackgroundFor(p);
            energyLayer.style.width = offset;
            starsLayer.style.width = offset;
            starsLayer.style.opacity = starLayerOpacityFor(p).toFixed(3);
            knob.style.left = offset;
            valEl.textContent = efforts[idx].name;
            valEl.style.color = valueColorFor(p, efforts[idx]);
            track.setAttribute('aria-valuenow', String(idx));
            track.setAttribute('aria-valuetext', efforts[idx].name);
            tickEls.forEach((t, i) => t.setAttribute('data-on', i <= idx ? '1' : '0'));

            const starProgress = starSpan > 1e-6 ? clamp01((p - starAnchor) / starSpan) : p;
            const starGlow = 0.45 + 0.55 * starProgress;
            const rate = speedFor(p);
            for (let s = 0; s < PARTICLES.length; s += 1) {
              const threshold = s / PARTICLES.length;
              const reveal = clamp01((starProgress - threshold) / 0.22);
              const b = (STARFIELD_MIN + (1 - STARFIELD_MIN) * starHash01(s, 61)) * starGlow;
              starDots[s].style.setProperty('--ces-b', b.toFixed(3));
              starDots[s].style.opacity = reveal.toFixed(3);
              try {
                if (typeof starEls[s].getAnimations === 'function') {
                  for (const anim of starEls[s].getAnimations()) anim.playbackRate = rate;
                }
              } catch (_) {}
            }
          };

          const motion = { x: pctFromIndex(idx, efforts.length), v: 0, a: 0, target: pctFromIndex(idx, efforts.length) };
          let lastTs = 0;
          let dragging = false;
          let frozenIdx = null;

          const startFrames = () => {
            if (frameId) return;
            lastTs = performance.now();
            const step = (ts) => {
              frameId = 0;
              const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
              lastTs = ts;
              motionStep(motion, dt, MOTION);
              const shownIdx = frozenIdx !== null ? frozenIdx : Math.round(motion.x * (efforts.length - 1));
              paint(motion.x, shownIdx);
              if (!motionSettled(motion, MOTION)) {
                frameId = raf(step);
              } else {
                frozenIdx = null;
              }
            };
            frameId = raf(step);
          };

          const commit = (targetIdx, immediate) => {
            const clamped = clamp(Math.round(targetIdx), 0, efforts.length - 1);
            const chosen = efforts[clamped];
            if (!chosen || chosen.id === lastCommittedId) return;
            const send = () => {
              if (!chosen || chosen.id === lastCommittedId) return;
              lastCommittedId = chosen.id;
              menu.setAttribute('data-beauty-effort-committing', '1');
              const rect = menu.getBoundingClientRect();
              if (rect.width > 0 && !menu.style.left) {
                menu.style.left = Math.round(rect.left) + 'px';
              }
              if (busyTimer) clearTimeout(busyTimer);
              busyTimer = setTimeout(() => {
                busyTimer = 0;
                if (menu.isConnected) menu.removeAttribute('data-beauty-effort-committing');
              }, 450);
              if (api && typeof api.selectEffort === 'function') {
                const triggerBtn = doc.querySelector('[data-composer-card] button[aria-haspopup="menu"][aria-expanded="true"]') ||
                  doc.querySelector('[data-composer-card] button[aria-haspopup="menu"]');
                api.selectEffort(chosen.id);
                reopenMenuIfDismissed(triggerBtn);
              }
            };
            if (commitTimer) {
              clearTimeout(commitTimer);
              commitTimer = 0;
            }
            if (immediate) send();
            else commitTimer = setTimeout(() => { commitTimer = 0; send(); }, 120);
          };

          paint(motion.x, idx);

          const pctAt = (clientX) => {
            const r = track.getBoundingClientRect();
            const usable = Math.max(1, r.width - KNOB_SIZE);
            return clamp01((clientX - (r.left + KNOB_RADIUS)) / usable);
          };

          track.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            e.stopPropagation();
            dragging = true;
            frozenIdx = null;
            try { track.setPointerCapture(e.pointerId); } catch (_) {}
            const p = pctAt(e.clientX);
            const nextIdx = detentTargetIndex(p * (efforts.length - 1), idx, efforts.length);
            motion.target = p;
            if (prefersReducedMotion()) {
              motion.x = pctFromIndex(nextIdx, efforts.length);
              paint(motion.x, nextIdx);
            } else {
              startFrames();
            }
            commit(nextIdx, false);
          });
          track.addEventListener('pointermove', (e) => {
            if (!dragging) return;
            const p = pctAt(e.clientX);
            const nextIdx = detentTargetIndex(p * (efforts.length - 1), idx, efforts.length);
            motion.target = p;
            if (prefersReducedMotion()) {
              motion.x = pctFromIndex(nextIdx, efforts.length);
              paint(motion.x, nextIdx);
            } else {
              startFrames();
            }
            commit(nextIdx, false);
          });
          const endDrag = (e) => {
            if (!dragging) return;
            e.preventDefault();
            e.stopPropagation();
            dragging = false;
            const p = pctAt(e.clientX);
            const nextIdx = detentTargetIndex(p * (efforts.length - 1), idx, efforts.length);
            frozenIdx = nextIdx;
            motion.target = pctFromIndex(nextIdx, efforts.length);
            if (prefersReducedMotion()) {
              motion.x = motion.target;
              paint(motion.x, nextIdx);
            } else {
              startFrames();
            }
            commit(nextIdx, true);
          };
          track.addEventListener('pointerup', endDrag);
          track.addEventListener('pointercancel', endDrag);
          track.addEventListener('keydown', (e) => {
            let next = idx;
            if (e.key === 'ArrowRight' || e.key === 'ArrowUp') next = Math.min(efforts.length - 1, idx + 1);
            else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') next = Math.max(0, idx - 1);
            else if (e.key === 'Home') next = 0;
            else if (e.key === 'End') next = efforts.length - 1;
            else return;
            e.preventDefault();
            frozenIdx = next;
            motion.target = pctFromIndex(next, efforts.length);
            if (prefersReducedMotion()) {
              motion.x = motion.target;
              paint(motion.x, next);
            } else {
              startFrames();
            }
            commit(next, true);
          });

          menu.appendChild(wrap);
          activeFooter = wrap;
        }

        function scan() {
          if (activeFooter && !activeFooter.isConnected) {
            activeFooter = null;
            clearTimers();
          }
          const menu = doc.querySelector('[class*="_9r0rkG_menu"]');
          if (!menu) return;

          const rootCells = menu.querySelectorAll('button[role="menuitem"][class*="_cell"]');
          const hasModels = menu.querySelector('[class*="_groups"], [class*="_modelOption"]');
          if (rootCells.length && !hasModels && !drilledMenus.has(menu)) {
            drilledMenus.add(menu);
            rootCells[0].click();
            return;
          }

          if (hasModels) {
            if (!menu.hasAttribute('data-beauty-model-replayed')) {
              menu.setAttribute('data-beauty-model-replayed', '1');
              const surface = menu.closest('[data-beauty-surface="1"]') || menu;
              if (surface && configApi.get('motion', 'balanced') !== 'off' && !prefersReducedMotion()) {
                surface.removeAttribute('data-beauty-settled');
                surface.style.animation = 'none';
                void surface.offsetWidth;
                surface.style.animation = '';
              }
            }
            buildFooter(menu);
          }
        }

        let scanRaf = 0;
        const scheduleScan = () => {
          if (scanRaf) return;
          scanRaf = raf(() => {
            scanRaf = 0;
            scan();
          });
        };

        const mo = new MutationObserver(scheduleScan);
        mo.observe(doc.body, { childList: true, subtree: true });
        env.dispose(() => {
          mo.disconnect();
          clearTimers();
          if (scanRaf) cancelRaf(scanRaf);
          if (activeFooter && activeFooter.isConnected) activeFooter.remove();
          activeFooter = null;
        });
      },
    };
