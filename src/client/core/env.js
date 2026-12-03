/* core/env.js — feature lifecycle & resource bucket */
    function createEnv() {
      const cleanups = [];
      const env = {
        doc: document,
        win: window,
        config: configApi,
        style(cssText, id) {
          const el = document.createElement('style');
          el.setAttribute('data-beautify-owned', '');
          if (id) el.id = id;
          el.textContent = cssText;
          (document.head || document.documentElement).appendChild(el);
          cleanups.push(() => el.remove());
          return el;
        },
        el(tag, props, parent) {
          const node = document.createElement(tag);
          node.setAttribute('data-beautify-owned', '');
          if (props) {
            for (const k of Object.keys(props)) {
              const v = props[k];
              if (k === 'style' && v && typeof v === 'object') Object.assign(node.style, v);
              else if (k === 'text') node.textContent = v;
              else if (k.startsWith('on') && typeof v === 'function') {
                node.addEventListener(k.slice(2), v);
              } else if (v !== null && v !== undefined) node.setAttribute(k, String(v));
            }
          }
          (parent || document.body).appendChild(node);
          cleanups.push(() => node.remove());
          return node;
        },
        on(target, type, fn, opts) {
          target.addEventListener(type, fn, opts);
          cleanups.push(() => target.removeEventListener(type, fn, opts));
        },
        dispose(fn) {
          cleanups.push(fn);
        },
      };
      env.teardown = () => {
        for (let i = cleanups.length - 1; i >= 0; i--) {
          try {
            cleanups[i]();
          } catch (_) {
            /* one feature must never break teardown of the others */
          }
        }
        cleanups.length = 0;
      };
      return env;
    }

    const raf = (fn) => window.requestAnimationFrame(fn);
    const cancelRaf = (h) => window.cancelAnimationFrame(h);
    const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);
    const num = (v) => parseFloat(v) || 0;
    const now = () =>
      window.performance && window.performance.now ? window.performance.now() : Date.now();
