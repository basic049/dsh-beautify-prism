/* features/caret/caret-trail.js — trailing glow behind the caret */
    const caretTrail = {
      id: 'caret-trail',
      title: '光标拖尾',
      /* Off by default: the blurred halo reads as a stray blue dot hanging below the bar,
         which is not what a caret should look like. Kept as an opt-in for anyone who wants it. */
      defaultOn: false,
      setup(env) {
        env.style(
          [
            '.beauty-trail {',
            '  position: fixed; top: 0; left: 0; width: 18px; height: 18px; margin: -9px 0 0 -9px;',
            '  border-radius: 50%; pointer-events: none; z-index: 2147482999; opacity: 0;',
            '  background: radial-gradient(circle, var(--b-halo, rgba(79,141,255,.24)) 0%, transparent 70%);',
            '  transform: translate3d(-40px, -40px, 0) scale(.6);',
            '  transition: opacity calc(var(--b-dur-fade, 140ms) * 2) var(--b-ease, ease-out),',
            '              transform 90ms linear;',
            '}',
            '.beauty-trail[data-visible="1"] { opacity: calc(.45 + .55 * var(--b-glow, .6)); }',
          ].join('\n'),
          'beauty-trail-style',
        );

        const dot = env.el('div', { class: 'beauty-trail', 'aria-hidden': 'true' });
        let idleTimer = 0;

        env.on(window, NS + ':caret', (e) => {
          const d = e.detail || {};
          if (!d.visible) {
            dot.removeAttribute('data-visible');
            window.clearTimeout(idleTimer);
            return;
          }
          const h = d.h || 16;
          // Sit at the foot of the caret so it reads as a glow under the glyphs.
          dot.style.transform =
            'translate3d(' + Math.round(d.x + 1) + 'px, ' + Math.round(d.y + h) + 'px, 0) scale(1)';
          dot.setAttribute('data-visible', '1');
          window.clearTimeout(idleTimer);
          idleTimer = window.setTimeout(() => dot.removeAttribute('data-visible'), 420);
        });

        env.dispose(() => window.clearTimeout(idleTimer));
      },
    };

    /**
     * 03 — agy shell.
     *
     * The first layer of the agy (Antigravity) look: the composer as a piece of glass, a blue
     * wash at the top of the sidebar, a rounded centre column.
     *
     * Deliberately colour-and-radius only. Nothing here changes a box size, a padding or a
     * font metric, so enabling it cannot move a single glyph — which also means it cannot
     * break the smooth caret's alignment.
     *
     * Everything is written against host design tokens (`--dsw-*`) plus one local variable
     * block, so light and dark themes both stay correct without a second rule set.
     */
