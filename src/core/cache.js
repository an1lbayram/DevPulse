import Store from 'electron-store';
import logger from './logger.js';

const CACHE_TTL_MS = 30 * 60 * 1000;

let store;
try {
  store = new Store({ name: 'devpulse-cache' });
} catch (error) {
  logger.warn(`electron-store unavailable, falling back to in-memory cache: ${error.message}`);
  const memoryStore = new Map();
  store = {
    get: (k) => memoryStore.get(k),
    set: (k, v) => memoryStore.set(k, v),
    clear: () => memoryStore.clear()
  };
}

function isValidKey(key) {
  return typeof key === 'string' && key.length > 0;
}

function getCache(key) {
  if (!isValidKey(key)) return null;

  let cached;
  try {
    cached = store.get(key);
  } catch (error) {
    logger.warn(`Cache read failed for key "${key}": ${error.message}`);
    return null;
  }

  if (!cached || typeof cached.timestamp !== 'number') return null;

  if (Date.now() - cached.timestamp > CACHE_TTL_MS) {
    return null;
  }
  return cached.data;
}

function setCache(key, data) {
  if (!isValidKey(key)) {
    logger.warn(`Ignored cache write with invalid key: ${String(key)}`);
    return;
  }

  try {
    store.set(key, {
      data,
      timestamp: Date.now()
    });
  } catch (error) {
    logger.warn(`Cache write failed for key "${key}": ${error.message}`);
  }
}

function clearCache() {
  try {
    store.clear();
  } catch (error) {
    logger.warn(`Cache clear failed: ${error.message}`);
  }
}

export { getCache, setCache, clearCache };
