// IndexedDB storage for music folder handles

const DB_NAME = 'loyalmusic-db';
const STORE_NAME = 'music-folders';
const DB_VERSION = 1;

export interface StoredMusicFolder {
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

export async function saveMusicFolder(handle: FileSystemDirectoryHandle): Promise<StoredMusicFolder> {
  const db = await openDB();
  
  const folder: StoredMusicFolder = {
    id: `music-folder-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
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

export async function loadMusicFolders(): Promise<StoredMusicFolder[]> {
  const db = await openDB();
  
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.getAll();
    
    request.onsuccess = () => {
      const folders = request.result as StoredMusicFolder[];
      folders.sort((a, b) => b.addedAt - a.addedAt);
      resolve(folders);
    };
    request.onerror = () => reject(request.error);
  });
}

export async function removeMusicFolder(id: string): Promise<void> {
  const db = await openDB();
  
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.delete(id);
    
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

export async function clearAllMusicFolders(): Promise<void> {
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
export async function checkMusicPermission(handle: FileSystemDirectoryHandle): Promise<boolean> {
  try {
    const permission = await handle.queryPermission({ mode: 'read' });
    return permission === 'granted';
  } catch {
    return false;
  }
}

// Request permission to read the directory
export async function requestMusicPermission(handle: FileSystemDirectoryHandle): Promise<boolean> {
  try {
    const permission = await handle.requestPermission({ mode: 'read' });
    return permission === 'granted';
  } catch {
    return false;
  }
}

// Supported audio formats
const AUDIO_EXTENSIONS = ['mp3', 'wav', 'flac', 'aac', 'ogg', 'wma', 'm4a', 'webm', 'opus'];

export function isAudioFile(filename: string): boolean {
  const ext = filename.split('.').pop()?.toLowerCase() || '';
  return AUDIO_EXTENSIONS.includes(ext);
}

// Read audio files from a folder
export async function readAudioFilesFromFolder(handle: FileSystemDirectoryHandle): Promise<AudioFile[]> {
  const files: AudioFile[] = [];
  
  try {
    for await (const entry of handle.values()) {
      if (entry.kind === 'file' && isAudioFile(entry.name)) {
        const fileHandle = entry as FileSystemFileHandle;
        const file = await fileHandle.getFile();
        
        files.push({
          id: `audio-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          name: file.name,
          file: file,
          handle: fileHandle,
          size: file.size,
          lastModified: file.lastModified,
        });
      }
    }
    
    // Sort by name
    files.sort((a, b) => a.name.localeCompare(b.name));
  } catch (err) {
    console.error('Error reading audio files:', err);
  }
  
  return files;
}

export interface AudioFile {
  id: string;
  name: string;
  file: File;
  handle: FileSystemFileHandle;
  size: number;
  lastModified: number;
}
