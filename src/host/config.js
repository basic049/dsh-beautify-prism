import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const DSH_DIR = path.join(os.homedir(), '.dsh');
export const CONFIG_FILE = path.join(DSH_DIR, 'dsh-beautify-quota.json');
export const ENV_FILE = path.join(DSH_DIR, '.env');

function readJsonSafe(file) {
  try {
    if (!fs.existsSync(file)) return null;
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
}

export function readEnvFile() {
  const out = {};
  try {
    if (!fs.existsSync(ENV_FILE)) return out;
    const lines = fs.readFileSync(ENV_FILE, 'utf8').split(/\r?\n/);
    for (const raw of lines) {
      const line = raw.trim();
      if (!line || line.startsWith('#')) continue;
      const eq = line.indexOf('=');
      if (eq <= 0) continue;
      const k = line.slice(0, eq).trim();
      let v = line.slice(eq + 1).trim();
      if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
        v = v.slice(1, -1);
      }
      out[k] = v;
    }
  } catch {}
  return out;
}

export function maskKey(key) {
  if (!key || typeof key !== 'string') return '';
  if (key.length <= 8) return '****';
  return key.slice(0, 3) + '****' + key.slice(-4);
}

export function loadConfig() {
  const saved = readJsonSafe(CONFIG_FILE) || {};
  return {
    mode: ['auto', 'deepseek', 'openai'].includes(saved.mode) ? saved.mode : 'auto',
    baseUrl: typeof saved.baseUrl === 'string' ? saved.baseUrl.trim().replace(/\/+$/, '') : '',
    apiKey: typeof saved.apiKey === 'string' ? saved.apiKey.trim() : '',
  };
}

export function saveConfig(next) {
  try {
    fs.mkdirSync(DSH_DIR, { recursive: true });
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(next, null, 2), 'utf8');
    return true;
  } catch {
    return false;
  }
}
