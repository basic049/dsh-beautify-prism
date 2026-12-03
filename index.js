/**
 * Host half of dsh-beautify.
 *
 * Mounts non-blocking HTTP routes on `webServer` for secure server-side quota/balance
 * querying (keys stay on disk in ~/.dsh/dsh-beautify-quota.json or ~/.dsh/.env and
 * are never exposed to the browser) plus UTC+8 DeepSeek peak/off-peak pricing windows.
 */
import { loadConfig, saveConfig, maskKey } from './src/host/config.js';
import { resolveBalance, clearBalanceCache } from './src/host/balance.js';

function sendJson(res, status, payload) {
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
  });
  res.end(JSON.stringify(payload));
}

function readBody(req) {
  return new Promise((resolve) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size < 64_000) chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'));
      } catch {
        resolve({});
      }
    });
    req.on('error', () => resolve({}));
  });
}

export function apply(ctx) {
  if (!ctx || typeof ctx.inject !== 'function') return;
  try {
    ctx.inject(['webServer'], (scoped) => {
      const server = scoped.webServer;
      if (!server || typeof server.register !== 'function') return;

      scoped.effect(
        () =>
          server.register({
            kind: 'exact',
            path: '/api/dsh-beautify/balance',
            handler: async (req, res) => {
              try {
                const url = new URL(req.url || '/', 'http://127.0.0.1');
                const force = url.searchParams.get('force') === '1';
                const data = await resolveBalance(force);
                sendJson(res, 200, data);
              } catch (err) {
                sendJson(res, 500, { ok: false, error: err?.message || 'internal error' });
              }
            },
          }),
        'dsh-beautify: balance route',
      );

      scoped.effect(
        () =>
          server.register({
            kind: 'exact',
            path: '/api/dsh-beautify/balance-config',
            handler: async (req, res) => {
              try {
                if (req.method === 'POST') {
                  const body = await readBody(req);
                  const cur = loadConfig();
                  const next = {
                    mode: ['auto', 'deepseek', 'openai'].includes(body.mode) ? body.mode : cur.mode,
                    baseUrl:
                      typeof body.baseUrl === 'string'
                        ? body.baseUrl.trim().replace(/\/+$/, '')
                        : cur.baseUrl,
                    apiKey: body.clearKey
                      ? ''
                      : typeof body.apiKey === 'string' && body.apiKey.trim()
                        ? body.apiKey.trim()
                        : cur.apiKey,
                  };
                  saveConfig(next);
                  clearBalanceCache();
                  return sendJson(res, 200, {
                    ok: true,
                    mode: next.mode,
                    baseUrl: next.baseUrl,
                    hasKey: !!next.apiKey,
                    keyMask: maskKey(next.apiKey),
                  });
                }
                const cur = loadConfig();
                return sendJson(res, 200, {
                  ok: true,
                  mode: cur.mode,
                  baseUrl: cur.baseUrl,
                  hasKey: !!cur.apiKey,
                  keyMask: maskKey(cur.apiKey),
                });
              } catch (err) {
                sendJson(res, 500, { ok: false, error: err?.message || 'internal error' });
              }
            },
          }),
        'dsh-beautify: balance-config route',
      );
    });
  } catch {}
}
