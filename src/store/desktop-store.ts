import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { ThemeConfig, ThemeColors, ThemeAccent, DEFAULT_THEME, generateThemeColors } from '@/lib/theme'

export type AppId = 
  | 'file-manager' | 'browser' | 'music-player' | 'settings' | 'computer' | 'terminal'
  | 'calculator' | 'clock' | 'notes' | 'calendar' | 'photos' | 'camera' | 'video'
  | 'mail' | 'messages' | 'downloads' | 'code' | 'design' | 'games' | 'trash' | 'disk' | 'help'

export interface Wallpaper {
  id: string
  name: string
  type: 'gradient' | 'image' | 'solid'
  value: string
  thumbnail?: string
}

export const DEFAULT_WALLPAPERS: Wallpaper[] = [
  {
    id: 'gradient-purple',
    name: 'Purple Dream',
    type: 'gradient',
    value: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)',
  },
  {
    id: 'gradient-dark',
    name: 'Dark Universe',
    type: 'gradient',
    value: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 25%, #0f3460 50%, #533483 75%, #e94560 100%)',
  },
  {
    id: 'gradient-ocean',
    name: 'Ocean Breeze',
    type: 'gradient',
    value: 'linear-gradient(135deg, #667eea 0%, #76d1f7 50%, #a8edea 100%)',
  },
  {
    id: 'gradient-sunset',
    name: 'Sunset Glow',
    type: 'gradient',
    value: 'linear-gradient(135deg, #fa709a 0%, #fee140 50%, #ff9a9e 100%)',
  },
  {
    id: 'gradient-forest',
    name: 'Forest Mist',
    type: 'gradient',
    value: 'linear-gradient(135deg, #134e5e 0%, #71b280 100%)',
  },
  {
    id: 'gradient-aurora',
    name: 'Aurora',
    type: 'gradient',
    value: 'linear-gradient(135deg, #00c6fb 0%, #005bea 50%, #6a11cb 100%)',
  },
  {
    id: 'gradient-fire',
    name: 'Fire Storm',
    type: 'gradient',
    value: 'linear-gradient(135deg, #f12711 0%, #f5af19 50%, #f12711 100%)',
  },
  {
    id: 'gradient-midnight',
    name: 'Midnight Blue',
    type: 'gradient',
    value: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)',
  },
  {
    id: 'gradient-peach',
    name: 'Peach Glow',
    type: 'gradient',
    value: 'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)',
  },
  {
    id: 'gradient-neon',
    name: 'Neon Lights',
    type: 'gradient',
    value: 'linear-gradient(135deg, #fc00ff 0%, #00dbde 100%)',
  },
  {
    id: 'gradient-nature',
    name: 'Nature Green',
    type: 'gradient',
    value: 'linear-gradient(135deg, #c0c0c0 0%, #a8e063 50%, #3a7bd5 100%)',
  },
  // Scenic wallpapers for lock screen
  {
    id: 'scenic-sunset-mountain',
    name: 'Mountain Sunset',
    type: 'gradient',
    value: 'linear-gradient(180deg, #1a1a3e 0%, #2d1b4e 15%, #4a2c6a 30%, #7b3f8a 45%, #c94b4b 60%, #e8884a 75%, #f5b041 90%, #f8e9a1 100%)',
  },
  {
    id: 'scenic-twilight-lake',
    name: 'Twilight Lake',
    type: 'gradient',
    value: 'linear-gradient(180deg, #0d1b2a 0%, #1b263b 20%, #415a77 40%, #778da9 60%, #e0e1dd 80%, #d4a373 100%)',
  },
  {
    id: 'scenic-aurora-night',
    name: 'Aurora Night',
    type: 'gradient',
    value: 'linear-gradient(180deg, #0f0f23 0%, #1a1a3a 20%, #1e3a5f 40%, #2d5a87 60%, #3d8b9c 80%, #4ecdc4 100%)',
  },
  {
    id: 'scenic-desert-dawn',
    name: 'Desert Dawn',
    type: 'gradient',
    value: 'linear-gradient(180deg, #1a0a1f 0%, #2d1f3d 15%, #4a2c4e 30%, #7b4a6b 45%, #c17a7a 60%, #e8a87c 75%, #f5c89a 90%, #ffe4b5 100%)',
  },
  {
    id: 'gradient-twilight',
    name: 'Twilight',
    type: 'gradient',
    value: 'linear-gradient(135deg, #0f0c29 0%, #302b63 30%, #24243e 60%, #4a00e0 100%)',
  },
  // Solid colors
  {
    id: 'solid-dark',
    name: 'Solid Dark',
    type: 'solid',
    value: '#1a1a1a',
  },
  {
    id: 'solid-light',
    name: 'Solid Light',
    type: 'solid',
    value: '#f5f5f5',
  },
  {
    id: 'solid-blue',
    name: 'Ocean Blue',
    type: 'solid',
    value: '#1e3a5f',
  },
  {
    id: 'solid-purple',
    name: 'Royal Purple',
    type: 'solid',
    value: '#4a1a6b',
  },
]

export interface ContextMenuItem {
  id: string
  label: string
  icon?: string
  shortcut?: string
  disabled?: boolean
  divider?: boolean
  onClick?: () => void
}

// Desktop Item (files and folders created by user)
export interface DesktopItem {
  id: string
  name: string
  type: 'file' | 'folder'
  fileType?: string // For files: txt, doc, png, etc.
  createdAt: number
  position: { x: number; y: number }
}

// Trash Item
export interface TrashItem {
  id: string
  name: string
  type: 'file' | 'folder'
  fileType?: string
  originalId: string
  originalPosition: { x: number; y: number }
  deletedAt: number
  size?: number
}

export interface ContextMenuState {
  x: number
  y: number
  items: ContextMenuItem[]
}

export interface WindowState {
  id: string
  appId: AppId
  title: string
  icon: string
  x: number
  y: number
  width: number
  height: number
  minWidth: number
  minHeight: number
  isMinimized: boolean
  isMaximized: boolean
  zIndex: number
  prevPosition?: { x: number; y: number; width: number; height: number }
}

export interface AppDefinition {
  id: AppId
  title: string
  icon: string
  defaultWidth: number
  defaultHeight: number
  minWidth: number
  minHeight: number
}

export const APP_DEFINITIONS: Record<AppId, AppDefinition> = {
  'file-manager': {
    id: 'file-manager',
    title: 'Files',
    icon: 'folder',
    defaultWidth: 800,
    defaultHeight: 500,
    minWidth: 400,
    minHeight: 300,
  },
  'browser': {
    id: 'browser',
    title: 'Browser',
    icon: 'globe',
    defaultWidth: 900,
    defaultHeight: 600,
    minWidth: 500,
    minHeight: 400,
  },
  'music-player': {
    id: 'music-player',
    title: 'Music',
    icon: 'music',
    defaultWidth: 900,
    defaultHeight: 500,
    minWidth: 600,
    minHeight: 400,
  },
  'settings': {
    id: 'settings',
    title: 'Settings',
    icon: 'settings',
    defaultWidth: 900,
    defaultHeight: 500,
    minWidth: 700,
    minHeight: 400,
  },
  'computer': {
    id: 'computer',
    title: 'Computer',
    icon: 'monitor',
    defaultWidth: 800,
    defaultHeight: 500,
    minWidth: 400,
    minHeight: 300,
  },
  'terminal': {
    id: 'terminal',
    title: 'Terminal',
    icon: 'terminal',
    defaultWidth: 700,
    defaultHeight: 450,
    minWidth: 400,
    minHeight: 300,
  },
  'calculator': {
    id: 'calculator',
    title: 'Calculator',
    icon: 'calculator',
    defaultWidth: 320,
    defaultHeight: 480,
    minWidth: 280,
    minHeight: 400,
  },
  'clock': {
    id: 'clock',
    title: 'Clock',
    icon: 'clock',
    defaultWidth: 400,
    defaultHeight: 400,
    minWidth: 300,
    minHeight: 300,
  },
  'notes': {
    id: 'notes',
    title: 'Notes',
    icon: 'note',
    defaultWidth: 500,
    defaultHeight: 450,
    minWidth: 300,
    minHeight: 300,
  },
  'calendar': {
    id: 'calendar',
    title: 'Calendar',
    icon: 'calendar',
    defaultWidth: 700,
    defaultHeight: 550,
    minWidth: 400,
    minHeight: 400,
  },
  'photos': {
    id: 'photos',
    title: 'Photos',
    icon: 'image',
    defaultWidth: 800,
    defaultHeight: 550,
    minWidth: 500,
    minHeight: 400,
  },
  'camera': {
    id: 'camera',
    title: 'Camera',
    icon: 'camera',
    defaultWidth: 640,
    defaultHeight: 500,
    minWidth: 400,
    minHeight: 400,
  },
  'video': {
    id: 'video',
    title: 'Videos',
    icon: 'video',
    defaultWidth: 1100,
    defaultHeight: 500,
    minWidth: 700,
    minHeight: 400,
  },
  'mail': {
    id: 'mail',
    title: 'Mail',
    icon: 'mail',
    defaultWidth: 800,
    defaultHeight: 550,
    minWidth: 500,
    minHeight: 400,
  },
  'messages': {
    id: 'messages',
    title: 'Messages',
    icon: 'message',
    defaultWidth: 450,
    defaultHeight: 550,
    minWidth: 350,
    minHeight: 400,
  },
  'downloads': {
    id: 'downloads',
    title: 'Downloads',
    icon: 'download',
    defaultWidth: 700,
    defaultHeight: 500,
    minWidth: 400,
    minHeight: 300,
  },
  'code': {
    id: 'code',
    title: 'Code Editor',
    icon: 'file',
    defaultWidth: 900,
    defaultHeight: 600,
    minWidth: 500,
    minHeight: 400,
  },
  'design': {
    id: 'design',
    title: 'Design',
    icon: 'palette',
    defaultWidth: 900,
    defaultHeight: 650,
    minWidth: 600,
    minHeight: 450,
  },
  'games': {
    id: 'games',
    title: 'Games',
    icon: 'game',
    defaultWidth: 700,
    defaultHeight: 500,
    minWidth: 400,
    minHeight: 400,
  },
  'trash': {
    id: 'trash',
    title: 'Trash',
    icon: 'trash',
    defaultWidth: 600,
    defaultHeight: 450,
    minWidth: 400,
    minHeight: 300,
  },
  'disk': {
    id: 'disk',
    title: 'Disk',
    icon: 'harddrive',
    defaultWidth: 600,
    defaultHeight: 500,
    minWidth: 400,
    minHeight: 350,
  },
  'help': {
    id: 'help',
    title: 'Help Center',
    icon: 'book',
    defaultWidth: 700,
    defaultHeight: 550,
    minWidth: 400,
    minHeight: 400,
  },
}

interface DesktopState {
  // Windows
  windows: WindowState[]
  activeWindowId: string | null
  highestZIndex: number
  
  // Dock
  minimizedApps: AppId[]
  
  // Launcher
  isLauncherOpen: boolean
  
  // Theme
  theme: 'light' | 'dark'
  themeConfig: ThemeConfig
  themeColors: ThemeColors
  masterTheme: string // Master theme name from themes.ts
  
  // Wallpaper
  currentWallpaper: Wallpaper
  lockScreenWallpaper: Wallpaper
  customWallpapers: Wallpaper[]
  isWallpaperPickerOpen: boolean
  
  // Desktop Items (user-created files/folders)
  desktopItems: DesktopItem[]
  newItemModal: { type: 'file' | 'folder'; position: { x: number; y: number } } | null
  
  // Trash
  trashItems: TrashItem[]
  
  // Context Menu
  contextMenu: ContextMenuState | null
  
  // Selected Icon
  selectedIcon: string | null
  
  // System Icon Positions (for draggable system icons)
  systemIconPositions: Record<string, { x: number; y: number }>
  
  // Actions
  openApp: (appId: AppId) => void
  closeWindow: (windowId: string) => void
  minimizeWindow: (windowId: string) => void
  maximizeWindow: (windowId: string) => void
  restoreWindow: (windowId: string) => void
  focusWindow: (windowId: string) => void
  updateWindowPosition: (windowId: string, x: number, y: number) => void
  updateWindowSize: (windowId: string, width: number, height: number) => void
  
  // Launcher
  toggleLauncher: () => void
  closeLauncher: () => void
  
  // Theme
  toggleTheme: () => void
  setThemeMode: (mode: 'light' | 'dark' | 'system') => void
  setThemeAccent: (accent: ThemeAccent) => void
  setCustomAccent: (color: string | undefined) => void
  setThemeConfig: (config: Partial<ThemeConfig>) => void
  setMasterTheme: (themeName: string) => void
  
  // Wallpaper
  setWallpaper: (wallpaper: Wallpaper) => void
  setLockScreenWallpaper: (wallpaper: Wallpaper) => void
  addCustomWallpaper: (wallpaper: Wallpaper) => void
  removeCustomWallpaper: (id: string) => void
  openWallpaperPicker: () => void
  closeWallpaperPicker: () => void
  
  // Desktop Items
  addDesktopItem: (item: Omit<DesktopItem, 'id' | 'createdAt'>) => void
  removeDesktopItem: (id: string) => void
  renameDesktopItem: (id: string, newName: string) => void
  updateDesktopItemPosition: (id: string, position: { x: number; y: number }) => void
  updateSystemIconPosition: (id: string, position: { x: number; y: number }) => void
  openNewItemModal: (type: 'file' | 'folder', position: { x: number; y: number }) => void
  closeNewItemModal: () => void
  
  // Trash
  moveToTrash: (id: string) => void
  restoreFromTrash: (id: string) => void
  deletePermanently: (id: string) => void
  emptyTrash: () => void
  
  // Context Menu
  showContextMenu: (x: number, y: number, items: ContextMenuItem[]) => void
  hideContextMenu: () => void
  
  // Selected Icon
  setSelectedIcon: (id: string | null) => void
}

let windowIdCounter = 0

const DEFAULT_WALLPAPER: Wallpaper = DEFAULT_WALLPAPERS[0]

// Helper to get actual theme mode from config
const getActualThemeMode = (mode: 'light' | 'dark' | 'system'): 'light' | 'dark' => {
  if (mode === 'system') {
    if (typeof window !== 'undefined') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
    }
    return 'dark'
  }
  return mode
}

export const useDesktopStore = create<DesktopState>()(
  persist(
    (set, get) => ({
      windows: [],
      activeWindowId: null,
      highestZIndex: 100,
      minimizedApps: [],
      isLauncherOpen: false,
      theme: getActualThemeMode(DEFAULT_THEME.mode),
      themeConfig: DEFAULT_THEME,
      themeColors: generateThemeColors(getActualThemeMode(DEFAULT_THEME.mode), DEFAULT_THEME.accent),
      masterTheme: 'dark-default',
      currentWallpaper: DEFAULT_WALLPAPER,
      lockScreenWallpaper: DEFAULT_WALLPAPERS[11], // Scenic Mountain Sunset for lock screen
      customWallpapers: [],
      isWallpaperPickerOpen: false,
      desktopItems: [],
      newItemModal: null,
      trashItems: [],
      contextMenu: null,
      selectedIcon: null,
      systemIconPositions: {
        'computer': { x: 16, y: 16 },
        'browser': { x: 16, y: 120 },
        'files': { x: 16, y: 224 },
        'terminal': { x: 16, y: 328 },
        'trash': { x: 16, y: 432 },
      },
  
  openApp: (appId) => {
    const app = APP_DEFINITIONS[appId]
    if (!app) return
    
    const { windows, highestZIndex } = get()
    const existingWindow = windows.find(w => w.appId === appId && !w.isMinimized)
    
    if (existingWindow) {
      get().focusWindow(existingWindow.id)
      return
    }
    
    // Check if app is minimized
    const minimizedWindow = windows.find(w => w.appId === appId && w.isMinimized)
    if (minimizedWindow) {
      get().restoreWindow(minimizedWindow.id)
      return
    }
    
    // Calculate position (centered on screen)
    const screenWidth = typeof window !== 'undefined' ? window.innerWidth : 1200
    const screenHeight = typeof window !== 'undefined' ? window.innerHeight : 800
    const taskbarHeight = 48
    
    const newWindow: WindowState = {
      id: `window-${++windowIdCounter}`,
      appId,
      title: app.title,
      icon: app.icon,
      x: Math.max(0, (screenWidth - app.defaultWidth) / 2),
      y: Math.max(0, ((screenHeight - taskbarHeight) - app.defaultHeight) / 2),
      width: app.defaultWidth,
      height: app.defaultHeight,
      minWidth: app.minWidth,
      minHeight: app.minHeight,
      isMinimized: false,
      isMaximized: false,
      zIndex: highestZIndex + 1,
    }
    
    set(state => ({
      windows: [...state.windows, newWindow],
      activeWindowId: newWindow.id,
      highestZIndex: state.highestZIndex + 1,
      minimizedApps: state.minimizedApps.filter(id => id !== appId),
      isLauncherOpen: false,
    }))
  },
  
  closeWindow: (windowId) => {
    set(state => {
      const win = state.windows.find(w => w.id === windowId)
      return {
        windows: state.windows.filter(w => w.id !== windowId),
        activeWindowId: state.activeWindowId === windowId ? null : state.activeWindowId,
        minimizedApps: win ? state.minimizedApps.filter(id => id !== win.appId) : state.minimizedApps,
      }
    })
  },
  
  minimizeWindow: (windowId) => {
    set(state => {
      const win = state.windows.find(w => w.id === windowId)
      if (!win) return state
      
      return {
        windows: state.windows.map(w => 
          w.id === windowId ? { ...w, isMinimized: true } : w
        ),
        activeWindowId: state.activeWindowId === windowId ? null : state.activeWindowId,
        minimizedApps: win ? [...state.minimizedApps.filter(id => id !== win.appId), win.appId] : state.minimizedApps,
      }
    })
  },
  
  maximizeWindow: (windowId) => {
    set(state => {
      const win = state.windows.find(w => w.id === windowId)
      if (!win) return state
      
      if (win.isMaximized) {
        // Restore
        return {
          windows: state.windows.map(w => 
            w.id === windowId ? { 
              ...w, 
              isMaximized: false,
              x: w.prevPosition?.x ?? 100,
              y: w.prevPosition?.y ?? 50,
              width: w.prevPosition?.width ?? 800,
              height: w.prevPosition?.height ?? 500,
            } : w
          ),
        }
      } else {
        // Maximize
        const screenWidth = typeof window !== 'undefined' ? window.innerWidth : 1200
        const screenHeight = typeof window !== 'undefined' ? window.innerHeight : 800
        const taskbarHeight = 48
        
        return {
          windows: state.windows.map(w => 
            w.id === windowId ? { 
              ...w, 
              isMaximized: true,
              prevPosition: { x: w.x, y: w.y, width: w.width, height: w.height },
              x: 0,
              y: 0,
              width: screenWidth,
              height: screenHeight - taskbarHeight,
            } : w
          ),
        }
      }
    })
  },
  
  restoreWindow: (windowId) => {
    const { highestZIndex } = get()
    set(state => {
      const win = state.windows.find(w => w.id === windowId)
      if (!win) return state
      
      return {
        windows: state.windows.map(w => 
          w.id === windowId ? { ...w, isMinimized: false, zIndex: highestZIndex + 1 } : w
        ),
        activeWindowId: windowId,
        highestZIndex: highestZIndex + 1,
        minimizedApps: win ? state.minimizedApps.filter(id => id !== win.appId) : state.minimizedApps,
      }
    })
  },
  
  focusWindow: (windowId) => {
    const { highestZIndex } = get()
    set(state => ({
      windows: state.windows.map(w => 
        w.id === windowId ? { ...w, zIndex: highestZIndex + 1 } : w
      ),
      activeWindowId: windowId,
      highestZIndex: highestZIndex + 1,
    }))
  },
  
  updateWindowPosition: (windowId, x, y) => {
    set(state => ({
      windows: state.windows.map(w => 
        w.id === windowId ? { ...w, x, y } : w
      ),
    }))
  },
  
  updateWindowSize: (windowId, width, height) => {
    set(state => ({
      windows: state.windows.map(w => 
        w.id === windowId ? { ...w, width, height } : w
      ),
    }))
  },
  
  toggleLauncher: () => {
    set(state => ({ isLauncherOpen: !state.isLauncherOpen }))
  },
  
  closeLauncher: () => {
    set({ isLauncherOpen: false })
  },
  
  toggleTheme: () => {
    set(state => ({ theme: state.theme === 'dark' ? 'light' : 'dark' }))
  },
  
  setWallpaper: (wallpaper) => {
    set({ currentWallpaper: wallpaper, isWallpaperPickerOpen: false })
  },
  
  setLockScreenWallpaper: (wallpaper) => {
    set({ lockScreenWallpaper: wallpaper, isWallpaperPickerOpen: false })
  },
  
  addCustomWallpaper: (wallpaper) => {
    set(state => ({
      customWallpapers: [...state.customWallpapers, wallpaper]
    }))
  },
  
  removeCustomWallpaper: (id) => {
    set(state => ({
      customWallpapers: state.customWallpapers.filter(w => w.id !== id)
    }))
  },
  
  openWallpaperPicker: () => {
    set({ isWallpaperPickerOpen: true })
  },
  
  closeWallpaperPicker: () => {
    set({ isWallpaperPickerOpen: false })
  },
  
  showContextMenu: (x, y, items) => {
    set({ contextMenu: { x, y, items } })
  },
  
  hideContextMenu: () => {
    set({ contextMenu: null })
  },
  
  setSelectedIcon: (id) => {
    set({ selectedIcon: id })
  },
  
  setMasterTheme: (themeName) => {
    set({ masterTheme: themeName })
  },
  
  setThemeMode: (mode) => {
    const actualMode = getActualThemeMode(mode)
    set(state => ({
      themeConfig: { ...state.themeConfig, mode },
      theme: actualMode,
      themeColors: generateThemeColors(actualMode, state.themeConfig.accent, state.themeConfig.customAccent),
    }))
  },
  
  setThemeAccent: (accent) => {
    set(state => ({
      themeConfig: { ...state.themeConfig, accent },
      themeColors: generateThemeColors(state.theme === 'dark' ? 'dark' : 'light', accent, state.themeConfig.customAccent),
    }))
  },
  
  setCustomAccent: (color) => {
    set(state => ({
      themeConfig: { ...state.themeConfig, customAccent: color },
      themeColors: generateThemeColors(state.theme === 'dark' ? 'dark' : 'light', state.themeConfig.accent, color),
    }))
  },
  
  setThemeConfig: (config) => {
    set(state => {
      const newConfig = { ...state.themeConfig, ...config }
      const actualMode = getActualThemeMode(newConfig.mode)
      return {
        themeConfig: newConfig,
        theme: actualMode,
        themeColors: generateThemeColors(actualMode, newConfig.accent, newConfig.customAccent),
      }
    })
  },
  
  addDesktopItem: (item) => {
    const newItem: DesktopItem = {
      ...item,
      id: `desktop-item-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: Date.now(),
    }
    set(state => ({
      desktopItems: [...state.desktopItems, newItem],
      newItemModal: null,
    }))
  },
  
  removeDesktopItem: (id) => {
    set(state => ({
      desktopItems: state.desktopItems.filter(item => item.id !== id),
    }))
  },
  
  renameDesktopItem: (id, newName) => {
    set(state => ({
      desktopItems: state.desktopItems.map(item =>
        item.id === id ? { ...item, name: newName } : item
      ),
    }))
  },
  
  updateDesktopItemPosition: (id, position) => {
    set(state => ({
      desktopItems: state.desktopItems.map(item =>
        item.id === id ? { ...item, position } : item
      ),
    }))
  },
  
  updateSystemIconPosition: (id, position) => {
    set(state => ({
      systemIconPositions: {
        ...state.systemIconPositions,
        [id]: position,
      },
    }))
  },
  
  openNewItemModal: (type, position) => {
    set({ newItemModal: { type, position } })
  },
  
  closeNewItemModal: () => {
    set({ newItemModal: null })
  },
  
  moveToTrash: (id) => {
    set(state => {
      const item = state.desktopItems.find(i => i.id === id)
      if (!item) return state
      
      const trashItem: TrashItem = {
        id: `trash-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        name: item.name,
        type: item.type,
        fileType: item.fileType,
        originalId: item.id,
        originalPosition: item.position,
        deletedAt: Date.now(),
        size: Math.floor(Math.random() * 10000) + 100, // Simulated size
      }
      
      return {
        desktopItems: state.desktopItems.filter(i => i.id !== id),
        trashItems: [...state.trashItems, trashItem],
      }
    })
  },
  
  restoreFromTrash: (id) => {
    set(state => {
      const trashItem = state.trashItems.find(i => i.id === id)
      if (!trashItem) return state
      
      const restoredItem: DesktopItem = {
        id: trashItem.originalId,
        name: trashItem.name,
        type: trashItem.type,
        fileType: trashItem.fileType,
        createdAt: Date.now(),
        position: trashItem.originalPosition,
      }
      
      return {
        trashItems: state.trashItems.filter(i => i.id !== id),
        desktopItems: [...state.desktopItems, restoredItem],
      }
    })
  },
  
  deletePermanently: (id) => {
    set(state => ({
      trashItems: state.trashItems.filter(i => i.id !== id),
    }))
  },
  
  emptyTrash: () => {
    set({ trashItems: [] })
  },
}),
    {
      name: 'desktop-storage',
      partialize: (state) => ({
        theme: state.theme,
        themeConfig: state.themeConfig,
        masterTheme: state.masterTheme,
        currentWallpaper: state.currentWallpaper,
        lockScreenWallpaper: state.lockScreenWallpaper,
        customWallpapers: state.customWallpapers,
        desktopItems: state.desktopItems,
        trashItems: state.trashItems,
        systemIconPositions: state.systemIconPositions,
      }),
    }
  )
)
