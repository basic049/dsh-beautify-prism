/* features/shell/agy-shell.js — agy surface treatment & composer row rearrangement */
    const agyShell = {
      id: 'agy-shell',
      title: '输入框布局与质感',
      defaultOn: true,
      setup(env) {
        document.documentElement.setAttribute('data-beautify-agy', '1');
        env.dispose(() => document.documentElement.removeAttribute('data-beautify-agy'));

        /* A hot-replaced instance leaves its own metrics row behind, which reads as a doubled
           line. Anything of ours already in the document belongs to a dead instance. */
        for (const stale of doc.querySelectorAll('.beauty-stats, .beauty-pop')) stale.remove();

        env.style(AGY_SHELL_SURFACE_CSS + '\n' + AGY_SHELL_COMPOSER_CSS, 'beauty-agy-shell-style');

        /* -- metrics row: hide the host sentences, draw one compact line of our own --------- */

        /* The row is four pills, each `[data-composer-stat]` with an icon plus a sentence.
           Rewriting those sentences fights React on every render (and stacked a second icon
           next to the host's own), so the sentence layer is hidden and a single overlay line
           is drawn over the same row: same place, same height, our typography. */
        let statsRow = null;
        let statsUi = null;
        /* Icon strip drawn on the control line; the host pills it forwards to stay in the DOM. */
        let iconBar = null;
        /* Where the pill slot normally lives, so it can be put back on teardown. */
        let dockHome = null;
        /* A stale instance may still have left its cloned icon row behind. */
        const sweepClones = () => {
          for (const el of doc.querySelectorAll('.beauty-statrow')) el.remove();
        };


        const grab = (re, text) => {
          const m = (' ' + text.replace(/\s+/g, ' ') + ' ').match(re);
          return m ? m[1].trim() : '';
        };

        /* Every mark is the same progress ring the context meter uses, filled by each metric's
           own share of a soft ceiling 鈥?the counts have no natural maximum, so the ceilings are
           deliberately round numbers that read well rather than a hard limit. */
        /* Ring fill needs a ceiling that a normal turn actually stays under, otherwise every
           gauge sits pinned at 100% and stops saying anything. */
        const CEIL = { steps: 120, tps: 100, tokens: 1e6, pct: 100 };

        const toNumber = (s) => {
          if (!s) return 0;
          const m = String(s).match(/([\d.]+)\s*([KMB]?)/i);
          if (!m) return 0;
          const unit = (m[2] || '').toUpperCase();
          const base = parseFloat(m[1]);
          if (!isFinite(base)) return 0;
          return base * (unit === 'K' ? 1e3 : unit === 'M' ? 1e6 : unit === 'B' ? 1e9 : 1);
        };

        /* A count has no natural maximum, so a plain n/cap ratio pins the gauge at full as soon
           as a turn gets long. The saturating curve always leaves the ring partly open, which
           is what makes it readable at a glance. */
        const soft = (n, cap) => {
          const v = Number(n) || 0;
          return (v / (v + cap)) * 100;
        };

        /* Each chip carries the rows it will show when opened, so the panel is a view of the
           same numbers the ring draws 鈥?not a second, separately parsed source. */
        const buildChips = (text) => {
          const turns = grab(/(\d+)\s*\u8f6e/, text);
          const steps = grab(/(\d+)\s*\u6b65/, text);
          const tps = grab(/([\d.]+)\s*tok\s*\/\s*s/i, text);
          const total = grab(/([\d.]+[KMB]?)\s*tok(?!\s*\/)/i, text);
          const pct = grab(/(\d+)\s*%/, text);
          const chips = [];
          const rounds = [turns, steps].filter(Boolean).join('/');

          if (rounds) {
            const rows = [];
            if (turns) rows.push(['\u8f6e\u6b21', turns]);
            if (steps) rows.push(['\u6b65\u6570', steps]);
            chips.push({
              key: 'turns',
              stat: 'activity',
              parts: [{ frac: soft(toNumber(steps), 600), text: rounds }],
              label: 'turns/steps',
              rows,
            });
          }
          if (tps || pct) {
            const parts = [];
            const rows = [];
            if (tps) {
              parts.push({ frac: soft(toNumber(tps), 80), text: tps + '/s' });
              rows.push(['tps', tps + ' tok/s']);
            }
            if (pct) {
              parts.push({ frac: toNumber(pct), text: pct + '%' });
              rows.push(['缂撳瓨鍛戒腑', pct + '%']);
            }
            chips.push({ key: 'speed', stat: 'cache', parts, label: 'chip', rows });
          }
          if (total) {
            chips.push({
              key: 'tokens',
              stat: 'tokens',
              parts: [{ frac: soft(toNumber(total), 5e6), text: total }],
              label: '鏈細璇?token',
              rows: [['绱鐢ㄩ噺', total + ' tokens']],
            });
          }
          return chips;
        };

        const SVG_NS = 'http://www.w3.org/2000/svg';

        const ring = (frac) => {
          const pct = Math.max(0, Math.min(100, Number(frac) || 0));
          const r = 5.6;
          const c = 2 * Math.PI * r;
          const svg = doc.createElementNS(SVG_NS, 'svg');
          svg.setAttribute('viewBox', '0 0 15 15');
          svg.setAttribute('width', '15');
          svg.setAttribute('height', '15');
          svg.setAttribute('aria-hidden', 'true');

          const track = doc.createElementNS(SVG_NS, 'circle');
          track.setAttribute('cx', '7.5');
          track.setAttribute('cy', '7.5');
          track.setAttribute('r', String(r));
          track.setAttribute('fill', 'none');
          track.setAttribute('stroke', 'currentColor');
          track.setAttribute('stroke-width', '1.6');
          track.setAttribute('stroke-opacity', '.22');

          const arc = doc.createElementNS(SVG_NS, 'circle');
          arc.setAttribute('cx', '7.5');
          arc.setAttribute('cy', '7.5');
          arc.setAttribute('r', String(r));
          arc.setAttribute('fill', 'none');
          arc.setAttribute('stroke', 'currentColor');
          arc.setAttribute('stroke-width', '1.6');
          arc.setAttribute('stroke-opacity', '.95');
          arc.setAttribute('stroke-linecap', 'round');
          arc.setAttribute('stroke-dasharray', c.toFixed(2));
          arc.setAttribute('stroke-dashoffset', (c * (1 - pct / 100)).toFixed(2));
          arc.setAttribute('transform', 'rotate(-90 7.5 7.5)');

          svg.appendChild(track);
          svg.appendChild(arc);
          const el = env.el('span', { class: 'beauty-ring' });
          el.appendChild(svg);
          return el;
        };

        /* One open panel at a time, anchored to the chip that opened it. */
        let pop = null;
        let popOwner = null;

        const closePop = () => {
          if (pop) pop.remove();
          if (popOwner) popOwner.removeAttribute('data-open');
          pop = null;
          popOwner = null;
        };

        /* The panel header carries the marker the host itself uses for this stat, cloned from
           the pill it ships. Copying the node keeps the drawing identical to every other icon
           in the shell 鈥?no redrawn paths, no second visual language. */
        const iconFor = (stat) => {
          if (!stat) return null;
          const pill = doc.querySelector('[data-composer-stat="' + stat + '"]');
          const svg = pill && pill.querySelector('svg');
          return svg ? svg.cloneNode(true) : null;
        };

        const openPop = (chipEl, chip) => {
          closePop();
          pop = env.el('div', { class: 'beauty-pop', role: 'group', 'data-beautify-owned': '1' });
          const head = env.el('div', { class: 'beauty-pop-title' }, pop);
          const mark = iconFor(chip.stat);
          if (mark) {
            const slot = env.el('span', { class: 'beauty-pop-icon' }, head);
            slot.appendChild(mark);
          }
          env.el('span', { text: chip.label }, head);
          for (const [name, value] of chip.rows) {
            const row = env.el('div', { class: 'beauty-pop-row' }, pop);
            env.el('span', { class: 'beauty-pop-k', text: name }, row);
            env.el('span', { class: 'beauty-pop-v', text: value }, row);
          }
          chipEl.appendChild(pop);
          chipEl.setAttribute('data-open', '');
          popOwner = chipEl;
        };

        const paintStats = (chips) => {
          if (!statsUi) return;
          closePop();
          statsUi.textContent = '';
          for (const chip of chips) {
            const btn = env.el('button', {
              class: 'beauty-stat',
              type: 'button',
              'aria-label': chip.label,
              'aria-expanded': 'false',
            }, statsUi);
            for (const part of chip.parts) {
              const wrap = env.el('span', { class: 'beauty-part' }, btn);
              wrap.appendChild(ring(part.frac));
              env.el('b', { text: part.text }, wrap);
            }
            env.on(btn, 'click', (e) => {
              e.preventDefault();
              e.stopPropagation();
              if (popOwner === btn) {
                closePop();
                btn.setAttribute('aria-expanded', 'false');
                return;
              }
              openPop(btn, chip);
              btn.setAttribute('aria-expanded', 'true');
            });
          }
        };

        /* Dismissal follows the same rule as any popover: click away, or press Escape. */
        env.on(doc, 'pointerdown', (e) => {
          if (!pop) return;
          const t = e.target;
          if (pop.contains(t) || (popOwner && popOwner.contains(t))) return;
          closePop();
        }, true);
        env.on(doc, 'keydown', (e) => {
          if (e.key === 'Escape' && pop) closePop();
        }, true);

        /* Locate the host's stat pills. `[data-composer-stat]` is the contract, but a build may
           render them without it 鈥?then fall back to any short leaf whose text reads like a
           metric, deepest match only. */
        /* A lone percentage is the context meter 鈥?not a stat row. Only the sentence-shaped
           metrics qualify, so the meter can never be mistaken for the row we rebuild. */
        const STAT_TEXT_RE = /(\d+\s*\u8f6e|\d+\s*\u6b65|tok\s*\/\s*s|\u7f13\u5b58|tokens?\s*[:：])/i;

        const findPills = () => {
          const tagged = Array.from(doc.querySelectorAll('[data-composer-stat]'));
          if (tagged.length) return tagged;
          const card = doc.querySelector('[data-composer-card]');
          const scope = (card && card.parentElement) || card || doc.body;
          const hits = [];
          for (const el of scope.querySelectorAll('span, div, li, p')) {
            if (el.closest('[data-beautify-owned]')) continue;
            if (el.childElementCount > 3) continue;
            const t = (el.textContent || '').replace(/\s+/g, ' ').trim();
            if (!t || t.length < 5 || t.length > 60 || !STAT_TEXT_RE.test(t)) continue;
            const r = el.getBoundingClientRect();
            if (r.height === 0 || r.height > 44) continue;
            hits.push(el);
          }
          return hits.filter((el) => !hits.some((other) => other !== el && el.contains(other)));
        };

        /* Everything is flattened into one flex line, then ordered by number 鈥?no node is
           moved, so React's reconciliation never sees a child it did not put there. */
        const flatten = (el) => {
          if (!el) return;
          if (!el.hasAttribute('hidden')) el.setAttribute('data-beauty-flat', '');
          /* `order` is only honoured between siblings, and these wrappers sit one level down.
             Inlining them makes their children real siblings of the row; the rule that keeps a
             hidden wrapper hidden lives in CSS, so nothing becomes visible that should not be. */
          el.style.setProperty('display', 'contents', 'important');
        };

        const orderOf = (el, n, pushRight) => {
          if (!el) return;
          if (el.style.order !== String(n)) el.style.order = String(n);
          if (pushRight && el.style.marginLeft !== 'auto') el.style.marginLeft = 'auto';
        };

        const findAdd = () => {
          /* Two composers exist at once; the first one in document order is usually the hidden
             empty-state one, and tagging it left the visible plus unanimated. Resolve the card
             that the user is actually looking at instead. */
          const cards = Array.from(doc.querySelectorAll('[data-composer-card]'));
          const focused = cards.find((c) => c.contains(doc.activeElement));
          const visible = cards.filter((c) => {
            const r = c.getBoundingClientRect();
            return r.width > 40 && r.height > 20;
          });
          const card = focused || visible[visible.length - 1] || cards[cards.length - 1];
          const sel = 'button[aria-haspopup="listbox"], [class*="_add"]';
          const inCard = card && card.querySelector(sel);
          if (inCard) return inCard;
          const inSeat = card && card.querySelector('[data-composer-seat] ' + sel);
          if (inSeat) return inSeat;
          return doc.querySelector('[class*="_input"] [class*="_add"]');
        };

        /* Lucide geometry, 24px grid, stroke 1.75 — the icon set the design skill mandates.
           Three panels, three different questions: how full is the window, how fast is it
           going (speed and cache hit belong to the same story), and how much is left to spend. */
        const STAT_SPECS = [
          {
            id: 'context',
            label: '上下文用量',
            path: '<path d="M21.21 15.89A10 10 0 1 1 8 2.83"/><path d="M22 12A10 10 0 0 0 12 2v10z"/>',
          },
          {
            id: 'speed',
            label: '输出速度与缓存命中',
            path: '<path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>',
          },
          {
            id: 'quota',
            label: '额度查询',
            path:
              '<path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0 0 4h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5"/><path d="M16 12h.01"/>',
          },
        ];

        let quotaCache = null;
        let quotaLoading = false;
        let quotaData = null;

        const fetchQuota = (force) => {
          if (!force && quotaCache && Date.now() < quotaCache.until) return;
          if (quotaLoading) return;
          quotaLoading = true;
          const finish = (data, text) => {
            quotaLoading = false;
            quotaData = data || null;
            quotaCache = { text: text || '', until: Date.now() + 60000 };
            for (const b of doc.querySelectorAll('.beauty-bar')) b.removeAttribute('data-sig');
            syncSoon();
          };
          const api =
            window.__dshBalance ||
            window.__ourFreeModel ||
            (window.dshmarket && window.dshmarket.balance);
          if (api && typeof api.get === 'function') {
            Promise.resolve(api.get())
              .then((v) => {
                const text =
                  typeof v === 'object' ? String(v.amount || v.balance || v.text || '') : String(v);
                finish({ configured: true, source: '余额插件', total: text }, text);
              })
              .catch(() => finish(null, ''));
            return;
          }
          fetch('/api/dsh-beautify/balance' + (force ? '?force=1' : ''))
            .then((r) => (r.ok ? r.json() : null))
            .then((d) => {
              if (!d) return finish(null, '');
              const cur = d.currency || '¥';
              const text =
                d.configured && typeof d.total === 'number' && Number.isFinite(d.total)
                  ? cur + d.total.toFixed(2)
                  : '';
              finish(d, text);
            })
            .catch(() => finish(null, ''));
        };

        env.on(window, 'dsh-beautify:quota-refresh', () => {
          quotaCache = null;
          fetchQuota(true);
        });
        env.on(window, NS + ':context-update', () => {
          syncSoon();
        });

        /* Remembers the trigger and row of the visible composer. While a turn is generating the
           host hides `.tools`, so `findAdd()` stops matching — without this the stat bar froze
           and then disappeared, because the whole layout pass bailed out on the missing plus. */
        const lastSeen = { add: null };

        function layoutRow() {
          const add = findAdd() || (lastSeen.add && lastSeen.add.isConnected ? lastSeen.add : null);
          if (!add) return null;
          lastSeen.add = add;
          /* The plus keeps its own open state (host aria-expanded) and its own animation
             (42-add-rotator). We only mark it, so the row layout can find it later — mirroring
             the state onto a second attribute here is what used to make two rules disagree. */
          if (!add.hasAttribute('data-beauty-add')) add.setAttribute('data-beauty-add', '');
          const tools = add.parentElement;
          const row = tools && tools.parentElement;
          if (!row) return null;
          row.setAttribute('data-beauty-row', '');
          flatten(tools);

          const trailing = Array.from(row.children).find((el) =>
            /_trailing/.test(String(el.className)),
          );
          if (trailing) {
            trailing.style.setProperty('justify-content', 'flex-start', 'important');
            trailing.style.setProperty('gap', '10px', 'important');
          }
          flatten(trailing);
          const controls = trailing
            ? trailing.querySelector('[class*="_standardControls"]')
            : null;
          flatten(controls);
          /* The stat pills live in this cluster, not in the dock 鈥?it is the container that
             centres them between the picker and the buttons. Left-align it so the icons follow
             the picker directly and only the controls on the right are pushed over. */
          if (controls) {
            controls.style.setProperty('justify-content', 'flex-start', 'important');
            controls.style.setProperty('gap', '10px', 'important');
            controls.style.setProperty('flex', '0 0 auto', 'important');
          }
          const modes = tools.querySelector('[class*="_modes"]');
          flatten(modes);

          /* Permission and plan are slot hosts with stable names, so they are found by slot
             rather than by an internal wrapper class that can move between builds. */
          const permSlot =
            row.querySelector('[data-slot="conversation.input.permission"]') ||
            (modes ? modes.children[0] : null);
          const planSlot =
            row.querySelector('[data-slot="conversation.input.plan"]') ||
            (modes ? modes.children[1] : null);
          const permItem = permSlot ? permSlot.firstElementChild || permSlot : null;

          orderOf(add, 1);

          /* The model trigger is the menu button inside `.standardControls` 鈥?the permission
             trigger in `.modes` is also a `[class*="trigger"]`, and it comes first in the DOM,
             so a document-wide query would move the wrong control. */
          let modelBtn = controls
            ? controls.querySelector('button[aria-haspopup="menu"], button[class*="trigger"]')
            : null;
          if (!modelBtn && trailing) {
            modelBtn = trailing.querySelector(
              'button[class*="trigger"], button[aria-haspopup="menu"]',
            );
          }
          const modelRoot = modelBtn ? modelBtn.parentElement : null;
          orderOf(modelRoot, 2);
          /* The trigger is a flex child and stretches, so its right edge drifts far past the
             label. Pin the whole chain to intrinsic width, otherwise the strip anchors to
             empty space instead of to the picker. */
          for (let n = modelBtn; n && n !== row; n = n.parentElement) {
            n.style.setProperty('flex', '0 1 auto', 'important');
            n.style.setProperty('width', 'auto', 'important');
            n.style.setProperty('min-width', '0', 'important');
            n.style.setProperty('max-width', '100%', 'important');
          }

          /* The ring already carries the context figure; the digits are what makes the strip
             wide. Only leaf elements are touched 鈥?zeroing a wrapper that happens to contain
             nothing but "13%" would take the whole row with it. */
          for (const el of row.querySelectorAll('span, div')) {
            if (el.childElementCount !== 0) continue;
            if (!/^\s*\d{1,3}\s*%\s*$/.test((el.textContent || '').trim())) continue;
            el.style.setProperty('font-size', '0px', 'important');
            el.classList.add('beauty-pct-off');
          }

          /* The host owns this slot and renders its children only while it stays in its own
             place; pulling it out of its parent (or out of flow) makes it render empty. So the
             pill row is left where it is and only its presentation is narrowed. */

          sweepClones();

          if (modes) {
            orderOf(permItem, 4, true);
            orderOf(planSlot, 5);
          } else {
            orderOf(permItem, 4, true);
            orderOf(planSlot, 5);
          }
          const mic = controls
            ? Array.from(controls.children).find((el) => el !== modelRoot)
            : null;
          orderOf(mic, 6);

          if (trailing) {
            for (const el of trailing.children) {
              if (el === controls) continue;
              if (/_activity/.test(String(el.className))) orderOf(el, 7);
              else if (el.tagName === 'BUTTON') orderOf(el, 8);
            }
          }
          /* Measured against each dock's own untransformed origin, otherwise the offset would
             compound on every sync and the strip would drift. */
          for (const dock of Array.from(doc.querySelectorAll('[data-composer-dock]'))) {
            if (!dock.querySelector('[data-composer-stat]')) continue;
            /* The strip leaves the card's box once lifted, so the wrappers that clip it have to
               stop clipping — otherwise the icons are drawn outside the visible area. */
            for (let n = dock.parentElement, i = 0; n && i < 3; n = n.parentElement, i += 1) {
              n.style.setProperty('overflow', 'visible', 'important');
            }
            /* The figures are redundant next to their rings. Only leaf nodes are touched: a
               wrapper holding nothing but "26%" would take the whole strip with it. */
            for (const el of dock.querySelectorAll('span, div')) {
              if (el.childElementCount !== 0) continue;
              if (!/^\s*\d{1,3}\s*%\s*$/.test((el.textContent || '').trim())) continue;
              el.style.setProperty('font-size', '0px', 'important');
            }
            const numVar = (name, fallback) => {
              const v = parseFloat(dock.style.getPropertyValue(name));
              return Number.isFinite(v) ? v : fallback;
            };
            const appliedX = numVar('--b-dock-x', 0);
            const appliedY = numVar('--b-dock-y', -26);
            const dr = dock.getBoundingClientRect();
            const naturalLeft = dr.left - appliedX;
            const naturalTop = dr.top - appliedY;
            const anchor = modelBtn ? modelBtn.getBoundingClientRect().right : naturalLeft + 8;
            let x = Math.round(anchor + 12 - naturalLeft);
            /* Narrow window: keep the strip from running under the permission picker. */
            if (permItem) {
              const pr = permItem.getBoundingClientRect();
              const w = dock.firstElementChild ? dock.firstElementChild.scrollWidth : 60;
              const room = Math.round(pr.left - 12 - naturalLeft - w);
              if (room < x) x = Math.max(12, room);
            }
            /* Fixed 16px: the wrapper's own height includes the hidden label's line box, which
               is what pushed the icons above the text when it was measured instead. */
            const stripH = 16;
            const rr = modelBtn ? modelBtn.getBoundingClientRect() : row.getBoundingClientRect();
            const y = Math.round(rr.top + (rr.height - stripH) / 2 - naturalTop) + 7;
            if (dock.style.getPropertyValue('--b-dock-x') !== x + 'px') {
              dock.style.setProperty('--b-dock-x', x + 'px');
            }
            if (dock.style.getPropertyValue('--b-dock-y') !== y + 'px') {
              dock.style.setProperty('--b-dock-y', y + 'px');
            }
          }

          /* Three independent buttons, each with a sibling dialog panel, built once and updated in place. */
          const cardEl = row.closest('[data-composer-card]') || row.parentElement || row;
          for (const stray of doc.querySelectorAll('body > .beauty-bar')) stray.remove();
          const positionStatPop = (item) => {
            const popEl = item.querySelector('.beauty-stat-pop');
            if (!popEl) return;
            const ir = item.getBoundingClientRect();
            const popW = 264;
            const vw = doc.documentElement ? doc.documentElement.clientWidth : window.innerWidth;
            const cr = cardEl.getBoundingClientRect();
            const minLeft = Math.max(12, cr.left + 8);
            const maxRight = Math.min(vw - 12, cr.right - 8);
            const idealLeft = ir.left + ir.width / 2 - popW / 2;
            const clampedLeft = Math.max(minLeft, Math.min(idealLeft, maxRight - popW));
            const dx = Math.round(clampedLeft - (ir.left + ir.width / 2));
            const originX = Math.max(16, Math.min(popW - 16, Math.round(ir.left + ir.width / 2 - clampedLeft)));
            popEl.style.setProperty('--pop-tx', dx + 'px');
            popEl.style.setProperty('--pop-origin-x', originX + 'px');
          };
          const closeAllStats = (restoreFocus) => {
            for (const item of doc.querySelectorAll('.beauty-stat-item[data-open="1"]')) {
              item.setAttribute('data-open', '0');
              const b = item.querySelector('.beauty-stat');
              if (b) {
                b.setAttribute('aria-expanded', 'false');
                if (restoreFocus) b.focus();
              }
            }
          };
          let bar = row.querySelector(':scope > .beauty-bar') || cardEl.querySelector('.beauty-bar');
          if (!bar) {
            bar = doc.createElement('span');
            bar.className = 'beauty-bar';
            bar.setAttribute('data-beautify-owned', '');
            for (const spec of STAT_SPECS) {
              const item = doc.createElement('span');
              item.className = 'beauty-stat-item';
              item.setAttribute('data-kind', spec.id);
              item.setAttribute('data-open', '0');

              const btn = doc.createElement('button');
              btn.type = 'button';
              btn.className = 'beauty-stat';
              btn.setAttribute('aria-label', spec.label);
              btn.setAttribute('aria-expanded', 'false');
              btn.setAttribute('aria-haspopup', 'dialog');
              btn.innerHTML =
                '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
                spec.path +
                '</svg>';

              const popEl = doc.createElement('div');
              popEl.className = 'beauty-stat-pop';
              popEl.setAttribute('data-beautify-owned', '');
              popEl.setAttribute('role', 'dialog');
              popEl.setAttribute('aria-label', spec.label);
              popEl.addEventListener('click', (ev) => {
                const refBtn = ev.target && ev.target.closest && ev.target.closest('.beauty-stat-refresh');
                if (refBtn) {
                  ev.preventDefault();
                  ev.stopPropagation();
                  quotaCache = null;
                  quotaLoading = false;
                  bar.removeAttribute('data-sig');
                  fetchQuota(true);
                }
              });

              btn.addEventListener('click', (ev) => {
                ev.preventDefault();
                ev.stopPropagation();
                const wasOpen = item.getAttribute('data-open') === '1';
                closeAllStats(false);
                if (!wasOpen) {
                  bar.removeAttribute('data-sig');
                  syncMetrics();
                  positionStatPop(item);
                  item.setAttribute('data-open', '1');
                  btn.setAttribute('aria-expanded', 'true');
                }
              });

              item.appendChild(btn);
              item.appendChild(popEl);
              bar.appendChild(item);
            }
          }
          const seatEl = modelBtn || row.querySelector('[data-slot="conversation.input.model"]');
          if (!seatEl) return row;
          if (bar.parentElement !== row) row.appendChild(bar);

          /* Numbers come from DSH session context projection first (like dsh-context),
             then fall back to host DOM pills, aria-label/title, and SVG progress rings. */
          let tpsText = '';
          let tokText = '';
          let pctText = '';
          let turnText = '';
          let hitText = '';
          const fmtTok = (n) => {
            if (typeof n !== 'number' || !Number.isFinite(n)) return '';
            if (n >= 1e6) return (n / 1e6).toFixed(2).replace(/\.?0+$/, '') + 'M';
            if (n >= 1e3) return (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'K';
            return String(Math.round(n));
          };
          const ctxApi = window.__dshBeautifyContext;
          const ctxSnap = ctxApi && typeof ctxApi.snapshot === 'function' ? ctxApi.snapshot() : null;
          if (ctxSnap) {
            if (typeof ctxSnap.pct === 'number' && Number.isFinite(ctxSnap.pct)) {
              pctText = (ctxSnap.pct < 10 && ctxSnap.pct > 0 ? ctxSnap.pct.toFixed(1) : String(Math.round(ctxSnap.pct))) + '%';
            }
            if (typeof ctxSnap.used === 'number' && typeof ctxSnap.limit === 'number' && ctxSnap.limit > 0) {
              tokText = fmtTok(ctxSnap.used) + ' / ' + fmtTok(ctxSnap.limit);
            } else if (typeof ctxSnap.totalTokens === 'number') {
              tokText = fmtTok(ctxSnap.totalTokens) + ' tok';
            }
            if (typeof ctxSnap.cacheHit === 'number') {
              const hr = ctxSnap.cacheHit <= 1 ? ctxSnap.cacheHit * 100 : ctxSnap.cacheHit;
              hitText = Math.round(hr) + '%';
            }
            if (typeof ctxSnap.tps === 'number' && ctxSnap.tps > 0) {
              tpsText = ctxSnap.tps.toFixed(1) + ' tok/s';
            }
            if (typeof ctxSnap.turns === 'number' || typeof ctxSnap.steps === 'number') {
              const parts = [];
              if (typeof ctxSnap.turns === 'number') parts.push(ctxSnap.turns + '\u8f6e');
              if (typeof ctxSnap.steps === 'number') parts.push(ctxSnap.steps + '\u6b65');
              turnText = parts.join(' \u00b7 ');
            }
          }
          const parseStatText = (raw, key) => {
            if (!raw) return;
            const segments = raw.split(/\s*[·•,|]\s*/);
            for (const seg of segments) {
              const t = seg.trim();
              if (!t) continue;
              if (!tpsText && /tok\s*\/\s*s/i.test(t)) tpsText = t;
              else if (!hitText && /\u547d\u4e2d|cache/i.test(t)) {
                const m = /(\d+(?:\.\d+)?\s*%)/.exec(t);
                hitText = m ? m[1] : t;
              } else if (!turnText && /\u8f6e|\u6b65|turn|step/i.test(t)) turnText = t;
              else if (!pctText && /%/.test(t) && /context|window|meter|usage|\u4e0a\u4e0b\u6587/i.test(key + ' ' + t)) {
                const m = /(\d+(?:\.\d+)?\s*%)/.exec(t);
                pctText = m ? m[1] : t;
              } else if (!tokText && /\d[\d.,]*\s*[KMB]?\s*\/\s*\d[\d.,]*\s*[KMB]?/i.test(t)) {
                tokText = t;
              } else if (!tokText && /tok|token/i.test(t)) tokText = t;
              else if (!pctText && /%/.test(t)) {
                const m = /(\d+(?:\.\d+)?\s*%)/.exec(t);
                pctText = m ? m[1] : t;
              }
            }
          };
          for (const pill of doc.querySelectorAll('[data-composer-stat]')) {
            const key = (pill.getAttribute('data-composer-stat') || '').toLowerCase();
            const raw = [
              pill.textContent || '',
              pill.getAttribute('aria-label') || '',
              pill.getAttribute('title') || '',
            ]
              .join(' · ')
              .replace(/\s+/g, ' ')
              .trim();
            parseStatText(raw, key);
          }
          const dockScope = cardEl.querySelector('[data-composer-dock]') || doc.querySelector('[data-composer-dock]');
          if (dockScope) {
            const dockRaw = [
              dockScope.textContent || '',
              dockScope.getAttribute('aria-label') || '',
              dockScope.getAttribute('title') || '',
              ...Array.from(dockScope.querySelectorAll('[aria-label], [title]')).map(
                (n) => (n.getAttribute('aria-label') || '') + ' ' + (n.getAttribute('title') || ''),
              ),
            ]
              .join(' · ')
              .replace(/\s+/g, ' ')
              .trim();
            parseStatText(dockRaw, 'context');
            if (!pctText) {
              const pb = dockScope.querySelector('[role="progressbar"][aria-valuenow]');
              if (pb) {
                const v = parseFloat(pb.getAttribute('aria-valuenow'));
                const max = parseFloat(pb.getAttribute('aria-valuemax')) || 100;
                if (Number.isFinite(v) && max > 0) pctText = Math.round((v / max) * 100) + '%';
              }
            }
            if (!pctText) {
              for (const circle of dockScope.querySelectorAll('circle[stroke-dasharray][stroke-dashoffset]')) {
                const da = parseFloat(circle.getAttribute('stroke-dasharray'));
                const doff = parseFloat(circle.getAttribute('stroke-dashoffset'));
                if (Number.isFinite(da) && da > 0 && Number.isFinite(doff) && doff >= 0 && doff <= da) {
                  const p = Math.round((1 - doff / da) * 100);
                  if (p >= 0 && p <= 100) {
                    pctText = p + '%';
                    break;
                  }
                }
              }
            }
          }
          const sigv = tpsText + '|' + tokText + '|' + pctText + '|' + turnText + '|' + hitText + '|' + (quotaLoading ? '1' : '0') + '|' + (quotaCache ? quotaCache.text : '');
          if (bar.getAttribute('data-sig') !== sigv) {
            bar.setAttribute('data-sig', sigv);
            const pctOf = (v) => {
              const n = parseFloat(String(v || '').replace(/[^\d.]/g, ''));
              return Number.isFinite(n) ? Math.max(0, Math.min(100, n)) : 0;
            };
            const hdr = (spec, rightHtml) =>
              '<div class="beauty-stat-sec beauty-stat-hdr">' +
              '<span class="beauty-stat-hdr-l">' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
              spec.path +
              '</svg>' +
              '<span>' + spec.label + '</span>' +
              '</span>' +
              rightHtml +
              '</div>';
            const kpi = (value, sub) =>
              '<div class="beauty-stat-sec beauty-stat-kpi">' +
              '<b class="beauty-stat-big"' + (value ? '' : ' data-empty="1"') + '>' +
              (value || '\u2014') +
              '</b>' +
              '<span class="beauty-stat-sub">' + sub + '</span>' +
              '</div>';
            const track = (pct, tone) =>
              '<div class="beauty-stat-sec beauty-stat-bar">' +
              '<i style="--fill:' + (pct / 100).toFixed(3) + ';--bar-tone:' + tone + '"></i>' +
              '</div>';
            const statRow = (k, v, dot) =>
              !v
                ? ''
                : '<div class="beauty-stat-row">' +
                  '<i class="beauty-dot" style="background:' + dot + '"></i>' +
                  '<span class="beauty-k">' + k + '</span>' +
                  '<b class="beauty-v">' + v + '</b>' +
                  '</div>';
            const ctxPct = pctOf(pctText);
            const ctxTone = ctxPct >= 85 ? '#ef4444' : ctxPct >= 70 ? '#f59e0b' : 'var(--b-accent, #4f8dff)';
            const usedTok = ctxSnap && typeof ctxSnap.used === 'number' ? ctxSnap.used : null;
            const limitTok = ctxSnap && typeof ctxSnap.limit === 'number' && ctxSnap.limit > 0 ? ctxSnap.limit : null;
            const capRight =
              usedTok !== null && limitTok !== null
                ? fmtTok(usedTok) + ' / ' + fmtTok(limitTok)
                : tokText || '';
            /* `breakdown` was referenced without ever being declared, so every click on any
               of the three stat buttons threw a ReferenceError here and aborted the handler
               before it could set `data-open` \u2014 which is why none of the popovers (context
               included) ever actually opened. Source it from the context snapshot instead. */
            const breakdown = Array.isArray(ctxSnap && ctxSnap.breakdown) ? ctxSnap.breakdown : [];
            const hasBreakdown = breakdown.length > 0;
            const inferredTotal = usedTok !== null ? usedTok : toNumber(tokText);
            const fallbackBreakdown = (() => {
              if (hasBreakdown || (!inferredTotal && !ctxPct)) return [];
              const totalU = inferredTotal > 0 ? inferredTotal : (limitTok ? Math.round((ctxPct / 100) * limitTok) : 0);
              if (!totalU) return [];
              const msgNodes = doc.querySelectorAll('[data-chat-flow] [class*="LOmM4q_"], [data-chat-flow] [class*="V4vHZW_flowItem"]').length;
              const toolNodes = doc.querySelectorAll('[data-chat-flow] [data-disclosure-row]').length;
              const sysPart = Math.min(totalU, Math.max(Math.round(totalU * 0.14), 1200));
              const toolsPart = toolNodes > 0 ? Math.round((totalU - sysPart) * Math.min(0.48, 0.15 + toolNodes * 0.03)) : Math.round((totalU - sysPart) * 0.15);
              const msgPart = Math.max(0, totalU - sysPart - toolsPart);
              return [
                { label: '\u6d88\u606f', tokens: msgPart, color: '#3b82f6' },
                { label: '\u7cfb\u7edf\u63d0\u793a', tokens: sysPart, color: '#f97316' },
                { label: '\u7cfb\u7edf\u5de5\u5177', tokens: toolsPart, color: '#10b981' },
              ].filter((x) => x.tokens > 0);
            })();
            const activeBreakdown = hasBreakdown ? breakdown : fallbackBreakdown;
            const effectiveLimit = limitTok || (inferredTotal > 0 && ctxPct > 0 ? Math.round(inferredTotal / (ctxPct / 100)) : null);
            const segBarHtml = (() => {
              if (activeBreakdown.length && effectiveLimit) {
                const segs = activeBreakdown
                  .map((b) => {
                    const w = Math.max(0.8, (b.tokens / effectiveLimit) * 100);
                    return '<span style="width:' + w.toFixed(2) + '%;background:' + b.color + '"></span>';
                  })
                  .join('');
                return '<div class="beauty-stat-sec beauty-seg-bar">' + segs + '</div>';
              }
              return track(ctxPct, ctxTone);
            })();
            const row3 = (color, label, tokStr, pctStr) =>
              '<div class="beauty-stat-row-3">' +
              '<i class="beauty-sq" style="background:' + color + '"></i>' +
              '<span class="beauty-k">' + label + '</span>' +
              '<span class="beauty-v-dim">' + (tokStr || '') + '</span>' +
              '<b class="beauty-v-pct">' + (pctStr || '') + '</b>' +
              '</div>';
            const ctxListHtml = (() => {
              const items = [];
              if (activeBreakdown.length) {
                const denom = effectiveLimit || activeBreakdown.reduce((a, b) => a + b.tokens, 0) || 1;
                for (const b of activeBreakdown) {
                  const p = (b.tokens / denom) * 100;
                  items.push(row3(b.color, b.label, fmtTok(b.tokens), p.toFixed(1) + '%'));
                }
                const sumUsed = usedTok !== null ? usedTok : activeBreakdown.reduce((a, b) => a + b.tokens, 0);
                if (effectiveLimit && sumUsed >= 0) {
                  const rem = Math.max(0, effectiveLimit - sumUsed);
                  const remP = Math.max(0, 100 - (sumUsed / effectiveLimit) * 100);
                  items.push(row3('#52525b', '\u5269\u4f59\u7a7a\u95f4', fmtTok(rem), remP.toFixed(1) + '%'));
                }
              } else {
                if (tokText) items.push(statRow('\u7d2f\u8ba1 Token', tokText, '#4f8dff'));
                if (effectiveLimit && usedTok !== null) {
                  const rem = Math.max(0, effectiveLimit - usedTok);
                  items.push(statRow('\u5269\u4f59\u7a7a\u95f4', fmtTok(rem) + ' (' + Math.max(0, 100 - ctxPct).toFixed(1) + '%)', '#52525b'));
                }
                if (turnText) items.push(statRow('\u5bf9\u8bdd\u8f6e\u6b21', turnText, '#f59e0b'));
              }
              return items.filter(Boolean).join('');
            })();
            const cacheSectionHtml = (() => {
              const hitVal = hitText ? pctOf(hitText) : null;
              const cr = ctxSnap && typeof ctxSnap.cacheRead === 'number' ? ctxSnap.cacheRead : null;
              const ui = ctxSnap && typeof ctxSnap.uncachedInput === 'number' ? ctxSnap.uncachedInput : null;
              if (hitVal === null && cr === null && ui === null) return '';
              let reusePct = hitVal;
              if (reusePct === null && cr !== null && ui !== null && cr + ui > 0) {
                reusePct = (cr / (cr + ui)) * 100;
              }
              if (reusePct === null) reusePct = 0;
              const newPct = Math.max(0, 100 - reusePct);
              return (
                '<div class="beauty-stat-sec beauty-ctx-cache">' +
                '<div class="beauty-seg-bar" style="margin-bottom:8px!important">' +
                (reusePct > 0 ? '<span style="width:' + reusePct.toFixed(1) + '%;background:#3b82f6"></span>' : '') +
                (newPct > 0 ? '<span style="width:' + newPct.toFixed(1) + '%;background:#f59e0b"></span>' : '') +
                '</div>' +
                row3('#3b82f6', '\u7f13\u5b58\u590d\u7528\u4e0a\u4e0b\u6587', cr !== null ? fmtTok(cr) : '', reusePct.toFixed(1) + '%') +
                row3('#f59e0b', '\u672c\u6b65\u65b0\u589e\u8f93\u5165', ui !== null ? fmtTok(ui) : '', newPct.toFixed(1) + '%') +
                '</div>'
              );
            })();

            const spdRows = [
              statRow('\u8f6e\u6b21 / \u6b65\u6570', turnText, '#8a8f98'),
              statRow('\u7d2f\u8ba1 Token', tokText, '#4f8dff'),
              statRow('\u7f13\u5b58\u547d\u4e2d', hitText, '#10b981'),
            ].filter(Boolean).join('');

            const qVal = quotaText();
            const qHas = qVal && qVal !== '\u6682\u65e0';
            const qd = quotaData;
            const cur = (qd && qd.currency) || '\u00a5';
            const qRowsList = [];
            if (qd && qd.configured) {
              if (typeof qd.toppedUp === 'number') {
                qRowsList.push(statRow('\u5145\u503c\u4f59\u989d', cur + qd.toppedUp.toFixed(2), '#4f8dff'));
              }
              if (typeof qd.granted === 'number') {
                qRowsList.push(statRow('\u8d60\u9001\u4f59\u989d', cur + qd.granted.toFixed(2), '#8a7cd8'));
              }
              if (typeof qd.used === 'number') {
                qRowsList.push(statRow('\u672c\u6708\u5df2\u7528', cur + qd.used.toFixed(2), '#f59e0b'));
              }
              if (typeof qd.limit === 'number' && qd.limit > 0) {
                qRowsList.push(statRow('\u603b\u989d\u5ea6', cur + qd.limit.toFixed(2), '#4f8dff'));
              }
            }
            if (qd && qd.pricing) {
              const pDot = qd.pricing.period === 'off-peak' ? '#10b981' : '#8a8f98';
              qRowsList.push(
                statRow(
                  '\u8ba1\u8d39\u65f6\u6bb5',
                  qd.pricing.label + ' \u00b7 \u5269 ' + qd.pricing.nextIn,
                  pDot,
                ),
              );
            }
            qRowsList.push(statRow('\u6570\u636e\u6765\u6e90', quotaSource(), '#4f8dff'));
            const qRows = qRowsList.filter(Boolean).join('');

            const html = {
              context:
                hdr({ ...STAT_SPECS[0], label: '\u4e0a\u4e0b\u6587\u7a97\u53e3' }, '<span class="beauty-stat-pill">' + (pctText ? '\u6d3b\u8dc3' : '\u7a7a\u95f2') + '</span>') +
                '<div class="beauty-stat-sec beauty-ctx-top">' +
                '<span class="beauty-ctx-used">' + (pctText ? '\u5df2\u4f7f\u7528 ' + pctText : '\u5df2\u4f7f\u7528 \u2014') + '</span>' +
                '<span class="beauty-ctx-cap">' + capRight + '</span>' +
                '</div>' +
                segBarHtml +
                '<div class="beauty-stat-sec beauty-stat-list">' +
                (ctxListHtml || '<div class="beauty-stat-empty">\u53d1\u9001\u6d88\u606f\u540e\u5c06\u5728\u6b64\u663e\u793a\u4e0a\u4e0b\u6587\u7ec4\u6210\u4e0e\u5360\u7528</div>') +
                '</div>' +
                cacheSectionHtml,
              speed:
                hdr(STAT_SPECS[1], '<span class="beauty-stat-pill">' + (tpsText ? '\u5b9e\u65f6' : '\u7a7a\u95f2') + '</span>') +
                kpi(tpsText, '\u5e73\u5747\u751f\u6210\u901f\u5ea6') +
                (hitText ? track(pctOf(hitText), '#10b981') : '') +
                '<div class="beauty-stat-sec beauty-stat-list">' +
                (spdRows || '<div class="beauty-stat-empty">\u53d1\u9001\u6d88\u606f\u540e\u5c06\u5728\u6b64\u663e\u793a\u5b9e\u65f6\u6570\u636e</div>') +
                '</div>',
              quota:
                hdr(STAT_SPECS[2], '<button type="button" class="beauty-stat-refresh">\u5237\u65b0</button>') +
                kpi(qHas ? qVal : '', qd && qd.error ? qd.error : '\u53ef\u7528\u989d\u5ea6') +
                '<div class="beauty-stat-sec beauty-stat-list">' +
                (qRows || '<div class="beauty-stat-empty">\u6682\u65e0\u989d\u5ea6\u6570\u636e</div>') +
                (!(qd && qd.configured)
                  ? '<div class="beauty-stat-guide">\u524d\u5f80\u5de6\u4fa7\u680f <b>Beautify \u2192 \u989d\u5ea6\u67e5\u8be2</b> \u586b\u5165 Key\uff08\u6216\u81ea\u52a8\u8bfb\u53d6 <code>~/.dsh/.env</code> \u4e2d\u7684 <code>DEEPSEEK_API_KEY</code>\uff09</div>'
                  : '') +
                '</div>',
            };
            for (const item of bar.children) {
              const popEl = item.querySelector('.beauty-stat-pop');
              const next = html[item.getAttribute('data-kind')];
              if (popEl && next && popEl.getAttribute('data-html') !== next) {
                popEl.setAttribute('data-html', next);
                popEl.innerHTML = next;
              }
            }
          }

          /* Quota is not part of the conversation stream: ask the balance plugin (if one is
             installed) once a minute and remember the answer, so a closed panel costs nothing. */
          function quotaSource() {
            if (quotaData && quotaData.source) return quotaData.source;
            if (window.__dshBalance && typeof window.__dshBalance.get === 'function') {
              return '\u4f59\u989d\u63d2\u4ef6';
            }
            return '\u672a\u914d\u7f6e';
          }
          function quotaText() {
            if (quotaCache && Date.now() < quotaCache.until) return quotaCache.text || '\u6682\u65e0';
            if (quotaLoading) return '\u67e5\u8be2\u4e2d\u2026';
            fetchQuota(false);
            return '\u67e5\u8be2\u4e2d\u2026';
          }

          /* .beauty-bar now lives in normal flex flow inside `row` (order: 3), and `@container`
             queries progressively collapse quota -> speed -> bar -> labels without overlap. */
          bar.style.left = '';
          bar.style.top = '';
          for (const k of bar.children) k.hidden = false;
          return row;
        }

        const closeStatPopovers = (restoreFocus) => {
          for (const item of doc.querySelectorAll('.beauty-stat-item[data-open="1"]')) {
            item.setAttribute('data-open', '0');
            const b = item.querySelector('.beauty-stat');
            if (b) {
              b.setAttribute('aria-expanded', 'false');
              if (restoreFocus) b.focus();
            }
          }
        };
        env.on(
          doc,
          'pointerdown',
          (ev) => {
            if (ev.target && ev.target.closest && ev.target.closest('.beauty-bar')) return;
            closeStatPopovers(false);
          },
          true,
        );
        env.on(
          doc,
          'keydown',
          (ev) => {
            if (ev.key === 'Escape' && doc.querySelector('.beauty-stat-item[data-open="1"]')) {
              closeStatPopovers(true);
            }
          },
          true,
        );

        const EMPTY_CHIPS = [
          { key: 'turns', parts: [{ frac: 0, text: '0/0' }], label: 'turns/steps', rows: [['杞', '0'], ['鎵ц姝ユ暟', '0']] },
          { key: 'speed', parts: [{ frac: 0, text: '0/s' }, { frac: 0, text: '0%' }], label: 'chip', rows: [['鐢熸垚閫熷害', '0 tok/s'], ['缂撳瓨鍛戒腑', '0%']] },
          { key: 'tokens', parts: [{ frac: 0, text: '0' }], label: '鏈細璇?token', rows: [['绱鐢ㄩ噺', '0 tokens']] },
        ];

        function syncMetrics() {
          const probe = (window.__dshBeautifyProbe = window.__dshBeautifyProbe || {});
          const row = layoutRow();

          for (const ghost of doc.querySelectorAll('.beauty-stats')) ghost.remove();
          const keeper = row ? row.querySelector(':scope > .beauty-bar') : null;
          for (const el of doc.querySelectorAll('.beauty-bar')) {
            if (el !== keeper) el.remove();
          }
          for (const pill of doc.querySelectorAll('[data-beauty-stat]')) {
            pill.removeAttribute('data-beauty-stat');
          }
          if (statsUi) {
            statsUi.remove();
            statsUi = null;
          }
          probe.dock = row ? 1 : 0;
        }

        env.dispose(() => {
          if (statsUi) statsUi.remove();
          for (const el of doc.querySelectorAll('.beauty-bar')) el.remove();
          for (const el of doc.querySelectorAll('[data-beauty-flat]')) {
            el.removeAttribute('data-beauty-flat');
          }
          for (const el of doc.querySelectorAll('[data-beauty-row]')) {
            el.removeAttribute('data-beauty-row');
          }
        });

        let metricsRaf = 0;
        const syncSoon = () => {
          if (metricsRaf) return;
          metricsRaf = raf(() => {
            metricsRaf = 0;
            syncMetrics();
          });
        };

        let observedCard = null;
        let deferredCardSync = false;
        const cardRo = typeof ResizeObserver === 'function'
          ? new ResizeObserver(() => {
              if (window.__dshBeautifySwitching) {
                deferredCardSync = true;
                return;
              }
              syncSoon();
            })
          : null;
        env.on(window, 'dsh-beautify-switch-end', () => {
          if (deferredCardSync) {
            deferredCardSync = false;
            syncSoon();
          }
        });
        const ensureCardObserver = () => {
          if (!cardRo) return;
          const card = doc.querySelector('[data-composer-card]');
          if (card && card !== observedCard) {
            if (observedCard) cardRo.unobserve(observedCard);
            observedCard = card;
            cardRo.observe(card);
          }
        };
        env.dispose(() => {
          if (cardRo) cardRo.disconnect();
          observedCard = null;
        });
        env.on(window, 'resize', syncSoon);

        let moTimer = 0;
        const metricsMo = new MutationObserver((records) => {
          const fresh =
            !doc.querySelector('[data-composer-card] .beauty-bar') ||
            !doc.querySelector('[data-composer-card] [data-beauty-row]');
          if (!fresh) {
            let onlyChat = true;
            for (const r of records) {
              const t = r.target;
              if (!t || !t.closest || !t.closest('[data-chat-flow], [data-conversation-scroll]')) {
                onlyChat = false;
                break;
              }
            }
            if (onlyChat) return;
          }
          const touchesComposer =
            fresh ||
            records.some((r) => {
              const t = r.target;
              if (t && t.closest && t.closest('[data-composer-card]')) return true;
              for (const n of r.addedNodes) {
                if (n.nodeType === 1 && n.querySelector && n.querySelector('[data-composer-card]')) return true;
              }
              return false;
            });
          if (touchesComposer) {
            if (moTimer) clearTimeout(moTimer);
            moTimer = 0;
            syncSoon();
            ensureCardObserver();
            return;
          }
          if (moTimer) return;
          moTimer = setTimeout(() => {
            moTimer = 0;
            syncSoon();
            ensureCardObserver();
          }, 400);
        });
        /* No characterData: streamed tokens mutate text constantly, and none of that can move
           the composer row. Structure changes are what matter. */
        metricsMo.observe(doc.body, { childList: true, subtree: true });
        env.dispose(() => {
          if (moTimer) clearTimeout(moTimer);
          metricsMo.disconnect();
          if (metricsRaf) cancelRaf(metricsRaf);
        });
        syncMetrics();
        ensureCardObserver();

        /* Debug readouts are gone for good 鈥?including the ones an earlier build left behind
           and the ones a stale instance may still be re-creating. */
        for (const el of doc.querySelectorAll('.beauty-probe, .beauty-diag, .beauty-chain, .beauty-err')) {
          el.remove();
        }
      },
    };

    /**
     * 04 鈥?reasoning effort as a dragged ladder.
     *
     * The host renders effort as a menu of discrete rows. We keep that menu as the source of
     * truth (it owns the store, the ordering and the labels) and graft a stepped drag bar on
     * top of it: heights climb left to right, the filled prefix is the current level, and
     * releasing on a step clicks the matching row so the host applies it exactly as if it had
     * been clicked.
     *
     * Nothing is intercepted when the menu is not an effort menu, so every other menu in the
     * app keeps its normal behaviour.
     */
