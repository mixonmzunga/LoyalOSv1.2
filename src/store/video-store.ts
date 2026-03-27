import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface VideoInfo {
  id: string
  title: string
  size: number
  lastModified: number
  type: string
  folderId: string // Which folder this video belongs to
}

export interface PinnedFolder {
  id: string
  name: string
  dateAdded: number
  videoCount: number
}

interface VideoState {
  // Pinned folders
  pinnedFolders: PinnedFolder[]
  
  // Video metadata (can be persisted)
  videos: VideoInfo[]
  
  // Favorites
  favorites: Set<string>
  
  // Watch history (video IDs)
  watchHistory: string[]
  
  // Last played video
  lastPlayedVideoId: string | null
  
  // Currently active folder filter (null = all)
  activeFolderId: string | null
  
  // Actions
  addPinnedFolder: (name: string, handle: FileSystemDirectoryHandle) => Promise<string>
  removePinnedFolder: (folderId: string) => void
  setVideos: (videos: VideoInfo[], folderId: string) => void
  addVideos: (videos: VideoInfo[], folderId: string) => void
  clearAllVideos: () => void
  toggleFavorite: (videoId: string) => void
  addToHistory: (videoId: string) => void
  setLastPlayed: (videoId: string | null) => void
  setActiveFolder: (folderId: string | null) => void
  getFolderHandle: (folderId: string) => Promise<FileSystemDirectoryHandle | null>
  saveFolderHandle: (folderId: string, handle: FileSystemDirectoryHandle) => Promise<void>
}

// Store directory handles in IndexedDB
const DB_NAME = 'video-player-db'
const STORE_NAME = 'folder-handles'

async function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1)
    
    request.onerror = () => reject(request.error)
    
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME)
      }
    }
    
    request.onsuccess = () => resolve(request.result)
  })
}

async function saveHandleToIndexedDB(folderId: string, handle: FileSystemDirectoryHandle): Promise<void> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite')
    const store = transaction.objectStore(STORE_NAME)
    store.put(handle, folderId)
    
    transaction.oncomplete = () => resolve()
    transaction.onerror = () => reject(transaction.error)
  })
}

async function getHandleFromIndexedDB(folderId: string): Promise<FileSystemDirectoryHandle | null> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readonly')
    const store = transaction.objectStore(STORE_NAME)
    const request = store.get(folderId)
    
    request.onsuccess = () => resolve(request.result || null)
    request.onerror = () => reject(request.error)
  })
}

async function removeHandleFromIndexedDB(folderId: string): Promise<void> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite')
    const store = transaction.objectStore(STORE_NAME)
    store.delete(folderId)
    
    transaction.oncomplete = () => resolve()
    transaction.onerror = () => reject(transaction.error)
  })
}

async function getAllHandlesFromIndexedDB(): Promise<Map<string, FileSystemDirectoryHandle>> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readonly')
    const store = transaction.objectStore(STORE_NAME)
    const request = store.getAllKeys()
    
    request.onsuccess = async () => {
      const keys = request.result as string[]
      const handles = new Map<string, FileSystemDirectoryHandle>()
      
      for (const key of keys) {
        const handle = await getHandleFromIndexedDB(key)
        if (handle) {
          handles.set(key, handle)
        }
      }
      
      resolve(handles)
    }
    request.onerror = () => reject(request.error)
  })
}

export const useVideoStore = create<VideoState>()(
  persist(
    (set, get) => ({
      pinnedFolders: [],
      videos: [],
      favorites: new Set<string>(),
      watchHistory: [],
      lastPlayedVideoId: null,
      activeFolderId: null,
      
      addPinnedFolder: async (name, handle) => {
        const folderId = `folder-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
        
        await saveHandleToIndexedDB(folderId, handle)
        
        const newFolder: PinnedFolder = {
          id: folderId,
          name,
          dateAdded: Date.now(),
          videoCount: 0,
        }
        
        set(state => ({
          pinnedFolders: [...state.pinnedFolders, newFolder],
        }))
        
        return folderId
      },
      
      removePinnedFolder: async (folderId) => {
        await removeHandleFromIndexedDB(folderId)
        
        set(state => ({
          pinnedFolders: state.pinnedFolders.filter(f => f.id !== folderId),
          videos: state.videos.filter(v => v.folderId !== folderId),
          activeFolderId: state.activeFolderId === folderId ? null : state.activeFolderId,
        }))
      },
      
      setVideos: (videos, folderId) => {
        set(state => {
          const otherVideos = state.videos.filter(v => v.folderId !== folderId)
          const newVideos = [...otherVideos, ...videos]
          
          // Update folder video count
          const updatedFolders = state.pinnedFolders.map(f => 
            f.id === folderId ? { ...f, videoCount: videos.length } : f
          )
          
          return { 
            videos: newVideos,
            pinnedFolders: updatedFolders,
          }
        })
      },
      
      addVideos: (videos, folderId) => {
        set(state => {
          const existingIds = new Set(state.videos.map(v => v.id))
          const newVideos = videos.filter(v => !existingIds.has(v.id))
          
          // Update folder video count
          const updatedFolders = state.pinnedFolders.map(f => 
            f.id === folderId 
              ? { ...f, videoCount: f.videoCount + newVideos.filter(v => v.folderId === folderId).length } 
              : f
          )
          
          return { 
            videos: [...state.videos, ...newVideos],
            pinnedFolders: updatedFolders,
          }
        })
      },
      
      clearAllVideos: () => {
        set({ 
          videos: [],
          lastPlayedVideoId: null,
          pinnedFolders: [],
          activeFolderId: null,
        })
        // Clear all handles from IndexedDB
        openDB().then(db => {
          const transaction = db.transaction(STORE_NAME, 'readwrite')
          const store = transaction.objectStore(STORE_NAME)
          store.clear()
        })
      },
      
      toggleFavorite: (videoId) => {
        set(state => {
          const newFavorites = new Set(state.favorites)
          if (newFavorites.has(videoId)) {
            newFavorites.delete(videoId)
          } else {
            newFavorites.add(videoId)
          }
          return { favorites: newFavorites }
        })
      },
      
      addToHistory: (videoId) => {
        set(state => ({
          watchHistory: [videoId, ...state.watchHistory.filter(id => id !== videoId)].slice(0, 50)
        }))
      },
      
      setLastPlayed: (videoId) => {
        set({ lastPlayedVideoId: videoId })
      },
      
      setActiveFolder: (folderId) => {
        set({ activeFolderId: folderId })
      },
      
      getFolderHandle: async (folderId) => {
        return getHandleFromIndexedDB(folderId)
      },
      
      saveFolderHandle: async (folderId, handle) => {
        await saveHandleToIndexedDB(folderId, handle)
      },
    }),
    {
      name: 'video-player-storage',
      partialize: (state) => ({
        pinnedFolders: state.pinnedFolders,
        videos: state.videos,
        favorites: Array.from(state.favorites),
        watchHistory: state.watchHistory,
        lastPlayedVideoId: state.lastPlayedVideoId,
        activeFolderId: state.activeFolderId,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.favorites = new Set(state.favorites as unknown as string[])
        }
      },
    }
  )
)

// Export helper to get all handles
export { getAllHandlesFromIndexedDB, getHandleFromIndexedDB }
