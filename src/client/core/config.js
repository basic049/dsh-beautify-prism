/* core/config.js — config store, ghost sweep, shared helpers */
    /* =====================================================================================
     * 0. CORE
     * =================================================================================== */
    const NS = 'dsh-beautify';
    const VERSION = '0.13.0-beta.1';
    const CONFIG_KEY = NS + ':config';

    /* Every feature talks to the same document; one binding up here means a feature can never
       die from referencing a name that only some other setup happened to declare. */
    const doc = document;

    /**
     * Ghost sweep, before anything else.
     *
     * The client loader hot-swaps a bundle by evaluating it again. Whether the previous
     * instance is torn down first is not guaranteed, and a survivor keeps its own intervals
     * alive — it re-paints its caret at coordinates from a layout that no longer exists.
     * The result is two carets: one correct, one frozen mid-sentence forever.
     *
     * So: give the old instance a chance to unmount itself, then delete every node it built.
     */
    const purgeGhosts = () => {
      try {
        if (typeof window.__dshBeautifyDispose === 'function') window.__dshBeautifyDispose();
      } catch (_) {
        /* a broken old instance must not stop the new one */
      }
      window.__dshBeautifyDispose = null;
      try {
        window.document.querySelectorAll('[data-beautify-owned]').forEach((n) => n.remove());
      } catch (_) {
        /* no document yet */
      }
    };
    purgeGhosts();

    const readConfig = () => {
      try {
        const raw = window.localStorage.getItem(CONFIG_KEY);
        return raw ? JSON.parse(raw) : {};
      } catch (_) {
        return {};
      }
    };
    const writeConfig = (next) => {
      try {
        window.localStorage.setItem(CONFIG_KEY, JSON.stringify(next));
      } catch (_) {
        /* private mode / quota — keep the in-memory value */
      }
    };

    let config = readConfig();

    /**
     * Page open state lives at module scope so it survives a feature remount (which happens
     * on every config change): dragging a slider rebuilds the HUD, and the page must not
     * snap shut in the middle of it.
     */
    let beautyPageOpen = false;

    const configApi = {
      get: (key, fallback) => (config[key] === undefined ? fallback : config[key]),
      set(key, value) {
        config = { ...config, [key]: value };
        writeConfig(config);
        window.dispatchEvent(new CustomEvent(NS + ':reload', { detail: { key, value } }));
        return config;
      },
      toggle(id, defaultOn) {
        return configApi.set(id, !configApi.enabled(id, defaultOn));
      },
      enabled(id, defaultOn) {
        const v = config[id];
        return typeof v === 'boolean' ? v : defaultOn !== false;
      },
      reset() {
        config = {};
        writeConfig(config);
        window.dispatchEvent(new CustomEvent(NS + ':reload', { detail: {} }));
      },
      all: () => ({ ...config }),
    };

    const prefersReducedMotion = () =>
      !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    /**
     * Two token layers, both written to :root as CSS variables so features never hardcode
     * timings or colours (that is what breaks when light/dark themes swap):
     *   motion  — --b-dur-*, --b-ease-*, --b-glow
     *   palette — --b-accent, --b-caret, --b-accent-soft, --b-halo
     */
