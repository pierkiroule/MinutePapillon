const DB_NAME = 'minute-papillon';
const DB_VERSION = 1;
const STORE = 'signatures';
function openDb() {
    return new Promise((resolve) => {
        if (typeof indexedDB === 'undefined') {
            resolve(null);
            return;
        }
        let request;
        try {
            request = indexedDB.open(DB_NAME, DB_VERSION);
        }
        catch {
            resolve(null);
            return;
        }
        request.onupgradeneeded = () => {
            const db = request.result;
            if (!db.objectStoreNames.contains(STORE))
                db.createObjectStore(STORE);
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => resolve(null);
        request.onblocked = () => resolve(null);
    });
}
export async function readSignature(key) {
    const db = await openDb();
    if (!db)
        return null;
    return new Promise((resolve) => {
        try {
            const tx = db.transaction(STORE, 'readonly');
            const request = tx.objectStore(STORE).get(key);
            request.onsuccess = () => {
                const value = request.result;
                resolve(Array.isArray(value) ? value : null);
            };
            request.onerror = () => resolve(null);
            tx.oncomplete = () => db.close();
        }
        catch {
            resolve(null);
        }
    });
}
export async function writeSignature(key, envelope) {
    const db = await openDb();
    if (!db)
        return;
    return new Promise((resolve) => {
        try {
            const tx = db.transaction(STORE, 'readwrite');
            tx.objectStore(STORE).put(envelope, key);
            tx.oncomplete = () => {
                db.close();
                resolve();
            };
            tx.onerror = () => resolve();
        }
        catch {
            resolve();
        }
    });
}
