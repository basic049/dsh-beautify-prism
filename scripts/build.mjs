/**
 * Assemble src/client/**\/*.js into the single classic-script bundle (`client.js`) that dsh loads.
 *
 *   node scripts/build.mjs [--watch]
 */
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const SRC = path.join(root, 'src', 'client');
const OUT = path.join(root, 'client.js');

const ORDER = [
  'core/config.js',
  'core/tokens.js',
  'core/env.js',
  'settings/styles.js',
  'settings/tabs/quota.js',
  'settings/tabs/about.js',
  'settings/page.js',
  'features/theme-scheme.js',
  'features/caret/styles.js',
  'features/caret/geometry.js',
  'features/caret/smooth-caret.js',
  'features/caret/smooth-text.js',
  'features/caret/caret-trail.js',
  'features/shell/styles-surface.js',
  'features/shell/styles-composer.js',
  'features/shell/agy-shell.js',
  'features/prism-lighting.js',
  'features/effort-slider.js',
  'features/add-rotator.js',
  'features/menu-motion.js',
  'features/send-ripple.js',
  'features/omni.js',
  'features/voice-pill.js',
  'features/selection-bar.js',
  'features/chat/perf-boost.js',
  'features/chat/thought-veil.js',
  'features/chat/message-enter.js',
  'features/chat/scroll-fade.js',
  'features/chat/scroll-nav.js',
  'features/chat/workflow-polish.js',
  'features/chat/view-transition.js',
  'features/chat/diff-polish.js',
  'features/chat/code-lineno.js',
  'features/chat/file-preview-first.js',
  'features/chat/file-chips.js',
  'features/sidebar-no-guide.js',
  'features/sidebar-file-nav.js',
  'features/sidebar-compact.js',
  'features/home-hero.js',
  'bootstrap.js',
];

const BANNER = `/**
 * dsh-beautify — browser half.
 *
 * GENERATED FILE. Edit files under src/client/ and run \`node scripts/build.mjs\`.
 */
`;

function build() {
  const parts = ORDER.map((name) => {
    const file = path.join(SRC, name);
    if (!fs.existsSync(file)) throw new Error('missing fragment: ' + name);
    return fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n').replace(/\s*$/, '\n');
  });

  const body = parts.join('\n');
  const out =
    BANNER +
    "window.__ModuleLoader__.load({\n  id: '@basic049/dsh-beautify',\n  factory(require) {\n" +
    body +
    "    return { inject: ['slots'], apply };\n  },\n});\n";

  fs.writeFileSync(OUT, out, 'utf8');
  const lines = out.split('\n').length;
  console.log('client.js  ' + out.length + ' bytes  ' + lines + ' lines');
}

build();

if (process.argv.includes('--watch')) {
  let timer = 0;
  fs.watch(SRC, { recursive: true }, () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      try {
        build();
      } catch (err) {
        console.error(err.message);
      }
    }, 80);
  });
  console.log('watching src/client/ …');
}
