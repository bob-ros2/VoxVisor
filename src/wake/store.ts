import { t } from '../i18n';
import type { WakeModelData } from './model';
import type { WakeClip, WakeHead } from './trainer';

const DB_NAME = 'voxvisor-wake';
const LEGACY_DB_NAME = 'webhub-wake';
const STORE = 'kv';

function openDb(name = DB_NAME): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error(t('IndexedDB is not available.')));
      return;
    }
    const request = indexedDB.open(name, 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE)) request.result.createObjectStore(STORE);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error(t('IndexedDB could not be opened.')));
  });
}

async function hasLegacyDb(): Promise<boolean> {
  if (typeof indexedDB.databases === 'function') {
    try {
      const databases = await indexedDB.databases();
      return databases.some((db) => db.name === LEGACY_DB_NAME);
    } catch {
      /* fall through to opening the legacy db */
    }
  }
  return true;
}

let migrationPromise: Promise<void> | null = null;

async function migrateLegacyWakeDb(): Promise<void> {
  if (migrationPromise) return migrationPromise;
  migrationPromise = (async () => {
    const newDb = await openDb();
    try {
      const count = await new Promise<number>((resolve, reject) => {
        const tx = newDb.transaction(STORE, 'readonly');
        const request = tx.objectStore(STORE).count();
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error ?? new Error(t('IndexedDB request failed.')));
      });
      if (count > 0) return;
    } finally {
      newDb.close();
    }

    if (!(await hasLegacyDb())) return;
    const legacyDb = await openDb(LEGACY_DB_NAME);
    try {
      const records = await new Promise<{ keys: IDBValidKey[]; values: unknown[] }>((resolve, reject) => {
        const tx = legacyDb.transaction(STORE, 'readonly');
        const store = tx.objectStore(STORE);
        const keysRequest = store.getAllKeys();
        const valuesRequest = store.getAll();
        tx.oncomplete = () => resolve({ keys: keysRequest.result, values: valuesRequest.result });
        tx.onerror = () => reject(tx.error ?? new Error(t('IndexedDB transaction failed.')));
      });
      if (records.keys.length === 0) return;

      const targetDb = await openDb();
      try {
        await new Promise<void>((resolve, reject) => {
          const tx = targetDb.transaction(STORE, 'readwrite');
          const store = tx.objectStore(STORE);
          for (let index = 0; index < records.keys.length; index++) {
            store.put(records.values[index], records.keys[index]);
          }
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error ?? new Error(t('IndexedDB transaction failed.')));
        });
      } finally {
        targetDb.close();
      }
    } finally {
      legacyDb.close();
    }
  })().catch(() => {
    /* legacy data is optional; opening the current store still reports errors */
  });
  return migrationPromise;
}

async function withStore<T>(mode: IDBTransactionMode, fn: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  await migrateLegacyWakeDb();
  const db = await openDb();
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction(STORE, mode);
      const request = fn(tx.objectStore(STORE));
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error ?? new Error(t('IndexedDB request failed.')));
      tx.onerror = () => reject(tx.error ?? new Error(t('IndexedDB transaction failed.')));
    });
  } finally {
    db.close();
  }
}

const clipsKey = (head: WakeHead) => `clips:${head}`;
const modelKey = (head: WakeHead) => `model:${head}`;

export async function loadClips(head: WakeHead): Promise<WakeClip[]> {
  const value = await withStore<WakeClip[] | undefined>('readonly', (store) => store.get(clipsKey(head)));
  return Array.isArray(value) ? value : [];
}

export async function saveClips(head: WakeHead, clips: WakeClip[]): Promise<void> {
  await withStore('readwrite', (store) => store.put(clips, clipsKey(head)));
}

export async function loadModelData(head: WakeHead): Promise<WakeModelData | null> {
  const value = await withStore<WakeModelData | undefined>('readonly', (store) => store.get(modelKey(head)));
  return value && value.version === 1 ? value : null;
}

export async function saveModelData(head: WakeHead, data: WakeModelData): Promise<void> {
  await withStore('readwrite', (store) => store.put(data, modelKey(head)));
}

export async function deleteModelData(head: WakeHead): Promise<void> {
  await withStore('readwrite', (store) => store.delete(modelKey(head)));
}

export async function deleteClips(head: WakeHead): Promise<void> {
  await withStore('readwrite', (store) => store.delete(clipsKey(head)));
}
