// Tiny IndexedDB wrapper: 'mine' holds the learner's recordings, 'teacher' holds the teacher's model voice.
let dbp;
function db() {
  if (!dbp) dbp = new Promise((res, rej) => {
    const r = indexedDB.open('huroufi', 1);
    r.onupgradeneeded = () => { r.result.createObjectStore('mine'); r.result.createObjectStore('teacher'); };
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
  return dbp;
}
function tx(store, mode, fn) {
  return db().then((d) => new Promise((res, rej) => {
    const t = d.transaction(store, mode); const req = fn(t.objectStore(store));
    t.oncomplete = () => res(req && req.result); t.onerror = () => rej(t.error);
  }));
}
export const idbGet = (s, k) => tx(s, 'readonly', (o) => o.get(k));
export const idbSet = (s, k, v) => tx(s, 'readwrite', (o) => o.put(v, k));
export const idbDel = (s, k) => tx(s, 'readwrite', (o) => o.delete(k));
export const idbKeys = (s) => tx(s, 'readonly', (o) => o.getAllKeys());
export const idbClear = (s) => tx(s, 'readwrite', (o) => o.clear());
