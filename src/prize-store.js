// localStorage keeps the slot and collection metadata. Only the original files
// go in IndexedDB, under stable IDs shared by slots and collected prizes.
const database = 'lunaCatch.prizes';
const storeName = 'models';

function checkId(id) {
  if (!(typeof id === 'string' && id.length) && !Number.isFinite(id))
    throw new TypeError('Invalid prize ID');
}

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(database, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(storeName);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function transact(mode, action) {
  const db = await openDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, mode);
      // An individual write can succeed before the commit fails (e.g. quota).
      tx.onabort = () => reject(tx.error || new Error('Prize storage transaction aborted'));
      const request = action(tx.objectStore(storeName));
      tx.oncomplete = () => resolve(request?.result);
    });
  } finally {
    db.close();
  }
}

export async function putPrize(id, blob) {
  checkId(id);
  if (!(blob instanceof Blob)) throw new TypeError('Expected a prize file');
  await transact('readwrite', (store) => store.put(blob, id));
}

export async function getPrize(id) {
  checkId(id);
  return transact('readonly', (store) => store.get(id));
}

export async function deletePrize(id) {
  checkId(id);
  await transact('readwrite', (store) => store.delete(id));
}
