/* features/caret/smooth-caret.js — smooth caret feature */
    const smoothCaret = {
      id: 'smooth-caret',
      title: '平滑光标',
      defaultOn: true,
      setup(env) {
        const doc = env.doc;

        env.style(SMOOTH_CARET_CSS, 'beauty-caret-style');

        /* Any badge left behind by an earlier bundle instance would keep painting over the
           page; clear them before deciding whether this instance shows one at all. */
        for (const stale of doc.querySelectorAll('.beauty-diag, .beauty-probe, .beauty-err')) {
          stale.remove();
        }
        const showDiag = configApi.get('diag', false);
        const caret = env.el('div', { class: 'beauty-caret', 'aria-hidden': 'true' });
        const mirror = env.el('div', { class: 'beauty-mirror' });
        const badge = showDiag ? env.el('div', { class: 'beauty-diag', 'aria-hidden': 'true' }) : null;
        if (badge) doc.body.appendChild(badge);

        let layer = null;
        let host = null;
        let frame = 0;
        let lastTypedAt = 0;
    /* Last placed point, used to tell a typing glide from a jump (paste, click, restore). */
    let lastShot = null;
    let lastInsertAt = 0;
    let lastDeleteAt = 0;
    let compAnchor = null;
        let blinkTimer = 0;
        let composing = false;
        let settleRaf = 0;
        let settleUntil = 0;
        let settling = false;
        let lastSweep = 0;
        let lastBadgeAt = 0;
        let watchdog = 0;
        let resizeObserver = null;
        let editorObserver = null;
        const listeners = [];

        const EDITABLE =
          'textarea, input[type="text"], input[type="search"], input:not([type]), ' +
          '[contenteditable="true"], [contenteditable=""], [contenteditable="plaintext-only"]';
        const isEditable = (n) =>
          !!n &&
          n.nodeType === 1 &&
          n.matches &&
          n.matches(EDITABLE) &&
          !(n.closest && n.closest('.beauty-page-root'));

        /* ---------------------------------------------------------------- measurement ---- */
        const { contentOrigin, metricsFor, rectInField, okRect, blockOf, rectInRich, clipBox } = createCaretGeometry(doc, mirror);
        /* ------------------------------------------------------------------- painting ---- */

        /**
         * Park the caret inside the composer card. The card is the thing that actually moves
         * (sidebar slide, window resize, view swap) — so if the caret is its child, the browser
         * moves it for us and there is nothing left to get out of sync.
         */
        function ensureLayer(field) {
          if (!layer) layer = env.el('div', { class: 'beauty-layer' });
          const card = field.closest('[data-composer-card]');
          const target = card || doc.body;
          if (layer.parentElement !== target) target.appendChild(layer);
          layer.style.position = card ? 'absolute' : 'fixed';
          if (caret.parentElement !== layer) layer.appendChild(caret);
          return target;
        }

        /**
         * Hard self-repair. A second `.beauty-caret` in the document cannot be legitimate: this
         * feature builds exactly one per instance. If one shows up it is a survivor from a
         * previous bundle evaluation still painting itself from a dead layout.
         */
        function sweepGhosts() {
          const t = now();
          if (t - lastSweep < 400) return;
          lastSweep = t;
          const all = doc.querySelectorAll('.beauty-caret');
          if (all.length > 1) {
            for (const n of all) if (n !== caret) n.remove();
          }
        }

        function badgeText(tail) {
          if (!badge) return;
          const n = doc.querySelectorAll('.beauty-caret').length;
          badge.textContent = 'beautify ' + VERSION + ' · carets ' + n + tail;
        }

        function hide(tail) {
          caret.removeAttribute('data-visible');
          caret.removeAttribute('data-blink');
          if (tail) badgeText(' · ' + tail);
          window.dispatchEvent(new CustomEvent(NS + ':caret', { detail: { visible: false } }));
        }

        /**
         * Is this field still a caret-worthy target?
         *
         * `isConnected` alone is not enough: the host swaps views (settings, plugins, a second
         * session) by hiding the conversation panel rather than unmounting it, so the editor
         * stays in the DOM — focused, blinking, and painted at coordinates that no longer mean
         * anything. Visibility and focus have to be checked explicitly.
         */
        function alive(el) {
          if (!el || !el.isConnected) return false;
          if (typeof el.checkVisibility === 'function') {
            const shown = el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true });
            if (!shown) return false;
          }
          const b = el.getBoundingClientRect();
          if (b.width < 2 || b.height < 2) return false;
          const active = doc.activeElement;
          return active === el || (!!active && el.contains(active));
        }

        function place() {
          frame = 0;
          sweepGhosts();
          if (!host) return;
          if (!alive(host)) {
            setHost(null);
            return;
          }

          const m = metricsFor(host);
          const box = host.getBoundingClientRect();
          const origin = contentOrigin(host);
          const isField = host.tagName === 'TEXTAREA' || host.tagName === 'INPUT';
          const rect = isField ? rectInField(host) : rectInRich(host);

          // Unmeasurable 鈫?invisible. Never guess: a guess is exactly the "stuck in the
          // top-left corner" artefact.
          if (!rect) {
            hide('no-rect');
            return;
          }

          // rect describes a line box; put the glyph box in its middle — that is "aligned
          // with the font".
          const lineH = rect.h > 0 ? rect.h : m.lh;
          const caretH = Math.min(m.gh, Math.max(9, Math.round(lineH)));
          let x = Math.max(rect.x, origin.x);
          let y = rect.y + Math.max(0, (lineH - caretH) / 2);

          x = clamp(x, box.left + 1, box.right - 3);
          y = clamp(y, box.top + 1, Math.max(box.top + 1, box.bottom - 1 - caretH));

          // Long text scrolls inside the field; a line scrolled out of view must not paint a
          // blue bar across the toolbar.
          const clip = clipBox(host);
          if (
            y < clip.top - 0.5 ||
            y + caretH > clip.bottom + 0.5 ||
            x < clip.left - 0.5 ||
            x > clip.right + 0.5
          ) {
            hide();
            return;
          }

          // Snap to whole device pixels: a 2px bar on a half pixel smears into a 3px grey edge.
          const dpr = Math.min(4, window.devicePixelRatio || 1);
          const snap = (v) => Math.round(v * dpr) / dpr;
          const sx = snap(x);
          const sy = snap(y);
          const sh = snap(caretH);

          // Are we actually on screen? The host can cover the composer with another view
          // without unmounting it and without blurring the editor. A hit test is the honest
          // question: "who is on top at the caret's own position?"
          const card = host.closest('[data-composer-card]') || host;
          const probe = doc.elementFromPoint(sx + 1, sy + sh / 2);
          if (!probe || !(probe === card || card.contains(probe))) {
            hide('covered');
            return;
          }

          // Switch to layer-local coordinates: the layer is the card's child, so the card's
          // own movement moves the caret with it.
          // Sit the bar *on the boundary* rather than to the right of it. An opaque bar whose
          // left edge is the insertion point eats the left column of the glyph you are about
          // to read; centring it puts half the bar in the gap (where the glyph's own side
          // bearing already is) and half over the character you just typed — which is what
          // real editors do, and it stops the caret from reading as "covering the text".
          const cwNow = clamp(num(env.config.get('caretWidth', 2)), 1, 4);
          const base = ensureLayer(host).getBoundingClientRect();
          const px = snap(sx - base.left - cwNow / 2);
          const py = snap(sy - base.top);

          // A long move is a jump, not a slide: pasting, clicking into another line, or
          // session restore all relocate the caret by hundreds of pixels. Sliding that far on
          // the typing curve looks like the bar is catching up slowly, so distance chooses the
          // duration — short hops keep the 145ms glide, long ones land in ~110ms.
          const prev = lastShot;
          const effectivePrev = !composing && compAnchor && now() - lastInsertAt < 220 ? compAnchor : prev;
          if (effectivePrev === compAnchor) compAnchor = null;
          lastShot = { x: px, y: py };
          const far = prev && (Math.abs(px - prev.x) > 40 || Math.abs(py - prev.y) > 24);
          if (far && !settling) {
            caret.style.transition =
              'transform 110ms cubic-bezier(.25,.7,.3,1), height 110ms cubic-bezier(.25,.7,.3,1)';
            setTimeout(() => {
              if (!settling) caret.style.transition = '';
            }, 130);
          }

          caret.style.transform = 'translate3d(' + px + 'px, ' + py + 'px, 0)';
          caret.style.height = sh + 'px';

          const wasVisible = caret.hasAttribute('data-visible');
          caret.setAttribute('data-visible', '1');

          // Blinking only resumes once the hand stops. place() runs on every keystroke, so the
          // state has to be derived from a timestamp instead of being set unconditionally.
          const idle = Date.now() - lastTypedAt;
          caret.setAttribute('data-blink', composing || idle < 520 ? '0' : '1');

          // Appearing is not a slide: focus should show the caret immediately, not 140ms later.
          if (!wasVisible) {
            caret.style.transition = 'none';
            raf(() => {
              if (!settling) caret.style.transition = '';
            });
          }

          doc.documentElement.style.setProperty('--b-caret-x', sx + 'px');
          doc.documentElement.style.setProperty('--b-caret-y', sy + 'px');
          doc.documentElement.style.setProperty('--b-caret-h', sh + 'px');

          window.dispatchEvent(new CustomEvent(NS + ':caret', {
            detail: {
              x: sx,
              y: sy,
              h: sh,
              visible: true,
              px,
              py,
              prevPx: effectivePrev ? effectivePrev.x : null,
              prevPy: effectivePrev ? effectivePrev.y : null,
              layer,
              host,
              composing,
              recentInsert: !composing && now() - lastInsertAt < 180,
              recentDelete: !composing && now() - lastDeleteAt < 180,
            },
          }));

          if (now() - lastBadgeAt > 250) {
            lastBadgeAt = now();
            badgeText(' · ' + Math.round(sx) + ',' + Math.round(sy) + ' h' + Math.round(sh));
          }
        }

        const schedule = () => {
          if (!frame) frame = raf(place);
        };

        /**
         * Layout does not jump — it settles. Opening the sidebar slides the composer across for
         * ~200ms, so a single re-measure lands on a stale frame.
         *
         * While the shell animates the caret must *track* the layout, not chase it: its own
         * 145ms slide would restart on every re-measure and the bar would trail the composer
         * for as long as the animation runs. During a settle window we run at frame rate with
         * the transition off, then hand the transition back for ordinary typing.
         */
        function settle(ms = 480) {
          settleUntil = Math.max(settleUntil, now() + ms);
          if (!settling) {
            settling = true;
            caret.style.transition = 'none';
          }
          if (!settleRaf) settleRaf = raf(settleTick);
        }

        function endSettle() {
          if (!settling) return;
          settling = false;
          caret.style.transition = '';
        }

        function settleTick() {
          settleRaf = 0;
          if (!host) {
            endSettle();
            return;
          }
          place();
          if (now() < settleUntil) settleRaf = raf(settleTick);
          else endSettle();
        }

        /* ----------------------------------------------------------------- host state ---- */

        function watch(on) {
          if (on && !watchdog) {
            watchdog = window.setInterval(() => {
              if (!host) return;
              if (alive(host)) {
                // Still healthy — but a view swap can cover the composer without any event we
                // listen to, so keep re-validating. place() is the gate that hides the caret
                // when the hit test says we are no longer on top.
                schedule();
                return;
              }
              // The field may have been replaced (route swap re-creates the Lexical editor)
              // without a focusin; adopt the new one instead of just going dark.
              const active = doc.activeElement;
              setHost(isEditable(active) && active !== host ? active : null);
            }, 150);
          } else if (!on && watchdog) {
            window.clearInterval(watchdog);
            watchdog = 0;
          }
        }

        function setHost(next) {
          if (host === next) return;
          if (host) {
            host.classList.remove('beauty-caret-host');
            if (resizeObserver) resizeObserver.unobserve(host);
            if (editorObserver) editorObserver.disconnect();
          }
          host = next;
          if (host) {
            host.classList.add('beauty-caret-host');
            ensureLayer(host);
            if (resizeObserver) resizeObserver.observe(host);
            if (editorObserver) {
              editorObserver.observe(host, { childList: true, subtree: true, characterData: true });
            }
            watch(true);
            place(); // paint in the same task as the focus event, not one frame later
            settle(150);
          } else {
            watch(false);
            hide('idle');
          }
        }

        const syncHost = () => setHost(isEditable(doc.activeElement) ? doc.activeElement : null);

        const onKey = () => {
          lastTypedAt = Date.now();
          if (!composing) {
            caret.setAttribute('data-blink', '0');
            window.clearTimeout(blinkTimer);
            blinkTimer = window.setTimeout(() => {
              if (!composing) caret.setAttribute('data-blink', '1');
            }, 520);
          }
          schedule();
        };

        const bind = (target, type, fn, opts) => {
          target.addEventListener(type, fn, opts);
          listeners.push(() => target.removeEventListener(type, fn, opts));
        };
        const capture = { capture: true, passive: true };

        bind(doc, 'focusin', (e) => {
          if (isEditable(e.target)) setHost(e.target);
        }, capture);
        bind(doc, 'focusout', () => setTimeout(syncHost, 0), capture);
        bind(doc, 'selectionchange', schedule, capture);
        bind(doc, 'input', (e) => {
          const it = e && e.inputType ? e.inputType : '';
          if (!composing && it && it.startsWith('delete')) {
            lastDeleteAt = now();
          } else if (!composing && (!it || it === 'insertText' || it === 'insertCompositionText' || it === 'insertFromComposition')) {
            lastInsertAt = now();
          }
          onKey();
        }, capture);
        bind(doc, 'keyup', onKey, capture);
        bind(doc, 'click', onKey, capture);
        bind(doc, 'scroll', schedule, capture);
        bind(window, 'resize', () => settle(), { passive: true });

        // Losing the window is not a focusout — the caret would sit there blinking while you
        // are in another app. Hide on blur, re-sync on return.
        bind(window, 'blur', () => setHost(null), { passive: true });
        bind(window, 'focus', () => setTimeout(syncHost, 0), { passive: true });
        bind(doc, 'visibilitychange', () => {
          if (doc.hidden) setHost(null);
        }, capture);

        bind(doc, 'compositionstart', () => {
          composing = true;
          compAnchor = lastShot ? { x: lastShot.x, y: lastShot.y } : null;
          caret.setAttribute('data-ime', '1');
        }, capture);
        bind(doc, 'compositionend', () => {
          composing = false;
          lastInsertAt = now();
          caret.removeAttribute('data-ime');
          schedule();
        }, capture);

        /**
         * Which shell animations can actually move the composer?
         *
         * Only the ones on an *ancestor* of the composer card. That distinction matters more
         * than it looks: the shell has transitions everywhere — every button hover, every
         * menu fade, every chevron. Reacting to all of them meant `settle()` was running
         * almost continuously during normal use, and `settle()` turns the caret's slide off.
         * The caret therefore *teleported* whenever the pointer had recently hovered
         * anything — which is exactly what "平滑效果很差" was.
         *
         * The caret itself is excluded too: it animates on every keystroke, and letting it
         * count as a shell animation turned it into a self-feeding loop.
         */
        const shellAnim = (e) => {
          if (!host) return;
          const t = e.target;
          if (!t || t === caret) return;
          const card = host.closest('[data-composer-card]') || host;
          // Must be a *container* of the card, not something inside it.
          if (!t.contains || !t.contains(card)) return;
          settle(700);
        };
        bind(doc, 'transitionrun', shellAnim, { capture: true, passive: true });
        bind(doc, 'transitionstart', shellAnim, { capture: true, passive: true });
        bind(doc, 'animationstart', shellAnim, { capture: true, passive: true });
        bind(doc, 'transitionend', shellAnim, { capture: true, passive: true });
        bind(doc, 'animationend', shellAnim, { capture: true, passive: true });

        // Sidebar / right-bar open+close flip attributes on the shell and then animate the
        // composer sideways — the input can keep its exact width, so a ResizeObserver never
        // fires. Watching the shell attributes is what catches that case.
        if (typeof MutationObserver === 'function' && doc.body) {
          const mo = new MutationObserver(() => {
            if (host) settle(480);
          });
          mo.observe(doc.body, {
            attributes: true,
            subtree: true,
            attributeFilter: [
              'data-sidebar-collapsed',
              'data-sidebar-drawer',
              'data-rightbar-collapsed',
              'data-rightbar-fullscreen',
            ],
          });
          listeners.push(() => mo.disconnect());
        }

        // Editor content is often changed programmatically (send clears the field) without an
        // input or selectionchange event. Watching the subtree is the only way to keep up.
        if (typeof MutationObserver === 'function') {
          editorObserver = new MutationObserver(() => {
            // Content changed: re-measure once. This must NOT go through settle — settle turns
            // the slide off for frame-rate tracking, and typing IS a content change, so every
            // keystroke would turn into a jump.
            if (host) schedule();
          });
        }

        if (typeof ResizeObserver === 'function') {
          let deferredCaretSettle = false;
          resizeObserver = new ResizeObserver(() => {
            if (window.__dshBeautifySwitching) {
              deferredCaretSettle = true;
              return;
            }
            if (host) settle(240);
          });
          const ro = resizeObserver;
          listeners.push(() => ro.disconnect());
          bind(window, 'dsh-beautify-switch-end', () => {
            if (deferredCaretSettle) {
              deferredCaretSettle = false;
              if (host) schedule();
            }
          });
        }

        // Closing the shell panes is also a good moment to re-measure once the drawer finishes.
        bind(doc, 'click', (e) => {
          const t = e.target;
          if (!host || !t || !t.closest) return;
          if (t.closest('[data-sidebar-toggle],[data-sidebar-opener],[data-rightbar-col],[data-shell-leading]')) {
            if (!window.__dshBeautifySwitching) settle(260);
          }
        }, { capture: true, passive: true });

        env.dispose(() => {
          if (frame) {
            cancelRaf(frame);
            frame = 0;
          }
          if (settleRaf) {
            cancelRaf(settleRaf);
            settleRaf = 0;
          }
          window.clearTimeout(blinkTimer);
          watch(false);
          for (const off of listeners) off();
          listeners.length = 0;
          if (host) {
            host.classList.remove('beauty-caret-host');
            host = null;
          }
        });

        syncHost();
      },
    };

    /**
     * 02 — caret trail.
     *
     * A soft glow that follows the smooth caret and only appears while typing: it fades in on
     * key press and out 420ms after the last one. Pure decoration, driven by the caret event
     * above so it never measures the DOM a second time.
     */
