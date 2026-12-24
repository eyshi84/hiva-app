/**
 * Hiva browser storage adapter.
 *
 * This adapter is intentionally limited to non-sensitive client preferences.
 * Do not store passwords, access tokens, API keys, or private customer data here.
 * It is not a replacement for a server-side database.
 */

const STORAGE_PREFIX = "hiva.";

function getStorage(area = "local") {
  if (typeof window === "undefined") return null;
  try {
    return area === "session" ? window.sessionStorage : window.localStorage;
  } catch {
    return null;
  }
}

function normalizeKey(key) {
  if (typeof key !== "string" || !key.trim()) {
    throw new TypeError("Storage key must be a non-empty string.");
  }
  return key.startsWith(STORAGE_PREFIX) ? key : STORAGE_PREFIX + key;
}

export function readValue(key, options = {}) {
  const storage = getStorage(options.area);
  if (!storage) return options.fallback ?? null;

  try {
    const raw = storage.getItem(normalizeKey(key));
    if (raw === null) return options.fallback ?? null;
    return options.json === false ? raw : JSON.parse(raw);
  } catch {
    return options.fallback ?? null;
  }
}

export function writeValue(key, value, options = {}) {
  const storage = getStorage(options.area);
  if (!storage) return false;

  try {
    const normalized = normalizeKey(key);
    const serialized = options.json === false ? String(value) : JSON.stringify(value);
    storage.setItem(normalized, serialized);
    return true;
  } catch {
    return false;
  }
}

export function removeValue(key, options = {}) {
  const storage = getStorage(options.area);
  if (!storage) return false;

  try {
    storage.removeItem(normalizeKey(key));
    return true;
  } catch {
    return false;
  }
}

export function clearHivaValues(options = {}) {
  const storage = getStorage(options.area);
  if (!storage) return false;

  try {
    const keys = [];
    for (let index = 0; index < storage.length; index += 1) {
      const key = storage.key(index);
      if (key && key.startsWith(STORAGE_PREFIX)) keys.push(key);
    }
    keys.forEach((key) => storage.removeItem(key));
    return true;
  } catch {
    return false;
  }
}
