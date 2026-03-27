// IndexedDB storage for FileSystemDirectoryHandle
// Note: Browsers allow storing handles in IndexedDB but require re-requesting permission on page load

const DB_NAME = 'file-manager-db';
const STORE_NAME = 'folder-handles';
const DB_VERSION = 1;

export interface StoredFolder {
  id: string;
  name: string;
  handle: FileSystemDirectoryHandle;
  addedAt: number;
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    
    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('name', 'name', { unique: false });
        store.createIndex('addedAt', 'addedAt', { unique: false });
      }
    };
  });
}

export async function saveFolder(handle: FileSystemDirectoryHandle): Promise<StoredFolder> {
  const db = await openDB();
  
  const folder: StoredFolder = {
    id: `folder-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    name: handle.name,
    handle: handle,
    addedAt: Date.now()
  };
  
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.add(folder);
    
    request.onsuccess = () => resolve(folder);
    request.onerror = () => reject(request.error);
  });
}

export async function loadFolders(): Promise<StoredFolder[]> {
  const db = await openDB();
  
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.getAll();
    
    request.onsuccess = () => {
      const folders = request.result as StoredFolder[];
      // Sort by addedAt descending (newest first)
      folders.sort((a, b) => b.addedAt - a.addedAt);
      resolve(folders);
    };
    request.onerror = () => reject(request.error);
  });
}

export async function removeFolder(id: string): Promise<void> {
  const db = await openDB();
  
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.delete(id);
    
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

export async function clearAllFolders(): Promise<void> {
  const db = await openDB();
  
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.clear();
    
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

// Check if we have permission to read the directory
export async function checkPermission(handle: FileSystemDirectoryHandle): Promise<boolean> {
  try {
    const permission = await handle.queryPermission({ mode: 'read' });
    return permission === 'granted';
  } catch {
    return false;
  }
}

// Request permission to read the directory
export async function requestPermission(handle: FileSystemDirectoryHandle): Promise<boolean> {
  try {
    const permission = await handle.requestPermission({ mode: 'read' });
    return permission === 'granted';
  } catch {
    return false;
  }
}
