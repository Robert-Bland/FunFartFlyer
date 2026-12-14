/**
 * Saves face photos on this device using IndexedDB, the browser's built-in
 * database. (localStorage is too small for images.) Nothing here ever sends
 * anything over the network.
 */

export interface FaceRecord {
  id: string;
  name: string;
  createdAt: number;
  /** The 256x256 JPEG. */
  image: Blob;
}

const DB_NAME = 'fun-fart-flyer';
const DB_VERSION = 1;
const STORE = 'faces';

let dbPromise: Promise<IDBDatabase> | null = null;

/** Opens (and on first use, creates) the database. */
function openDb(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') {
        reject(new Error('This browser cannot save faces.'));
        return;
      }
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        request.result.createObjectStore(STORE, { keyPath: 'id' });
      };
      request.onsuccess = () => {
        const db = request.result;
        // iPhones can drop the database connection while the app is in the
        // background. Forget it when that happens, so the next call reconnects
        // instead of failing until the page is reloaded.
        const forget = (): void => {
          dbPromise = null;
        };
        db.onclose = forget;
        db.onversionchange = () => {
          db.close();
          forget();
        };
        resolve(db);
      };
      request.onerror = () => reject(request.error ?? new Error('Could not open face storage.'));
    });
    // If opening failed, let the next call try again instead of failing forever.
    dbPromise.catch(() => {
      dbPromise = null;
    });
  }
  return dbPromise;
}

/** Runs one request in a transaction and waits for it to finish. */
async function run<T>(mode: IDBTransactionMode, work: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  let db = await openDb();
  let transaction: IDBTransaction;
  try {
    transaction = db.transaction(STORE, mode);
  } catch {
    // The connection went stale without telling us: reconnect once and retry.
    dbPromise = null;
    db = await openDb();
    transaction = db.transaction(STORE, mode);
  }
  return new Promise((resolve, reject) => {
    const request = work(transaction.objectStore(STORE));
    // Wait for the whole transaction, so a save is really written before we say so.
    transaction.oncomplete = () => resolve(request.result);
    transaction.onerror = () => reject(transaction.error ?? new Error('Face storage failed.'));
    transaction.onabort = () => reject(transaction.error ?? new Error('Face storage was interrupted.'));
  });
}

/** All saved faces, oldest first. */
export async function listFaces(): Promise<FaceRecord[]> {
  const faces = await run<FaceRecord[]>('readonly', (store) => store.getAll() as IDBRequest<FaceRecord[]>);
  return faces.sort((a, b) => a.createdAt - b.createdAt);
}

export async function getFace(id: string): Promise<FaceRecord | undefined> {
  return run<FaceRecord | undefined>('readonly', (store) => store.get(id) as IDBRequest<FaceRecord | undefined>);
}

export async function saveFace(face: FaceRecord): Promise<void> {
  await run('readwrite', (store) => store.put(face));
  void askToKeepStorage();
}

export async function deleteFace(id: string): Promise<void> {
  await run('readwrite', (store) => store.delete(id));
}

/** A new unique id for a face. */
export function newFaceId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `face-${Date.now()}-${Math.floor(Math.random() * 1e9)}`;
}

/**
 * Asks the browser not to clear our saved data when the device is low on
 * space. The browser may say no (Safari often does for websites that aren't
 * installed to the home screen), which is why the faces screen also suggests
 * installing.
 */
export async function askToKeepStorage(): Promise<boolean> {
  try {
    if (navigator.storage?.persist) return await navigator.storage.persist();
  } catch {
    // Not supported: nothing more we can do.
  }
  return false;
}
