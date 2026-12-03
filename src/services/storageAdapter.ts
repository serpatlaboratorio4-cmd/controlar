/**
 * Capa de persistencia desacoplada para SERPAT.
 * Actualmente usa localStorage para conservación inmediata entre recargas,
 * y expone una interfaz unificada lista para conectarse con API REST o Base de Datos.
 */

const STORAGE_PREFIX = 'serpat_ciacm_v2_';

export interface SerpatDatabaseAdapter {
  getItem<T>(key: string, fallback: T): T;
  setItem<T>(key: string, value: T): void;
  removeItem(key: string): void;
  exportAll(): Record<string, unknown>;
  clearAll(): void;
}

export const storageAdapter: SerpatDatabaseAdapter = {
  getItem<T>(key: string, fallback: T): T {
    if (typeof window === 'undefined') return fallback;
    try {
      const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${key}`);
      return raw ? (JSON.parse(raw) as T) : fallback;
    } catch {
      return fallback;
    }
  },

  setItem<T>(key: string, value: T): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(`${STORAGE_PREFIX}${key}`, JSON.stringify(value));
    } catch {
      // Ignore quota errors cleanly
    }
  },

  removeItem(key: string): void {
    if (typeof window === 'undefined') return;
    window.localStorage.removeItem(`${STORAGE_PREFIX}${key}`);
  },

  exportAll(): Record<string, unknown> {
    if (typeof window === 'undefined') return {};
    const out: Record<string, unknown> = {};
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith(STORAGE_PREFIX)) {
        const cleanKey = k.replace(STORAGE_PREFIX, '');
        try {
          out[cleanKey] = JSON.parse(window.localStorage.getItem(k) || 'null');
        } catch {
          out[cleanKey] = window.localStorage.getItem(k);
        }
      }
    }
    return out;
  },

  clearAll(): void {
    if (typeof window === 'undefined') return;
    const keys: string[] = [];
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith(STORAGE_PREFIX)) keys.push(k);
    }
    keys.forEach((k) => window.localStorage.removeItem(k));
  },
};
