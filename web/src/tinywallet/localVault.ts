import type {Envelope} from './vault';
import type {VaultRow} from './sync';
import {SyncConflict} from './sync';

const DB = 'achiumimi-tinywallet';
const STORE = 'vault';
const KEY = 'local';

function database(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error('IndexedDB upgrade blocked'));
  });
}

export async function readLocalVault(): Promise<VaultRow | null> {
  const db = await database();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readonly');
      const request = tx.objectStore(STORE).get(KEY);
      let row: VaultRow | null = null;
      request.onsuccess = () => { row = request.result ?? null; };
      tx.oncomplete = () => resolve(row);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error ?? new Error('Read aborted'));
    });
  } finally { db.close(); }
}

/** Store only an encrypted envelope and compare the revision in one transaction. */
export async function saveLocalVault(payload: Envelope, revision: number | null): Promise<number> {
  const db = await database();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      const store = tx.objectStore(STORE);
      const request = store.get(KEY);
      let conflict = false, next = 0;
      request.onsuccess = () => {
        const current = request.result as VaultRow | undefined;
        if ((current?.revision ?? null) !== revision) { conflict = true; tx.abort(); return; }
        next = (revision ?? 0) + 1;
        if (!Number.isSafeInteger(next)) { tx.abort(); return; }
        store.put({revision:next, payload}, KEY);
      };
      tx.oncomplete = () => resolve(next);
      tx.onerror = () => reject(tx.error ?? new Error('Local save failed'));
      tx.onabort = () => reject(conflict ? new SyncConflict('Local vault changed in another tab') : tx.error ?? new Error('Local save aborted'));
    });
  } finally { db.close(); }
}

export async function deleteLocalVault(revision:number):Promise<void> {
  const db=await database();
  try {await new Promise<void>((resolve,reject)=>{
    const tx=db.transaction(STORE,'readwrite'),store=tx.objectStore(STORE),request=store.get(KEY);let conflict=false;
    request.onsuccess=()=>{const current=request.result as VaultRow|undefined;if(current?.revision!==revision){conflict=true;tx.abort();return;}store.delete(KEY);};
    tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error??new Error('Local deletion failed'));
    tx.onabort=()=>reject(conflict?new SyncConflict('Local vault changed in another tab'):tx.error??new Error('Local deletion aborted'));
  });} finally {db.close();}
}
