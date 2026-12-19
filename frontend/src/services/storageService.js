const PREFIX = 'luxe_loom_v1_';

export const storageService = {
  get(key, fallback) {
    try {
      const raw = window.localStorage.getItem(`${PREFIX}${key}`);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      window.localStorage.setItem(`${PREFIX}${key}`, JSON.stringify(value));
    } catch {
      // Ignore storage quota errors in restricted environments
    }
  },
  remove(key) {
    try {
      window.localStorage.removeItem(`${PREFIX}${key}`);
    } catch {
      // Ignore
    }
  },
};
