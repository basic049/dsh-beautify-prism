import { loadConfig, readEnvFile } from './config.js';

const CACHE_TTL_MS = 60_000;
let balanceCache = null;

export function clearBalanceCache() {
  balanceCache = null;
}

function getPricingWindow() {
  const now = new Date();
  const utc8Ms = now.getTime() + 8 * 3600 * 1000;
  const d = new Date(utc8Ms);
  const mins = d.getUTCHours() * 60 + d.getUTCMinutes();
  const offPeakStart = 30; // 00:30 UTC+8
  const offPeakEnd = 8 * 60 + 30; // 08:30 UTC+8
  const isOffPeak = mins >= offPeakStart && mins < offPeakEnd;
  const remainMins = isOffPeak
    ? offPeakEnd - mins
    : mins < offPeakStart
      ? offPeakStart - mins
      : 24 * 60 - mins + offPeakStart;
  const h = Math.floor(remainMins / 60);
  const m = remainMins % 60;
  const nextIn = (h > 0 ? h + 'h ' : '') + m + 'm';
  return {
    period: isOffPeak ? 'off-peak' : 'peak',
    label: isOffPeak ? '错峰优惠' : '标准时段',
    nextIn,
  };
}

async function fetchDeepSeekBalance(apiKey) {
  const res = await fetch('https://api.deepseek.com/user/balance', {
    headers: { Authorization: 'Bearer ' + apiKey, Accept: 'application/json' },
    signal: AbortSignal.timeout(4500),
  });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const data = await res.json();
  const infos = Array.isArray(data?.balance_infos) ? data.balance_infos : [];
  const primary = infos.find((x) => x.currency === 'CNY') || infos[0] || {};
  return {
    ok: true,
    configured: true,
    source: 'DeepSeek 官方',
    currency: primary.currency === 'USD' ? '$' : '¥',
    total: Number(primary.total_balance ?? 0),
    granted: Number(primary.granted_balance ?? 0),
    toppedUp: Number(primary.topped_up_balance ?? 0),
    used: null,
    limit: null,
    isAvailable: data?.is_available !== false,
    error: null,
  };
}

async function fetchOpenAIBalance(baseUrl, apiKey) {
  const headers = { Authorization: 'Bearer ' + apiKey, Accept: 'application/json' };
  try {
    const r = await fetch(baseUrl + '/user/balance', {
      headers,
      signal: AbortSignal.timeout(3500),
    });
    if (r.ok) {
      const data = await r.json();
      if (Array.isArray(data?.balance_infos) && data.balance_infos.length) {
        const primary = data.balance_infos[0];
        return {
          ok: true,
          configured: true,
          source: '自定义接口',
          currency: primary.currency === 'USD' ? '$' : '¥',
          total: Number(primary.total_balance ?? 0),
          granted: Number(primary.granted_balance ?? 0),
          toppedUp: Number(primary.topped_up_balance ?? 0),
          used: null,
          limit: null,
          isAvailable: data?.is_available !== false,
          error: null,
        };
      }
    }
  } catch {}

  const subRes = await fetch(baseUrl + '/dashboard/billing/subscription', {
    headers,
    signal: AbortSignal.timeout(4500),
  });
  if (!subRes.ok) throw new Error('HTTP ' + subRes.status);
  const sub = await subRes.json();
  const limit = Number(sub?.hard_limit_usd ?? sub?.system_hard_limit_usd ?? 0);
  let used = null;
  try {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10);
    const end = new Date(now.getTime() + 86400_000).toISOString().slice(0, 10);
    const useRes = await fetch(
      `${baseUrl}/dashboard/billing/usage?start_date=${start}&end_date=${end}`,
      { headers, signal: AbortSignal.timeout(4500) },
    );
    if (useRes.ok) {
      const u = await useRes.json();
      if (typeof u?.total_usage === 'number') used = u.total_usage / 100;
    }
  } catch {}
  const total = used !== null ? Math.max(0, limit - used) : limit;
  return {
    ok: true,
    configured: true,
    source: 'OpenAI 兼容接口',
    currency: '$',
    total,
    granted: null,
    toppedUp: null,
    used,
    limit,
    isAvailable: total > 0,
    error: null,
  };
}

export async function resolveBalance(force = false) {
  if (!force && balanceCache && Date.now() < balanceCache.until) {
    return { ...balanceCache.data, pricing: getPricingWindow() };
  }
  const cfg = loadConfig();
  const envFile = readEnvFile();
  const dsKey =
    (cfg.mode === 'deepseek' || cfg.mode === 'auto' ? cfg.apiKey : '') ||
    process.env.DEEPSEEK_API_KEY ||
    envFile.DEEPSEEK_API_KEY ||
    '';

  const pricing = getPricingWindow();
  let result = {
    ok: true,
    configured: false,
    source: '未配置',
    currency: '¥',
    total: null,
    granted: null,
    toppedUp: null,
    used: null,
    limit: null,
    isAvailable: null,
    pricing,
    updatedAt: Date.now(),
    error: null,
  };

  try {
    if ((cfg.mode === 'deepseek' || (cfg.mode === 'auto' && !cfg.baseUrl)) && dsKey) {
      result = { ...(await fetchDeepSeekBalance(dsKey)), pricing, updatedAt: Date.now() };
    } else if ((cfg.mode === 'openai' || cfg.mode === 'auto') && cfg.baseUrl && cfg.apiKey) {
      result = { ...(await fetchOpenAIBalance(cfg.baseUrl, cfg.apiKey)), pricing, updatedAt: Date.now() };
    } else if (cfg.mode === 'deepseek' && !dsKey) {
      result.error = '未配置 DeepSeek API Key';
    } else if (cfg.mode === 'openai' && (!cfg.baseUrl || !cfg.apiKey)) {
      result.error = '请填写接口 Base URL 与 API Key';
    }
  } catch (err) {
    result.ok = false;
    result.configured = true;
    result.source = cfg.mode === 'openai' ? 'OpenAI 兼容接口' : 'DeepSeek 官方';
    result.error = err && err.message ? err.message : String(err);
  }

  balanceCache = { data: result, until: Date.now() + CACHE_TTL_MS };
  return result;
}
