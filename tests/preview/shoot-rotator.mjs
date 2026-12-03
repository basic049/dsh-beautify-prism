/* tests/preview/shoot-rotator.mjs — 用 headless Chrome 驱动加号开关动画，按帧截图 + 打印计算样式。
   验证用：node tools/preview/shoot.mjs → tests/preview/out/*.png */
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, rmSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(here, 'out');
mkdirSync(outDir, { recursive: true });

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9333;
const profile = resolve(here, '.chrome-profile');
rmSync(profile, { recursive: true, force: true });

const page = 'file:///' + resolve(here, 'add-rotator.html').replace(/\\/g, '/');
const chrome = spawn(
  CHROME,
  [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    '--no-first-run',
    '--no-default-browser-check',
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${profile}`,
    page,
  ],
  { stdio: 'ignore' },
);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function firstTarget() {
  for (let i = 0; i < 80; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
      const t = list.find((x) => x.type === 'page' && x.webSocketDebuggerUrl);
      if (t) return t;
    } catch {}
    await sleep(120);
  }
  throw new Error('chrome devtools not reachable');
}

const target = await firstTarget();
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r, { once: true }));

let seq = 0;
const pending = new Map();
ws.addEventListener('message', (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) {
    pending.get(msg.id)(msg);
    pending.delete(msg.id);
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
await send('DOM.enable');
await send('CSS.enable');
await send('Emulation.setDeviceMetricsOverride', {
  width: 260,
  height: 120,
  deviceScaleFactor: 4,
  mobile: false,
});
await sleep(500);

const evaluate = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  const ex = r.result?.exceptionDetails;
  if (ex) throw new Error(JSON.stringify(ex));
  return r.result?.result?.value;
};

const shot = async (name) => {
  const r = await send('Page.captureScreenshot', { format: 'png', fromSurface: true, captureBeyondViewport: false });
  const file = resolve(outDir, `${name}.png`);
  writeFileSync(file, Buffer.from(r.result.data, 'base64'));
  return statSync(file).size;
};

/** headless 里 CDP 的鼠标事件点亮不了 :hover/:active（matches(':active') 恒 false），
    用 CSS.forcePseudoState 强制按下态，验证的仍是同一份 CSS。nodeId 必须现取，否则会失效。 */
const forcePress = async (on) => {
  const root = await send('DOM.getDocument', { depth: 1 });
  const q = await send('DOM.querySelector', { nodeId: root.result.root.nodeId, selector: 'button' });
  await send('CSS.forcePseudoState', {
    nodeId: q.result.nodeId,
    forcedPseudoClasses: on ? ['active'] : [],
  });
};

const log = [];
const record = async (label, name) => {
  const style = await evaluate('__harness.read()');
  const size = await shot(name);
  log.push([label, style, size]);
};

await record('closed', '01-closed');

await evaluate('__harness.set(true), 0');
await sleep(60);
await record('opening@60ms', '02-opening-60ms');
await sleep(120);
await record('opening@180ms', '03-opening-180ms');
await sleep(700);
await record('open settled', '04-open');

await evaluate('__harness.set(false), 0');
await sleep(90);
await record('closing@90ms', '05-closing-90ms');
await sleep(800);
await record('closed again', '06-closed-again');

await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
await evaluate('__harness.set(true), 0');
await sleep(120);
await record('reduced-motion open', '07-reduced-open');
await send('Emulation.setEmulatedMedia', { features: [] });
await evaluate('__harness.set(false), 0');
await sleep(500);

await forcePress(true);
await sleep(150);
await record('pressed', '08-pressed');

await evaluate('__harness.set(true), 0');
await sleep(700);
await forcePress(true);
await sleep(150);
await record('pressed while open', '09-pressed-open');
await forcePress(false);
await sleep(300);
await record('released', '10-released');

console.log('css bytes injected:', await evaluate('__harness.cssLength'));
for (const [label, style, size] of log) {
  console.log(label.padEnd(20), `${size}b`.padEnd(7), JSON.stringify(style));
}

ws.close();
chrome.kill();
process.exit(0);
