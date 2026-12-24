const DB_NAME = 'minute-papillon';
const DB_VERSION = 2;
const STORE = 'signatures';
const PHOTOS = 'photos';

function openDb(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    if (typeof indexedDB === 'undefined') {
      resolve(null);
      return;
    }
    let request: IDBOpenDBRequest;
    try {
      request = indexedDB.open(DB_NAME, DB_VERSION);
    } catch {
      resolve(null);
      return;
    }
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
      if (!db.objectStoreNames.contains(PHOTOS)) db.createObjectStore(PHOTOS, { keyPath: 'id' });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => resolve(null);
    request.onblocked = () => resolve(null);
  });
}

export async function readSignature(key: string): Promise<number[] | null> {
  const db = await openDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE, 'readonly');
      const request = tx.objectStore(STORE).get(key);
      request.onsuccess = () => {
        const value = request.result;
        resolve(Array.isArray(value) ? (value as number[]) : null);
      };
      request.onerror = () => resolve(null);
      tx.oncomplete = () => db.close();
    } catch {
      resolve(null);
    }
  });
}

export async function writeSignature(key: string, envelope: number[]): Promise<void> {
  const db = await openDb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put(envelope, key);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export interface StoredProposal {
  id: string;
  mysteryId: string;
  mysteryTitle: string;
  caption: string;
  createdAt: string;
  mime: string;
  width: number;
  height: number;
  blob: Blob;
  status: 'a-envoyer' | 'exportee';
}

function withPhotos<T>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<T>): Promise<T | null> {
  return openDb().then(
    (db) =>
      new Promise<T | null>((resolve) => {
        if (!db) {
          resolve(null);
          return;
        }
        try {
          const tx = db.transaction(PHOTOS, mode);
          const request = run(tx.objectStore(PHOTOS));
          request.onsuccess = () => resolve(request.result as T);
          request.onerror = () => resolve(null);
          tx.oncomplete = () => db.close();
        } catch {
          resolve(null);
        }
      }),
  );
}

export function saveProposal(proposal: StoredProposal): Promise<unknown> {
  return withPhotos('readwrite', (store) => store.put(proposal));
}

export function listProposals(): Promise<StoredProposal[]> {
  return withPhotos<StoredProposal[]>('readonly', (store) => store.getAll()).then((rows) => rows ?? []);
}

export function deleteProposal(id: string): Promise<unknown> {
  return withPhotos('readwrite', (store) => store.delete(id));
}
