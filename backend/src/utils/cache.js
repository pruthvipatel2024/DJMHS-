/**
 * Lightweight in-memory TTL cache for read-heavy, rarely changing GET endpoints
 * (settings, academic years, departments, announcements, dashboard aggregations).
 */
const store = new Map();

const getCache = (key) => {
  const entry = store.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    store.delete(key);
    return null;
  }
  return entry.value;
};

const setCache = (key, value, ttlMs = 30 * 1000) => {
  store.set(key, {
    value,
    expiresAt: Date.now() + ttlMs,
  });
};

const delCache = (key) => {
  store.delete(key);
};

const invalidatePrefix = (prefix) => {
  for (const key of store.keys()) {
    if (key.startsWith(prefix)) {
      store.delete(key);
    }
  }
};

const clearAllCache = () => {
  store.clear();
};

module.exports = {
  getCache,
  setCache,
  delCache,
  invalidatePrefix,
  clearAllCache,
};
