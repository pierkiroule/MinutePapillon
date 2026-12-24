/** Repli en mémoire : navigation privée, quota plein, stockage désactivé. */
export function createMemoryStore() {
    const map = new Map();
    return {
        get: (key) => map.get(key) ?? null,
        set: (key, value) => void map.set(key, value),
        remove: (key) => void map.delete(key),
        keys: () => [...map.keys()],
    };
}
function probeLocalStorage() {
    try {
        const storage = globalThis.localStorage;
        if (!storage)
            return null;
        const probe = '__mp_probe__';
        storage.setItem(probe, '1');
        storage.removeItem(probe);
        return {
            get: (key) => storage.getItem(key),
            set: (key, value) => storage.setItem(key, value),
            remove: (key) => storage.removeItem(key),
            keys: () => {
                const keys = [];
                for (let i = 0; i < storage.length; i += 1) {
                    const key = storage.key(i);
                    if (key)
                        keys.push(key);
                }
                return keys;
            },
        };
    }
    catch {
        return null;
    }
}
export const localStore = probeLocalStorage() ?? createMemoryStore();
export function readJson(store, key, fallback) {
    const raw = store.get(key);
    if (!raw)
        return fallback;
    try {
        return JSON.parse(raw);
    }
    catch {
        return fallback;
    }
}
export function writeJson(store, key, value) {
    try {
        store.set(key, JSON.stringify(value));
    }
    catch {
        /* quota atteint : on continue sans persister */
    }
}
