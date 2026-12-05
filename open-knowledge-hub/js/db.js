const DB_NAME = 'open-knowledge-hub';
const DB_VERSION = 1;
export const STORES = ['favorites', 'resources', 'collections', 'projects', 'assets', 'reports'];

let dbPromise = null;

function openDatabase() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (!globalThis.indexedDB) {
      reject(new Error('IndexedDB nie jest dostępne w tej przeglądarce.'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      STORES.forEach((store) => {
        if (!db.objectStoreNames.contains(store)) db.createObjectStore(store, { keyPath: 'id' });
      });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Nie udało się otworzyć IndexedDB.'));
  });
  return dbPromise;
}

async function transaction(storeName, mode, operation) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, mode);
    const store = tx.objectStore(storeName);
    let result;
    try {
      result = operation(store);
    } catch (error) {
      tx.abort();
      reject(error);
      return;
    }
    tx.oncomplete = () => resolve(result?.result ?? result);
    tx.onerror = () => reject(tx.error || new Error('Błąd transakcji IndexedDB.'));
    tx.onabort = () => reject(tx.error || new Error('Transakcja została przerwana.'));
  });
}

export const db = {
  async getAll(storeName) {
    if (!STORES.includes(storeName)) throw new Error('Nieznany magazyn danych.');
    return transaction(storeName, 'readonly', (store) => store.getAll());
  },
  async get(storeName, id) {
    return transaction(storeName, 'readonly', (store) => store.get(id));
  },
  async put(storeName, value) {
    return transaction(storeName, 'readwrite', (store) => store.put(value));
  },
  async putMany(storeName, values) {
    return transaction(storeName, 'readwrite', (store) => values.forEach((value) => store.put(value)));
  },
  async remove(storeName, id) {
    return transaction(storeName, 'readwrite', (store) => store.delete(id));
  },
  async clear(storeName) {
    return transaction(storeName, 'readwrite', (store) => store.clear());
  }
};
