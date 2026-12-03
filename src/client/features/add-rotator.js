/* 42-add-rotator.js — 输入框左侧的「+」点一下转 45° 变成「×」，再点一下转回「+」 */

/**
 * 只有一个状态源：宿主自己写在按钮上的 `aria-expanded`（点 `+` 打开斜杠菜单后为 "true"，
 * 再点一次 / 按 Esc / 点外面都会变回 "false"）。所以这里的旋转不靠 JS 记状态、不靠计时器，
 * 菜单开成什么样，图标就是什么样，永远不会和菜单打架。
 *
 * 动画用的是 CSS 独立变换属性 `rotate` / `scale`，而不是 `transform`：
 *   - 宿主自己没有写过 transform，改成写 `transform` 会和任何 `!important` 规则抢所有权；
 *   - `transform:…!important` 会盖掉 @keyframes 里的同名属性（作者 !important 高于动画），
 *     这正是上一版「按下去有弹性、但从不播放」的原因；
 *   - `rotate` 和 `scale` 是两个独立轨道，旋转回弹和按下缩放可以各自过渡，互不打断。
 */

const addRotator = {
  id: 'add-rotator',
  title: '加号开关动画',
  defaultOn: true,
  setup(env) {
    const OPEN_BTN_SEL = [
      '[data-composer-card] button[aria-haspopup="listbox"][aria-expanded="true"]',
      '[data-composer-card]:has([data-composer-overlay] [data-trigger-menu]) button[aria-haspopup="listbox"]',
      '[data-composer-card]:has([data-composer-overlay] [role="listbox"]) button[aria-haspopup="listbox"]',
    ].join(',\n');

    const OPEN_ACTIVE_SEL = [
      '[data-composer-card] button[aria-haspopup="listbox"][aria-expanded="true"]:active',
      '[data-composer-card]:has([data-composer-overlay] [data-trigger-menu]) button[aria-haspopup="listbox"]:active',
      '[data-composer-card]:has([data-composer-overlay] [role="listbox"]) button[aria-haspopup="listbox"]:active',
    ].join(',\n');

    env.style(
      [
        /* 三个可调旋钮，放在 :root 上，方便别处调试或在 DevTools 里直接改。 */
        ':root {',
        '  --beauty-add-turn: 45deg;',
        '  --beauty-add-spring: cubic-bezier(0.34, 1.38, 0.52, 1);',
        '  --beauty-add-press: cubic-bezier(0.3, 0.7, 0.2, 1);',
        '  --beauty-add-tint: color-mix(in srgb, var(--b-accent, #4f8dff) 12%, transparent);',
        '  --beauty-add-ring: color-mix(in srgb, var(--b-accent, #4f8dff) 30%, transparent);',
        '  --beauty-add-halo: color-mix(in srgb, var(--b-accent, #4f8dff) 14%, transparent);',
        '}',

        /* 静止态：0°，一个安静的圆按钮。 */
        '[data-composer-card] button[aria-haspopup="listbox"] {',
        '  position: relative !important;',
        '  transform-origin: 50% 50% !important;',
        '  rotate: 0deg;',
        '  scale: 1;',
        '  transition:',
        '    rotate 340ms var(--beauty-add-spring),',
        '    scale 220ms cubic-bezier(0.23, 1, 0.32, 1),',
        '    background-color 180ms ease,',
        '    color 180ms ease,',
        '    box-shadow 220ms ease !important;',
        '  will-change: rotate, scale;',
        '  -webkit-tap-highlight-color: transparent;',
        '}',

        '@media (hover: hover) and (pointer: fine) {',
        '  [data-composer-card] button[aria-haspopup="listbox"]:hover:not(:disabled) {',
        '    background-color: color-mix(in srgb, var(--b-accent, #4f8dff) 10%, transparent) !important;',
        '    color: var(--b-accent, #4f8dff) !important;',
        '  }',
        '}',

        '[data-composer-card] button[aria-haspopup="listbox"]:focus-visible {',
        '  outline: 2px solid color-mix(in srgb, var(--b-accent, #4f8dff) 55%, transparent) !important;',
        '  outline-offset: 2px !important;',
        '}',

        /* 打开：+ 顺时针转 45°，正好成了 ×；同时染上强调色，并收一圈细描边（不是实心色块）。 */
        OPEN_BTN_SEL + ' {',
        '  rotate: var(--beauty-add-turn);',
        '  color: var(--b-accent, #4f8dff) !important;',
        '  background-color: var(--beauty-add-tint) !important;',
        '  box-shadow: inset 0 0 0 1px var(--beauty-add-ring), 0 0 0 9px transparent;',
        '  animation:',
        '    beauty-add-jelly 380ms cubic-bezier(0.22, 0.9, 0.24, 1),',
        '    beauty-add-ripple 460ms cubic-bezier(0.22, 0.9, 0.24, 1);',
        '}',

        /* 按下：手按下去的那一下要有回应，但不是装饰性的常驻循环。 */
        '[data-composer-card] button[aria-haspopup="listbox"]:active:not(:disabled) {',
        '  scale: 0.88;',
        '  transition:',
        '    rotate 110ms var(--beauty-add-press),',
        '    scale 110ms var(--beauty-add-press),',
        '    background-color 110ms ease !important;',
        '}',
        OPEN_ACTIVE_SEL + ' {',
        '  rotate: var(--beauty-add-turn);',
        '}',

        /* 打开那一瞬间的「果冻」：先被压一下，弹过头一点，再落回 1。 */
        '@keyframes beauty-add-jelly {',
        '  0% { scale: 0.86; }',
        '  48% { scale: 1.09; }',
        '  76% { scale: 0.98; }',
        '  100% { scale: 1; }',
        '}',

        /* 打开时从圆心散开的一圈波纹（box-shadow 动画，不影响旋转与缩放）。 */
        '@keyframes beauty-add-ripple {',
        '  0% { box-shadow: inset 0 0 0 1px var(--beauty-add-ring), 0 0 0 0 var(--beauty-add-halo); }',
        '  100% { box-shadow: inset 0 0 0 1px var(--beauty-add-ring), 0 0 0 9px transparent; }',
        '}',

        /* 系统开了「减少动态效果」：只保留终态，不做任何过渡。 */
        '@media (prefers-reduced-motion: reduce) {',
        '  [data-composer-card] button[aria-haspopup="listbox"] {',
        '    transition: color 150ms ease, background-color 150ms ease !important;',
        '    animation: none !important;',
        '  }',
        '  ' + OPEN_BTN_SEL.replace(/\n/g, ' ') + ' {',
        '    scale: 1;',
        '    animation: none !important;',
        '  }',
        '}',
      ].join('\n'),
      'beauty-addrot-style',
    );

    /* 宿主在点开 + 后会把焦点移回编辑器，Lexical 触发 onEditorUpdate() 会把 aria-expanded
       重置为 "false"，但菜单依然开着。此时再点一次 ×，宿主会误以为菜单没开而重新打开。
       我们在捕获阶段拦截这次点击，直接派发宿主 MenuView 监听的外部 pointerdown / Escape 来关闭。 */
    env.on(
      document,
      'click',
      (e) => {
        const btn =
          e.target &&
          e.target.closest &&
          e.target.closest('[data-composer-card] button[aria-haspopup="listbox"]');
        if (!btn || btn.disabled) return;
        const card = btn.closest('[data-composer-card]');
        const openMenu =
          card &&
          card.querySelector('[data-composer-overlay] [data-trigger-menu], [data-composer-overlay] [role="listbox"]');
        if (openMenu && btn.getAttribute('aria-expanded') !== 'true') {
          e.preventDefault();
          e.stopImmediatePropagation();
          try {
            document.body.dispatchEvent(
              new PointerEvent('pointerdown', { bubbles: true, cancelable: true, composed: true }),
            );
          } catch (_) {
            document.body.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, cancelable: true }));
          }
          if (openMenu.isConnected) {
            const target = card.querySelector('[contenteditable="true"], textarea') || document;
            target.dispatchEvent(
              new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true, cancelable: true }),
            );
          }
        }
      },
      true,
    );
  },
};
