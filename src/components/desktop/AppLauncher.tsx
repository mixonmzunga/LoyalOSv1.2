'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useState, useMemo, useEffect, useRef, useCallback } from 'react'
import { useDesktopStore, AppId, APP_DEFINITIONS } from '@/store/desktop-store'
import { 
  FolderOpen, 
  Globe, 
  Music, 
  Settings,
  Monitor,
  Terminal,
  Search,
  Calculator,
  Calendar,
  Camera,
  Clock,
  FileText,
  Image,
  Mail,
  MessageSquare,
  Video,
  Cloud,
  StickyNote,
  Download,
  Trash2,
  HardDrive,
  Palette,
  Gamepad2,
  BookOpen,
  Headphones,
  User,
  Folder,
  Bell,
  Accessibility,
  FileCode,
  Eye,
  Lock,
  RotateCcw
} from 'lucide-react'

const IconMap: Record<string, React.ComponentType<{ className?: string; style?: React.CSSProperties }>> = {
  folder: FolderOpen,
  globe: Globe,
  music: Music,
  settings: Settings,
  monitor: Monitor,
  terminal: Terminal,
  calculator: Calculator,
  calendar: Calendar,
  camera: Camera,
  clock: Clock,
  file: FileText,
  image: Image,
  mail: Mail,
  message: MessageSquare,
  video: Video,
  weather: Cloud,
  note: StickyNote,
  download: Download,
  trash: Trash2,
  harddrive: HardDrive,
  palette: Palette,
  game: Gamepad2,
  book: BookOpen,
  headphones: Headphones,
  code: FileCode,
}

interface AppItem {
  appId: AppId | string
  icon: string
  color: string
  gradient: string
  name: string
  description: string
  category: string
}

const ALL_APPS: AppItem[] = [
  { appId: 'computer', icon: 'monitor', color: '#3b82f6', gradient: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)', name: 'Computer', description: 'Browse files and folders', category: 'System' },
  { appId: 'file-manager', icon: 'folder', color: '#f59e0b', gradient: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)', name: 'Files', description: 'File manager', category: 'Utilities' },
  { appId: 'browser', icon: 'globe', color: '#06b6d4', gradient: 'linear-gradient(135deg, #22d3ee 0%, #0891b2 100%)', name: 'Browser', description: 'Browse the web', category: 'Internet' },
  { appId: 'music-player', icon: 'headphones', color: '#ec4899', gradient: 'linear-gradient(135deg, #f472b6 0%, #db2777 100%)', name: 'Music', description: 'Play your music', category: 'Media' },
  { appId: 'terminal', icon: 'terminal', color: '#64748b', gradient: 'linear-gradient(135deg, #64748b 0%, #334155 100%)', name: 'Terminal', description: 'Command line', category: 'Development' },
  { appId: 'settings', icon: 'settings', color: '#8b5cf6', gradient: 'linear-gradient(135deg, #a78bfa 0%, #7c3aed 100%)', name: 'Settings', description: 'System preferences', category: 'System' },
  { appId: 'calculator', icon: 'calculator', color: '#f97316', gradient: 'linear-gradient(135deg, #fb923c 0%, #ea580c 100%)', name: 'Calculator', description: 'Do calculations', category: 'Utilities' },
  { appId: 'clock', icon: 'clock', color: '#0ea5e9', gradient: 'linear-gradient(135deg, #38bdf8 0%, #0284c7 100%)', name: 'Clock', description: 'World clock & alarms', category: 'Utilities' },
  { appId: 'notes', icon: 'note', color: '#fbbf24', gradient: 'linear-gradient(135deg, #fde047 0%, #eab308 100%)', name: 'Notes', description: 'Quick notes', category: 'Utilities' },
  { appId: 'calendar', icon: 'calendar', color: '#ef4444', gradient: 'linear-gradient(135deg, #f87171 0%, #dc2626 100%)', name: 'Calendar', description: 'Schedule & events', category: 'Utilities' },
  { appId: 'photos', icon: 'image', color: '#10b981', gradient: 'linear-gradient(135deg, #34d399 0%, #059669 100%)', name: 'Photos', description: 'Photo gallery', category: 'Media' },
  { appId: 'camera', icon: 'camera', color: '#6366f1', gradient: 'linear-gradient(135deg, #818cf8 0%, #4f46e5 100%)', name: 'Camera', description: 'Take photos', category: 'Media' },
  { appId: 'video', icon: 'video', color: '#f43f5e', gradient: 'linear-gradient(135deg, #fb7185 0%, #e11d48 100%)', name: 'Videos', description: 'Video player', category: 'Media' },
  { appId: 'mail', icon: 'mail', color: '#0284c7', gradient: 'linear-gradient(135deg, #38bdf8 0%, #0369a1 100%)', name: 'Mail', description: 'Email client', category: 'Internet' },
  { appId: 'messages', icon: 'message', color: '#22c55e', gradient: 'linear-gradient(135deg, #4ade80 0%, #16a34a 100%)', name: 'Messages', description: 'Chat with friends', category: 'Internet' },
  { appId: 'downloads', icon: 'download', color: '#a855f7', gradient: 'linear-gradient(135deg, #c084fc 0%, #9333ea 100%)', name: 'Downloads', description: 'Downloaded files', category: 'Internet' },
  { appId: 'code', icon: 'code', color: '#14b8a6', gradient: 'linear-gradient(135deg, #2dd4bf 0%, #0d9488 100%)', name: 'Code', description: 'Code editor', category: 'Development' },
  { appId: 'design', icon: 'palette', color: '#f472b6', gradient: 'linear-gradient(135deg, #f9a8d4 0%, #ec4899 100%)', name: 'Design', description: 'Design tools', category: 'Development' },
  { appId: 'games', icon: 'game', color: '#8b5cf6', gradient: 'linear-gradient(135deg, #a78bfa 0%, #6d28d9 100%)', name: 'Games', description: 'Play games', category: 'Games' },
  { appId: 'trash', icon: 'trash', color: '#6b7280', gradient: 'linear-gradient(135deg, #9ca3af 0%, #4b5563 100%)', name: 'Trash', description: 'Deleted items', category: 'System' },
  { appId: 'disk', icon: 'harddrive', color: '#78716c', gradient: 'linear-gradient(135deg, #a8a29e 0%, #57534e 100%)', name: 'Disk', description: 'Storage info', category: 'System' },
  { appId: 'help', icon: 'book', color: '#0d9488', gradient: 'linear-gradient(135deg, #2dd4bf 0%, #0f766e 100%)', name: 'Help', description: 'Help center', category: 'System' },
]

const CATEGORIES = [
  { id: 'files', name: 'File Center', icon: Folder, apps: ['file-manager', 'computer', 'downloads', 'trash'] },
  { id: 'games', name: 'Games', icon: Gamepad2, apps: ['games'] },
  { id: 'media', name: 'Music & Audio', icon: Music, apps: ['music-player', 'video', 'photos', 'camera'] },
  { id: 'pictures', name: 'Pictures & Visuals', icon: Image, apps: ['photos', 'camera', 'design'] },
  { id: 'tools', name: 'Tools & Utilities', icon: Settings, apps: ['calculator', 'clock', 'notes', 'calendar'] },
]

const RECENT_ITEMS = [
  { id: 'notifications', name: 'Notifications', icon: Bell, time: 'Just Now' },
  { id: 'settings', name: 'System Setup', icon: Settings, time: '2 minutes ago' },
  { id: 'accessibility', name: 'Accessibility', icon: Accessibility, time: '3 minutes ago' },
]

const QUICK_APPS = [
  { id: 'browser', name: 'Browser', icon: Globe, color: '#06b6d4' },
  { id: 'mail', name: 'Mail', icon: Mail, color: '#0284c7' },
  { id: 'messages', name: 'Messages', icon: MessageSquare, color: '#22c55e' },
]

export function AppLauncher() {
  const { isLauncherOpen, closeLauncher, openApp, theme, currentWallpaper } = useDesktopStore()
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const filteredApps = useMemo(() => {
    if (selectedCategory) {
      const category = CATEGORIES.find(c => c.id === selectedCategory)
      if (category) {
        return ALL_APPS.filter(app => category.apps.includes(app.appId as AppId))
      }
    }
    if (searchQuery) {
      return ALL_APPS.filter(app =>
        app.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        app.description.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }
    return ALL_APPS
  }, [searchQuery, selectedCategory])

  const handleAppClick = useCallback((appId: string) => {
    const validAppId = appId as AppId
    if (APP_DEFINITIONS[validAppId]) {
      openApp(validAppId)
    }
    closeLauncher()
  }, [openApp, closeLauncher])

  useEffect(() => {
    if (isLauncherOpen) {
      const timer = setTimeout(() => inputRef.current?.focus(), 100)
      return () => clearTimeout(timer)
    }
  }, [isLauncherOpen])

  useEffect(() => {
    if (isLauncherOpen) {
      queueMicrotask(() => {
        setSearchQuery('')
        setSelectedCategory(null)
      })
    }
  }, [isLauncherOpen])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isLauncherOpen) return
      if (e.key === 'Escape') {
        closeLauncher()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isLauncherOpen, closeLauncher])

  if (!isLauncherOpen) return null

  const isDark = theme === 'dark'

  // Theme-aware colors
  const colors = {
    // Background
    overlay: isDark 
      ? 'linear-gradient(135deg, rgba(251, 146, 60, 0.3) 0%, rgba(59, 130, 246, 0.3) 50%, rgba(139, 92, 246, 0.2) 100%)'
      : 'linear-gradient(135deg, rgba(251, 146, 60, 0.2) 0%, rgba(59, 130, 246, 0.2) 50%, rgba(139, 92, 246, 0.15) 100%)',
    container: isDark ? 'rgba(30, 30, 40, 0.85)' : 'rgba(255, 255, 255, 0.9)',
    containerShadow: isDark ? '0 25px 50px -12px rgba(0, 0, 0, 0.5)' : '0 25px 50px -12px rgba(0, 0, 0, 0.15)',
    
    // Borders
    border: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.08)',
    borderLight: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.05)',
    
    // Text
    text: isDark ? '#ffffff' : '#1a1a1a',
    textSecondary: isDark ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.7)',
    textMuted: isDark ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.5)',
    textFaint: isDark ? 'rgba(255, 255, 255, 0.4)' : 'rgba(0, 0, 0, 0.4)',
    
    // Surfaces
    surface: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.03)',
    surfaceHover: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.05)',
    surfaceActive: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.08)',
    
    // Accent
    accent: isDark ? '#f97316' : '#ea580c',
  }

  // Group apps by category for collection view
  const productivityApps = ALL_APPS.filter(app => ['file-manager', 'browser', 'mail', 'calendar', 'notes', 'calculator'].includes(app.appId as AppId))
  const mediaApps = ALL_APPS.filter(app => ['music-player', 'photos', 'video', 'camera', 'design'].includes(app.appId as AppId))

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 z-[9997]"
        onClick={closeLauncher}
      >
        {/* Background with gradient blur */}
        <div 
          className="absolute inset-0"
          style={{
            background: colors.overlay,
            backdropFilter: 'blur(40px)',
            WebkitBackdropFilter: 'blur(40px)',
          }}
        />

        {/* Main Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          onClick={(e) => e.stopPropagation()}
          className="absolute inset-0 flex items-center justify-center p-8"
        >
          <div 
            className="w-full max-w-6xl flex rounded-3xl overflow-hidden"
            style={{
              height: 'calc(100vh - 120px)',
              maxHeight: '700px',
              background: colors.container,
              backdropFilter: 'blur(30px)',
              WebkitBackdropFilter: 'blur(30px)',
              border: `1px solid ${colors.border}`,
              boxShadow: colors.containerShadow,
            }}
          >
            {/* Left Sidebar - Navigation */}
            <div 
              className="w-64 border-r flex flex-col shrink-0"
              style={{ borderColor: colors.border }}
            >
              {/* User Profile */}
              <div className="p-5 border-b" style={{ borderColor: colors.border }}>
                <div className="flex items-center gap-3">
                  <div 
                    className="w-12 h-12 rounded-full flex items-center justify-center"
                    style={{
                      background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
                    }}
                  >
                    <User className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="font-medium" style={{ color: colors.text }}>User</p>
                    <p className="text-sm" style={{ color: colors.textMuted }}>Administrator</p>
                  </div>
                </div>
              </div>

              {/* Quick Apps */}
              <div className="p-4 border-b" style={{ borderColor: colors.border }}>
                <div className="flex gap-2">
                  {QUICK_APPS.map((app) => (
                    <motion.button
                      key={app.id}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleAppClick(app.id)}
                      className="flex-1 flex flex-col items-center gap-1 p-2 rounded-xl transition-colors"
                      style={{ background: colors.surface }}
                    >
                      <app.icon className="w-5 h-5" style={{ color: app.color }} />
                      <span className="text-xs" style={{ color: colors.textSecondary }}>{app.name}</span>
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Categories */}
              <div className="flex-1 p-4 overflow-y-auto">
                <p className="text-xs uppercase tracking-wider px-1 mb-3" style={{ color: colors.textFaint }}>Categories</p>
                <div className="space-y-1.5">
                  {CATEGORIES.map((category) => (
                    <motion.button
                      key={category.id}
                      whileHover={{ backgroundColor: colors.surfaceHover }}
                      onClick={() => setSelectedCategory(selectedCategory === category.id ? null : category.id)}
                      className="w-full flex items-center gap-3 px-2 py-2 rounded-lg transition-colors"
                      style={{ 
                        backgroundColor: selectedCategory === category.id ? colors.surfaceActive : 'transparent',
                      }}
                    >
                      <category.icon className="w-5 h-5" style={{ color: colors.accent }} />
                      <span className="text-sm" style={{ color: colors.textSecondary }}>{category.name}</span>
                    </motion.button>
                  ))}
                </div>
              </div>
            </div>

            {/* Center - Main Content */}
            <div className="flex-1 flex flex-col overflow-hidden">
              {/* Search */}
              <div className="p-4 border-b" style={{ borderColor: colors.border }}>
                <div 
                  className="flex items-center gap-3 px-4 py-2.5 rounded-xl border"
                  style={{ 
                    background: colors.surface,
                    borderColor: colors.borderLight,
                  }}
                >
                  <Search className="w-5 h-5" style={{ color: colors.textFaint }} />
                  <input
                    ref={inputRef}
                    type="text"
                    placeholder="Search applications..."
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value)
                      setSelectedCategory(null)
                    }}
                    className="flex-1 bg-transparent outline-none"
                    style={{ color: colors.text }}
                  />
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto p-5">
                {searchQuery || selectedCategory ? (
                  /* Filtered Apps Grid */
                  <div className="grid grid-cols-4 gap-4">
                    {filteredApps.map((app) => {
                      const Icon = IconMap[app.icon] || FolderOpen
                      return (
                        <motion.button
                          key={app.appId}
                          whileHover={{ scale: 1.05, y: -5 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleAppClick(app.appId)}
                          className="flex flex-col items-center gap-2 p-4 rounded-2xl transition-colors"
                          style={{ background: colors.surface }}
                        >
                          <div 
                            className="w-14 h-14 rounded-2xl flex items-center justify-center"
                            style={{ background: app.gradient }}
                          >
                            <Icon className="w-7 h-7 text-white" />
                          </div>
                          <span className="text-sm text-center" style={{ color: colors.text }}>{app.name}</span>
                        </motion.button>
                      )
                    })}
                  </div>
                ) : (
                  /* Collections View */
                  <div className="space-y-6">
                    {/* Productivity Collection */}
                    <div>
                      <p className="text-sm mb-3 flex items-center gap-2" style={{ color: colors.textMuted }}>
                        <Folder className="w-4 h-4" style={{ color: colors.accent }} />
                        Productivity Collection
                      </p>
                      <div className="grid grid-cols-6 gap-3">
                        {productivityApps.slice(0, 6).map((app) => {
                          const Icon = IconMap[app.icon] || FolderOpen
                          return (
                            <motion.button
                              key={app.appId}
                              whileHover={{ scale: 1.08, y: -3 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => handleAppClick(app.appId)}
                              className="flex flex-col items-center gap-2 p-3 rounded-xl transition-colors"
                              style={{ background: colors.surface }}
                            >
                              <div 
                                className="w-12 h-12 rounded-xl flex items-center justify-center"
                                style={{ background: app.gradient }}
                              >
                                <Icon className="w-6 h-6 text-white" />
                              </div>
                              <span className="text-xs text-center truncate w-full" style={{ color: colors.textSecondary }}>{app.name}</span>
                            </motion.button>
                          )
                        })}
                      </div>
                    </div>

                    {/* Media Collection */}
                    <div>
                      <p className="text-sm mb-3 flex items-center gap-2" style={{ color: colors.textMuted }}>
                        <Folder className="w-4 h-4" style={{ color: colors.accent }} />
                        Media Collection
                      </p>
                      <div className="grid grid-cols-6 gap-3">
                        {mediaApps.slice(0, 5).map((app) => {
                          const Icon = IconMap[app.icon] || FolderOpen
                          return (
                            <motion.button
                              key={app.appId}
                              whileHover={{ scale: 1.08, y: -3 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => handleAppClick(app.appId)}
                              className="flex flex-col items-center gap-2 p-3 rounded-xl transition-colors"
                              style={{ background: colors.surface }}
                            >
                              <div 
                                className="w-12 h-12 rounded-xl flex items-center justify-center"
                                style={{ background: app.gradient }}
                              >
                                <Icon className="w-6 h-6 text-white" />
                              </div>
                              <span className="text-xs text-center truncate w-full" style={{ color: colors.textSecondary }}>{app.name}</span>
                            </motion.button>
                          )
                        })}
                      </div>
                    </div>

                    {/* Recently Used */}
                    <div>
                      <p className="text-sm mb-3" style={{ color: colors.textMuted }}>Recently Used</p>
                      <div className="space-y-2">
                        {RECENT_ITEMS.map((item) => (
                          <motion.button
                            key={item.id}
                            whileHover={{ backgroundColor: colors.surfaceHover }}
                            onClick={() => handleAppClick(item.id)}
                            className="w-full flex items-center gap-3 p-3 rounded-xl"
                            style={{ background: colors.surface }}
                          >
                            <div 
                              className="w-10 h-10 rounded-xl flex items-center justify-center"
                              style={{ background: colors.surfaceActive }}
                            >
                              <item.icon className="w-5 h-5" style={{ color: colors.textMuted }} />
                            </div>
                            <div className="flex-1 text-left">
                              <p className="text-sm" style={{ color: colors.text }}>{item.name}</p>
                              <p className="text-xs" style={{ color: colors.textFaint }}>{item.time}</p>
                            </div>
                          </motion.button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right Sidebar - Quick Shortcuts */}
            <div 
              className="w-56 border-l flex flex-col shrink-0"
              style={{ borderColor: colors.border }}
            >
              {/* Shortcuts */}
              <div className="p-4 border-b" style={{ borderColor: colors.border }}>
                <p className="text-xs uppercase tracking-wider mb-3" style={{ color: colors.textFaint }}>Quick Shortcuts</p>
                <div className="grid grid-cols-2 gap-2">
                  {['settings', 'terminal', 'disk', 'help'].map((appId) => {
                    const app = ALL_APPS.find(a => a.appId === appId)
                    if (!app) return null
                    const Icon = IconMap[app.icon] || FolderOpen
                    return (
                      <motion.button
                        key={appId}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleAppClick(appId)}
                        className="flex flex-col items-center gap-1.5 p-3 rounded-xl transition-colors"
                        style={{ background: colors.surface }}
                      >
                        <div 
                          className="w-10 h-10 rounded-xl flex items-center justify-center"
                          style={{ background: app.gradient }}
                        >
                          <Icon className="w-5 h-5 text-white" />
                        </div>
                        <span className="text-xs text-center" style={{ color: colors.textSecondary }}>{app.name}</span>
                      </motion.button>
                    )
                  })}
                </div>
              </div>

              {/* Desktop Preview */}
              <div className="flex-1 p-4">
                <p className="text-xs uppercase tracking-wider mb-3" style={{ color: colors.textFaint }}>Desktop</p>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={closeLauncher}
                  className="w-full aspect-video rounded-xl overflow-hidden border"
                  style={{
                    background: currentWallpaper.type === 'gradient' 
                      ? currentWallpaper.value 
                      : currentWallpaper.value,
                    borderColor: colors.border,
                  }}
                >
                  <div className="w-full h-full flex items-center justify-center bg-black/20">
                    <Eye className="w-6 h-6" style={{ color: colors.textFaint }} />
                  </div>
                </motion.button>
              </div>

              {/* Power Options */}
              <div className="p-4 border-t" style={{ borderColor: colors.border }}>
                <div className="flex gap-2">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="flex-1 flex items-center justify-center gap-2 p-2.5 rounded-xl text-sm transition-colors"
                    style={{ 
                      background: colors.surface,
                      color: colors.textSecondary,
                    }}
                  >
                    <Lock className="w-4 h-4" />
                    Lock
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="flex-1 flex items-center justify-center gap-2 p-2.5 rounded-xl text-sm transition-colors"
                    style={{ 
                      background: colors.surface,
                      color: colors.textSecondary,
                    }}
                  >
                    <RotateCcw className="w-4 h-4" />
                    Restart
                  </motion.button>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
