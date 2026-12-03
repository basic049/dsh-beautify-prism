/* tests/preview/shoot-menu.mjs — 验证 menu-motion 挂载、入场动画与退场幽灵。 */
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(here, 'out');
mkdirSync(outDir, { recursive: true });

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9335;
const profile = resolve(here, '.chrome-profile-menu');
rmSync(profile, { recursive: true, force: true });

const page = 'file:///' + resolve(here, 'menu-motion.html').replace(/\\/g, '/');
const chrome = spawn(
  CHROME,
  ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, page],
  { stdio: 'ignore' },
);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let target;
for (let i = 0; i < 80; i++) {
  try {
    const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
    target = list.find((x) => x.type === 'page' && x.webSocketDebuggerUrl);
    if (target) break;
  } catch {}
  await sleep(120);
}
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r, { once: true }));
let seq = 0;
const pending = new Map();
ws.addEventListener('message', (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) {
    pending.get(m.id)(m);
    pending.delete(m.id);
  }
});
const send = (method, params = {}) =>
  new Promise((res) => {
    const id = ++seq;
    pending.set(id, res);
    ws.send(JSON.stringify({ id, method, params }));
  });

await send('Page.enable');
await send('Runtime.enable');
await send('Log.enable');
const exceptions = [];
ws.addEventListener('message', (ev) => {
  const m = JSON.parse(ev.data);
  if (m.method === 'Runtime.exceptionThrown') {
    const d = m.params.exceptionDetails;
    exceptions.push(`${d.text} ${d.exception?.description || ''} @${d.url || ''}:${d.lineNumber}`);
  }
  if (m.method === 'Log.entryAdded') exceptions.push('log: ' + m.params.entry.text.slice(0, 400));
});
await send('Emulation.setDeviceMetricsOverride', { width: 420, height: 300, deviceScaleFactor: 3, mobile: false });
await sleep(500);

const ev = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails));
  return r.result?.result?.value;
};
const shot = async (name) => {
  const r = await send('Page.captureScreenshot', { format: 'png', fromSurface: true });
  writeFileSync(resolve(outDir, `${name}.png`), Buffer.from(r.result.data, 'base64'));
};

console.log('css bytes:', await ev('__menu.css'));
console.log('errors:', JSON.stringify(await ev('__menu.errors')));

await ev('__menu.open(), 0');
await sleep(80);
console.log('open @80ms', JSON.stringify(await ev('__menu.state()')));
await shot('m01-open-80ms');
await sleep(600);
console.log('open settled', JSON.stringify(await ev('__menu.state()')));
await shot('m02-open-settled');

await ev('__menu.close(), 0');
await sleep(100);
console.log('closed @100ms', JSON.stringify(await ev('__menu.state()')));
await shot('m03-closed-100ms');
await sleep(500);
console.log('closed settled', JSON.stringify(await ev('__menu.state()')));
await shot('m04-closed-settled');
console.log('exceptions:', JSON.stringify(exceptions, null, 2));

ws.close();
chrome.kill();
process.exit(0);
