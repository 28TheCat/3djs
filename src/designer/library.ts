import type { Design } from './design';

export type Saved = { name: string; preview: string; design: Design };

export async function library(action: 'list' | 'put' | 'delete', item?: Saved): Promise<Saved[]> {
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('card-studio-designs', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('templates', { keyPath: 'name' });
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
  try {
    return await new Promise<Saved[]>((resolve, reject) => {
      const tx = db.transaction('templates', action === 'list' ? 'readonly' : 'readwrite');
      const store = tx.objectStore('templates');
      if (item && action === 'put') store.put(item);
      if (item && action === 'delete') store.delete(item.name);
      const all = store.getAll();
      tx.oncomplete = () => resolve(all.result);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}
