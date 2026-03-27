'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useState, useEffect, useRef } from 'react'
import { useDesktopStore } from '@/store/desktop-store'
import { useOSStore } from '@/store/os-store'
import { 
  LayoutGrid, 
  Wifi, 
  WifiOff,
  Battery, 
  BatteryCharging,
  Volume2, 
  VolumeX,
  Search,
  Sun,
  Moon,
  ChevronLeft,
  ChevronRight,
  Lock,
  Power,
  RefreshCw,
  LogOut,
  User,
  Settings,
  FileText,
  Folder,
  Music,
  Image,
  Film,
  Terminal,
  Globe,
  Calculator,
  Calendar,
  Mail,
  MessageSquare,
  Camera,
  Gamepad2,
  Monitor,
  Trash2,
  Clock,
  Star,
  Shield,
  HelpCircle,
  Info
} from 'lucide-react'

function formatTime(date: Date) {
  return date.toLocaleTimeString('en-US', { 
    hour: 'numeric', 
    minute: '2-digit',
    hour12: true 
  })
}

function formatDate(date: Date) {
  return date.toLocaleDateString('en-US', { 
    month: 'numeric', 
    day: 'numeric',
    year: 'numeric'
  })
}

// WiFi networks mock data
const WIFI_NETWORKS = [
  { id: '1', name: 'Home-WiFi', signal: 4, secured: true, connected: true },
  { id: '2', name: 'Office-Network', signal: 3, secured: true, connected: false },
  { id: '3', name: 'Guest-WiFi', signal: 2, secured: false, connected: false },
  { id: '4', name: 'Cafe-Free', signal: 1, secured: false, connected: false },
]

// Pinned Apps for Start Menu
const PINNED_APPS = [
  { id: 'browser', name: 'Browser', icon: Globe, color: '#8B5CF6' },
  { id: 'file-manager', name: 'Files', icon: Folder, color: '#F59E0B' },
  { id: 'music-player', name: 'Music', icon: Music, color: '#EC4899' },
  { id: 'photos', name: 'Photos', icon: Image, color: '#10B981' },
  { id: 'video', name: 'Videos', icon: Film, color: '#EF4444' },
  { id: 'terminal', name: 'Terminal', icon: Terminal, color: '#1E1E1E' },
  { id: 'calculator', name: 'Calculator', icon: Calculator, color: '#3B82F6' },
  { id: 'calendar', name: 'Calendar', icon: Calendar, color: '#F97316' },
  { id: 'mail', name: 'Mail', icon: Mail, color: '#0EA5E9' },
  { id: 'messages', name: 'Messages', icon: MessageSquare, color: '#22C55E' },
  { id: 'camera', name: 'Camera', icon: Camera, color: '#6366F1' },
  { id: 'settings', name: 'Settings', icon: Settings, color: '#64748B' },
]

// Recommended/Recent items
const RECOMMENDED_ITEMS = [
  { id: '1', name: 'Project Proposal.pdf', subtitle: 'Yesterday', icon: FileText },
  { id: '2', name: 'Budget 2024.xlsx', subtitle: '2 days ago', icon: FileText },
  { id: '3', name: 'Screenshots', subtitle: 'Folder • 15 items', icon: Folder },
  { id: '4', name: 'Vacation Photos', subtitle: 'Folder • 128 items', icon: Image },
]

// Panel wrapper component
function Panel({ 
  children, 
  isOpen, 
  onClose,
  position,
  theme 
}: { 
  children: React.ReactNode
  isOpen: boolean
  onClose: () => void
  position: { bottom: number; right: number }
  theme: 'light' | 'dark'
}) {
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        onClose()
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen, onClose])

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={panelRef}
          initial={{ opacity: 0, y: 10, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10, scale: 0.95 }}
          transition={{ duration: 0.15 }}
          className="fixed z-[10000] rounded-2xl overflow-hidden"
          style={{
            bottom: position.bottom,
            right: position.right,
            background: theme === 'dark' 
              ? 'rgba(30, 30, 40, 0.95)' 
              : 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(20px)',
            border: theme === 'dark' 
              ? '1px solid rgba(255, 255, 255, 0.1)' 
              : '1px solid rgba(0, 0, 0, 0.1)',
            boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)',
          }}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// Start Menu Component
function StartMenu({ 
  isOpen, 
  onClose,
  theme,
  openApp
}: { 
  isOpen: boolean
  onClose: () => void
  theme: 'light' | 'dark'
  openApp: (app: string) => void
}) {
  const { currentUser } = useOSStore()
  const { lock, logout, shutdown } = useOSStore()
  const [searchQuery, setSearchQuery] = useState('')
  const startMenuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node
      // Check if click is outside start menu AND not on the start button
      const startButton = document.querySelector('[data-start-button]')
      if (startMenuRef.current && 
          !startMenuRef.current.contains(target) &&
          !startButton?.contains(target)) {
        onClose()
      }
    }

    if (isOpen) {
      // Small delay to prevent immediate close on the same click that opened it
      const timer = setTimeout(() => {
        document.addEventListener('mousedown', handleClickOutside)
      }, 10)
      return () => {
        clearTimeout(timer)
        document.removeEventListener('mousedown', handleClickOutside)
      }
    }

    return () => {}
  }, [isOpen, onClose])

  const filteredApps = searchQuery 
    ? PINNED_APPS.filter(app => 
        app.name.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : PINNED_APPS

  const handleAppClick = (appId: string) => {
    openApp(appId as any)
    onClose()
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={startMenuRef}
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="fixed bottom-14 left-2 z-[10000] rounded-xl overflow-hidden"
          style={{
            width: '540px',
            background: theme === 'dark' 
              ? 'rgba(20, 20, 30, 0.75)' 
              : 'rgba(245, 245, 250, 0.7)',
            backdropFilter: 'blur(40px) saturate(180%)',
            WebkitBackdropFilter: 'blur(40px) saturate(180%)',
            border: theme === 'dark' 
              ? '1px solid rgba(255, 255, 255, 0.12)' 
              : '1px solid rgba(255, 255, 255, 0.5)',
            boxShadow: theme === 'dark'
              ? '0 25px 50px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255,255,255,0.1), 0 0 0 1px rgba(0,0,0,0.1)'
              : '0 25px 50px rgba(0, 0, 0, 0.1), inset 0 1px 0 rgba(255,255,255,0.8), 0 0 0 1px rgba(0,0,0,0.05)',
          }}
        >
          {/* Search Bar */}
          <div className="p-3 pb-2">
            <motion.div 
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg"
              style={{
                background: theme === 'dark' 
                  ? 'rgba(255, 255, 255, 0.06)' 
                  : 'rgba(0, 0, 0, 0.04)',
                border: theme === 'dark' 
                  ? '1px solid rgba(255, 255, 255, 0.08)' 
                  : '1px solid rgba(0, 0, 0, 0.06)',
                backdropFilter: 'blur(10px)',
              }}
            >
              <Search className="w-4.5 h-4.5" style={{ color: theme === 'dark' ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.4)' }} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search apps, files..."
                className="flex-1 bg-transparent outline-none text-sm"
                style={{ color: theme === 'dark' ? 'white' : 'black' }}
              />
            </motion.div>
          </div>

          {/* Pinned Apps Section */}
          <div className="px-3 py-2">
            <div className="flex items-center justify-between mb-2">
              <span 
                className="text-[11px] font-semibold uppercase tracking-wider"
                style={{ color: theme === 'dark' ? 'rgba(255,255,255,0.55)' : 'rgba(0,0,0,0.45)' }}
              >
                Pinned
              </span>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="text-[11px] px-2 py-0.5 rounded-md"
                style={{ 
                  color: theme === 'dark' ? 'rgba(255,255,255,0.6)' : 'rgba(0,0,0,0.5)',
                  background: theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)'
                }}
              >
                All apps →
              </motion.button>
            </div>
            
            <div className="grid grid-cols-6 gap-1.5">
              {filteredApps.map((app, index) => (
                <motion.button
                  key={app.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.02 }}
                  whileHover={{ scale: 1.07, y: -1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleAppClick(app.id)}
                  className="flex flex-col items-center gap-1 p-2.5 rounded-lg transition-colors group"
                  style={{
                    background: 'transparent',
                  }}
                >
                  <div 
                    className="w-10 h-10 rounded-lg flex items-center justify-center transition-transform group-hover:scale-105"
                    style={{ 
                      background: `linear-gradient(135deg, ${app.color}dd 0%, ${app.color} 100%)`,
                      boxShadow: `0 3px 10px ${app.color}40`
                    }}
                  >
                    <app.icon className="w-5 h-5 text-white" />
                  </div>
                  <span 
                    className="text-[11px] font-medium truncate w-full text-center"
                    style={{ color: theme === 'dark' ? 'rgba(255,255,255,0.9)' : 'rgba(0,0,0,0.8)' }}
                  >
                    {app.name}
                  </span>
                </motion.button>
              ))}
            </div>
          </div>

          {/* Recommended Section */}
          {!searchQuery && (
            <div className="px-3 py-2">
              <div className="flex items-center justify-between mb-2">
                <span 
                  className="text-[11px] font-semibold uppercase tracking-wider"
                  style={{ color: theme === 'dark' ? 'rgba(255,255,255,0.55)' : 'rgba(0,0,0,0.45)' }}
                >
                  Recommended
                </span>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="text-[11px] px-2 py-0.5 rounded-md"
                  style={{ 
                    color: theme === 'dark' ? 'rgba(255,255,255,0.6)' : 'rgba(0,0,0,0.5)',
                    background: theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)'
                  }}
                >
                  More →
                </motion.button>
              </div>
              
              <div className="grid grid-cols-2 gap-1.5">
                {RECOMMENDED_ITEMS.map((item, index) => (
                  <motion.button
                    key={item.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 + index * 0.05 }}
                    whileHover={{ scale: 1.02, backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)' }}
                    className="flex items-center gap-2.5 p-2 rounded-lg text-left"
                  >
                    <div 
                      className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                      style={{ background: theme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)' }}
                    >
                      <item.icon className="w-4.5 h-4.5" style={{ color: theme === 'dark' ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.5)' }} />
                    </div>
                    <div className="min-w-0">
                      <p 
                        className="text-xs font-medium truncate"
                        style={{ color: theme === 'dark' ? 'white' : 'rgba(0,0,0,0.8)' }}
                      >
                        {item.name}
                      </p>
                      <p 
                        className="text-[11px] truncate"
                        style={{ color: theme === 'dark' ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.4)' }}
                      >
                        {item.subtitle}
                      </p>
                    </div>
                  </motion.button>
                ))}
              </div>
            </div>
          )}

          {/* Bottom User & Power Section */}
          <div 
            className="flex items-center justify-between px-3 py-2.5 mt-1"
            style={{
              borderTop: theme === 'dark' ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(0,0,0,0.08)',
              background: theme === 'dark' ? 'rgba(0,0,0,0.15)' : 'rgba(255,255,255,0.3)',
            }}
          >
            {/* User Profile */}
            <motion.button
              whileHover={{ scale: 1.02, backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)' }}
              className="flex items-center gap-2.5 p-2 rounded-lg"
              onClick={() => {
                onClose()
                openApp('settings')
              }}
            >
              <div 
                className="w-8 h-8 rounded-full flex items-center justify-center overflow-hidden shrink-0"
                style={{ 
                  background: currentUser?.avatar 
                    ? 'transparent' 
                    : 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)'
                }}
              >
                {currentUser?.avatar ? (
                  <img src={currentUser.avatar} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  <User className="w-4.5 h-4.5 text-white" />
                )}
              </div>
              <div className="text-left">
                <p 
                  className="text-xs font-medium"
                  style={{ color: theme === 'dark' ? 'white' : 'rgba(0,0,0,0.8)' }}
                >
                  {currentUser?.username || 'User'}
                </p>
              </div>
            </motion.button>

            {/* Power Options */}
            <div className="flex items-center gap-1">
              <motion.button
                whileHover={{ scale: 1.1, backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)' }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  onClose()
                  openApp('settings')
                }}
                className="p-2 rounded-lg"
                title="Settings"
                style={{ color: theme === 'dark' ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.6)' }}
              >
                <Settings className="w-4.5 h-4.5" />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.1, backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)' }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  onClose()
                  lock()
                }}
                className="p-2 rounded-lg"
                title="Lock"
                style={{ color: theme === 'dark' ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.6)' }}
              >
                <Lock className="w-4.5 h-4.5" />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.1, backgroundColor: 'rgba(239, 68, 68, 0.2)' }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  onClose()
                  logout()
                }}
                className="p-2 rounded-lg"
                title="Logout"
                style={{ color: '#EF4444' }}
              >
                <LogOut className="w-4.5 h-4.5" />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.1, backgroundColor: 'rgba(239, 68, 68, 0.2)' }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  onClose()
                  shutdown()
                }}
                className="p-2 rounded-lg"
                title="Shut down"
                style={{ color: '#EF4444' }}
              >
                <Power className="w-4.5 h-4.5" />
              </motion.button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// Volume Panel
function VolumePanel({ 
  isOpen, 
  onClose, 
  position,
  theme 
}: { 
  isOpen: boolean
  onClose: () => void
  position: { bottom: number; right: number }
  theme: 'light' | 'dark'
}) {
  const [volume, setVolume] = useState(75)
  const [isMuted, setIsMuted] = useState(false)

  return (
    <Panel isOpen={isOpen} onClose={onClose} position={position} theme={theme}>
      <div className="p-4 w-64">
        <div className="flex items-center justify-between mb-4">
          <span 
            className="text-sm font-medium"
            style={{ color: theme === 'dark' ? 'white' : 'rgba(0, 0, 0, 0.8)' }}
          >
            Volume
          </span>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setIsMuted(!isMuted)}
            className="p-2 rounded-lg"
            style={{ 
              background: theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
              color: theme === 'dark' ? 'white' : 'rgba(0, 0, 0, 0.7)'
            }}
          >
            {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </motion.button>
        </div>
        
        <div className="flex items-center gap-3">
          <Volume2 
            className="w-4 h-4" 
            style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.5)' }}
          />
          <input
            type="range"
            min="0"
            max="100"
            value={isMuted ? 0 : volume}
            onChange={(e) => {
              setVolume(Number(e.target.value))
              setIsMuted(false)
            }}
            className="flex-1 h-2 rounded-full appearance-none cursor-pointer"
            style={{
              background: theme === 'dark' 
                ? `linear-gradient(to right, #667eea ${isMuted ? 0 : volume}%, rgba(255,255,255,0.2) ${isMuted ? 0 : volume}%)`
                : `linear-gradient(to right, #667eea ${isMuted ? 0 : volume}%, rgba(0,0,0,0.1) ${isMuted ? 0 : volume}%)`
            }}
          />
          <span 
            className="text-sm w-8 text-right"
            style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.6)' }}
          >
            {isMuted ? 0 : volume}%
          </span>
        </div>

        <div 
          className="mt-4 pt-4 border-t"
          style={{ borderColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)' }}
        >
          <div className="flex items-center justify-between">
            <span 
              className="text-sm"
              style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.6)' }}
            >
              Output Device
            </span>
            <span 
              className="text-sm font-medium"
              style={{ color: theme === 'dark' ? 'white' : 'rgba(0, 0, 0, 0.8)' }}
            >
              Speakers
            </span>
          </div>
        </div>
      </div>
    </Panel>
  )
}

// WiFi Panel
function WiFiPanel({ 
  isOpen, 
  onClose, 
  position,
  theme 
}: { 
  isOpen: boolean
  onClose: () => void
  position: { bottom: number; right: number }
  theme: 'light' | 'dark'
}) {
  const [wifiEnabled, setWifiEnabled] = useState(true)
  const [selectedNetwork, setSelectedNetwork] = useState<string | null>(null)

  const getSignalBars = (signal: number) => {
    return Array(4).fill(0).map((_, i) => (
      <div 
        key={i}
        className="w-1 rounded-full"
        style={{
          height: `${4 + i * 3}px`,
          background: i < signal 
            ? (theme === 'dark' ? 'rgba(255, 255, 255, 0.8)' : 'rgba(0, 0, 0, 0.8)')
            : (theme === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.2)')
        }}
      />
    ))
  }

  return (
    <Panel isOpen={isOpen} onClose={onClose} position={position} theme={theme}>
      <div className="p-4 w-72">
        <div className="flex items-center justify-between mb-4">
          <span 
            className="text-sm font-medium"
            style={{ color: theme === 'dark' ? 'white' : 'rgba(0, 0, 0, 0.8)' }}
          >
            Wi-Fi
          </span>
          <button
            onClick={() => setWifiEnabled(!wifiEnabled)}
            className="w-10 h-5 rounded-full relative"
            style={{ 
              background: wifiEnabled ? '#667eea' : (theme === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.2)')
            }}
          >
            <motion.div
              animate={{ left: wifiEnabled ? '22px' : '2px' }}
              className="absolute top-0.5 w-4 h-4 rounded-full bg-white shadow"
            />
          </button>
        </div>

        {wifiEnabled ? (
          <div className="space-y-1">
            <div 
              className="text-xs mb-2"
              style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.5)' }}
            >
              Available Networks
            </div>
            {WIFI_NETWORKS.map((network) => (
              <motion.button
                key={network.id}
                whileHover={{ backgroundColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)' }}
                onClick={() => setSelectedNetwork(network.id)}
                className={`
                  w-full flex items-center justify-between p-2 rounded-lg
                  ${selectedNetwork === network.id || network.connected 
                    ? (theme === 'dark' ? 'bg-white/10' : 'bg-black/5') 
                    : ''
                  }
                `}
              >
                <div className="flex items-center gap-3">
                  <div className="flex items-end gap-0.5">
                    {getSignalBars(network.signal)}
                  </div>
                  <span 
                    className="text-sm"
                    style={{ color: theme === 'dark' ? 'white' : 'rgba(0, 0, 0, 0.8)' }}
                  >
                    {network.name}
                  </span>
                </div>
                {network.connected && (
                  <span 
                    className="text-xs"
                    style={{ color: '#667eea' }}
                  >
                    Connected
                  </span>
                )}
              </motion.button>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-6">
            <WifiOff 
              className="w-8 h-8 mb-2" 
              style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.3)' : 'rgba(0, 0, 0, 0.3)' }}
            />
            <span 
              className="text-sm"
              style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.5)' }}
            >
              Wi-Fi is turned off
            </span>
          </div>
        )}
      </div>
    </Panel>
  )
}

// Battery Panel
function BatteryPanel({ 
  isOpen, 
  onClose, 
  position,
  theme 
}: { 
  isOpen: boolean
  onClose: () => void
  position: { bottom: number; right: number }
  theme: 'light' | 'dark'
}) {
  const [isCharging] = useState(true)
  const [batteryLevel] = useState(87)
  const [powerSaver, setPowerSaver] = useState(false)
  const { lock, logout, shutdown } = useOSStore()
  const { openApp } = useDesktopStore()

  return (
    <Panel isOpen={isOpen} onClose={onClose} position={position} theme={theme}>
      <div className="p-4 w-64">
        <div className="flex items-center gap-3 mb-4">
          <div 
            className="w-12 h-12 rounded-xl flex items-center justify-center"
            style={{ 
              background: isCharging 
                ? 'linear-gradient(135deg, #38ef7d 0%, #11998e 100%)'
                : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
            }}
          >
            {isCharging ? (
              <BatteryCharging className="w-6 h-6 text-white" />
            ) : (
              <Battery className="w-6 h-6 text-white" />
            )}
          </div>
          <div>
            <div 
              className="text-lg font-bold"
              style={{ color: theme === 'dark' ? 'white' : 'rgba(0, 0, 0, 0.8)' }}
            >
              {batteryLevel}%
            </div>
            <div 
              className="text-xs"
              style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.5)' }}
            >
              {isCharging ? 'Charging • 45 min until full' : 'On battery • 4h 30m remaining'}
            </div>
          </div>
        </div>

        {/* Battery Bar */}
        <div 
          className="h-2 rounded-full overflow-hidden mb-4"
          style={{ background: theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)' }}
        >
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${batteryLevel}%` }}
            transition={{ duration: 0.5 }}
            className="h-full rounded-full"
            style={{ 
              background: isCharging 
                ? 'linear-gradient(90deg, #38ef7d 0%, #11998e 100%)'
                : 'linear-gradient(90deg, #667eea 0%, #764ba2 100%)'
            }}
          />
        </div>

        <div 
          className="pt-4 border-t"
          style={{ borderColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)' }}
        >
          <div className="flex items-center justify-between mb-3">
            <span 
              className="text-sm"
              style={{ color: theme === 'dark' ? 'white' : 'rgba(0, 0, 0, 0.8)' }}
            >
              Power Saver
            </span>
            <button
              onClick={() => setPowerSaver(!powerSaver)}
              className="w-10 h-5 rounded-full relative"
              style={{ 
                background: powerSaver ? '#667eea' : (theme === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.2)')
              }}
            >
              <motion.div
                animate={{ left: powerSaver ? '22px' : '2px' }}
                className="absolute top-0.5 w-4 h-4 rounded-full bg-white shadow"
              />
            </button>
          </div>

          <div className="flex gap-2">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                onClose()
                openApp('settings')
              }}
              className="flex-1 flex items-center justify-center gap-2 p-2 rounded-lg text-sm"
              style={{ 
                background: theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
                color: theme === 'dark' ? 'white' : 'rgba(0, 0, 0, 0.8)'
              }}
            >
              <User className="w-4 h-4" />
              User
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                onClose()
                lock()
              }}
              className="flex-1 flex items-center justify-center gap-2 p-2 rounded-lg text-sm"
              style={{ 
                background: theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
                color: theme === 'dark' ? 'white' : 'rgba(0, 0, 0, 0.8)'
              }}
            >
              <Lock className="w-4 h-4" />
              Lock
            </motion.button>
          </div>
          
          <div className="flex gap-2 mt-2">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                onClose()
                logout()
              }}
              className="flex-1 flex items-center justify-center gap-2 p-2 rounded-lg text-sm"
              style={{ 
                background: theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
                color: theme === 'dark' ? 'white' : 'rgba(0, 0, 0, 0.8)'
              }}
            >
              <LogOut className="w-4 h-4" />
              Logout
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                onClose()
                shutdown()
              }}
              className="flex-1 flex items-center justify-center gap-2 p-2 rounded-lg text-sm text-red-500"
              style={{ 
                background: theme === 'dark' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(239, 68, 68, 0.1)'
              }}
            >
              <Power className="w-4 h-4" />
              Off
            </motion.button>
          </div>
        </div>
      </div>
    </Panel>
  )
}

// Calendar Panel
function CalendarPanel({ 
  isOpen, 
  onClose, 
  position,
  theme,
  currentDate 
}: { 
  isOpen: boolean
  onClose: () => void
  position: { bottom: number; right: number }
  theme: 'light' | 'dark'
  currentDate: Date | null
}) {
  const [viewDate, setViewDate] = useState(currentDate || new Date())

  const daysInMonth = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 0).getDate()
  const firstDayOfMonth = new Date(viewDate.getFullYear(), viewDate.getMonth(), 1).getDay()
  const monthName = viewDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
  const today = currentDate || new Date()

  const days: (number | null)[] = []
  for (let i = 0; i < firstDayOfMonth; i++) {
    days.push(null)
  }
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(i)
  }

  const prevMonth = () => {
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1))
  }

  const nextMonth = () => {
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1))
  }

  const isToday = (day: number | null) => {
    if (!day) return false
    return (
      day === today.getDate() &&
      viewDate.getMonth() === today.getMonth() &&
      viewDate.getFullYear() === today.getFullYear()
    )
  }

  return (
    <Panel isOpen={isOpen} onClose={onClose} position={position} theme={theme}>
      <div className="p-4 w-72">
        {/* Month Navigation */}
        <div className="flex items-center justify-between mb-4">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={prevMonth}
            className="p-1 rounded-lg"
            style={{ color: theme === 'dark' ? 'white' : 'rgba(0, 0, 0, 0.7)' }}
          >
            <ChevronLeft className="w-5 h-5" />
          </motion.button>
          <span 
            className="text-sm font-medium"
            style={{ color: theme === 'dark' ? 'white' : 'rgba(0, 0, 0, 0.8)' }}
          >
            {monthName}
          </span>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={nextMonth}
            className="p-1 rounded-lg"
            style={{ color: theme === 'dark' ? 'white' : 'rgba(0, 0, 0, 0.7)' }}
          >
            <ChevronRight className="w-5 h-5" />
          </motion.button>
        </div>

        {/* Day Headers */}
        <div className="grid grid-cols-7 gap-1 mb-2">
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, i) => (
            <div 
              key={i}
              className="text-xs text-center py-1"
              style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.5)' }}
            >
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-1">
          {days.map((day, i) => (
            <div
              key={i}
              className={`
                text-xs text-center py-1.5 rounded-lg cursor-pointer
                ${isToday(day) ? 'bg-purple-500 text-white font-medium' : ''}
                ${day && !isToday(day) ? 'hover:bg-white/10' : ''}
              `}
              style={{ 
                color: day 
                  ? (isToday(day) ? 'white' : (theme === 'dark' ? 'rgba(255, 255, 255, 0.8)' : 'rgba(0, 0, 0, 0.8)'))
                  : 'transparent'
              }}
            >
              {day}
            </div>
          ))}
        </div>

        {/* Time Display */}
        <div 
          className="mt-4 pt-4 border-t text-center"
          style={{ borderColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)' }}
        >
          <div 
            className="text-2xl font-light"
            style={{ color: theme === 'dark' ? 'white' : 'rgba(0, 0, 0, 0.8)' }}
            suppressHydrationWarning
          >
            {today.toLocaleTimeString('en-US', { 
              hour: 'numeric', 
              minute: '2-digit',
              second: '2-digit',
              hour12: true 
            })}
          </div>
        </div>
      </div>
    </Panel>
  )
}

export function Taskbar() {
  const { 
    theme, 
    toggleTheme,
    openApp
  } = useDesktopStore()
  const [mounted, setMounted] = useState(false)
  const [currentTime, setCurrentTime] = useState<Date | null>(null)
  const timerRef = useRef<NodeJS.Timeout | null>(null)
  const mountedRef = useRef(false)

  // Panel states
  const [startMenuOpen, setStartMenuOpen] = useState(false)
  const [volumeOpen, setVolumeOpen] = useState(false)
  const [wifiOpen, setWifiOpen] = useState(false)
  const [batteryOpen, setBatteryOpen] = useState(false)
  const [calendarOpen, setCalendarOpen] = useState(false)

  useEffect(() => {
    mountedRef.current = true
    timerRef.current = setInterval(() => {
      if (mountedRef.current) {
        setCurrentTime(new Date())
        setMounted(true)
      }
    }, 1000)
    
    const timeoutId = setTimeout(() => {
      if (mountedRef.current) {
        setCurrentTime(new Date())
        setMounted(true)
      }
    }, 0)
    
    return () => {
      mountedRef.current = false
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
      clearTimeout(timeoutId)
    }
  }, [])

  const closeAllPanelsExcept = (keepOpen: string) => {
    if (keepOpen !== 'start') setStartMenuOpen(false)
    if (keepOpen !== 'volume') setVolumeOpen(false)
    if (keepOpen !== 'wifi') setWifiOpen(false)
    if (keepOpen !== 'battery') setBatteryOpen(false)
    if (keepOpen !== 'calendar') setCalendarOpen(false)
  }

  const panelPosition = { bottom: 60, right: 8 }

  return (
    <>
      <motion.div
        initial={{ y: 60 }}
        animate={{ y: 0 }}
        className="fixed bottom-0 left-0 right-0 h-12 z-[9999] flex items-center justify-between px-2"
        style={{
          background: theme === 'dark' 
            ? 'rgba(0, 0, 0, 0.6)' 
            : 'rgba(255, 255, 255, 0.7)',
          backdropFilter: 'blur(20px)',
          borderTop: theme === 'dark' 
            ? '1px solid rgba(255, 255, 255, 0.1)' 
            : '1px solid rgba(0, 0, 0, 0.1)',
        }}
      >
        {/* Left Section - Start Button + Search */}
        <div className="flex items-center gap-2">
          {/* Start Button - Classic Style */}
          <motion.button
            data-start-button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={(e) => {
              e.stopPropagation()
              if (!startMenuOpen) {
                closeAllPanelsExcept('start')
              }
              setStartMenuOpen(!startMenuOpen)
            }}
            className="relative flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg overflow-hidden"
            style={{
              background: startMenuOpen 
                ? (theme === 'dark' 
                    ? 'linear-gradient(135deg, rgba(99, 102, 241, 0.3) 0%, rgba(139, 92, 246, 0.3) 100%)'
                    : 'linear-gradient(135deg, rgba(99, 102, 241, 0.15) 0%, rgba(139, 92, 246, 0.15) 100%)')
                : (theme === 'dark' 
                    ? 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)'
                    : 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)'),
              boxShadow: startMenuOpen
                ? '0 0 15px rgba(99, 102, 241, 0.4), inset 0 0 15px rgba(255, 255, 255, 0.1)'
                : '0 2px 10px rgba(99, 102, 241, 0.4)',
              border: theme === 'dark' 
                ? '1px solid rgba(255, 255, 255, 0.1)' 
                : '1px solid rgba(255, 255, 255, 0.2)',
            }}
          >
            {/* Animated glow effect */}
            <motion.div
              animate={{
                opacity: [0.5, 1, 0.5],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="absolute inset-0 rounded-lg"
              style={{
                background: 'radial-gradient(circle at center, rgba(255,255,255,0.2) 0%, transparent 70%)',
              }}
            />
            
            {/* Classic Windows-style logo */}
            <div className="relative flex items-center gap-1">
              <div className="grid grid-cols-2 gap-0.5">
                <motion.div 
                  animate={{ rotate: [0, -5, 0, 5, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                  className="w-2 h-2 rounded-sm bg-white"
                />
                <motion.div 
                  animate={{ rotate: [0, 5, 0, -5, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 0.1 }}
                  className="w-2 h-2 rounded-sm bg-white"
                />
                <motion.div 
                  animate={{ rotate: [0, 5, 0, -5, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 0.2 }}
                  className="w-2 h-2 rounded-sm bg-white"
                />
                <motion.div 
                  animate={{ rotate: [0, -5, 0, 5, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
                  className="w-2 h-2 rounded-sm bg-white"
                />
              </div>
              <span className="text-white font-semibold text-xs tracking-wide">Start</span>
            </div>
          </motion.button>

          {/* Search Bar */}
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full"
            style={{
              background: theme === 'dark' 
                ? 'rgba(255, 255, 255, 0.1)' 
                : 'rgba(0, 0, 0, 0.05)',
            }}
          >
            <Search className="w-4 h-4 opacity-50" style={{ color: theme === 'dark' ? 'white' : 'black' }} />
            <input
              type="text"
              placeholder="Search..."
              className="bg-transparent outline-none text-sm w-32"
              style={{ color: theme === 'dark' ? 'white' : 'black' }}
            />
          </motion.div>
        </div>

        {/* Right Section - System Tray */}
        <div className="flex items-center gap-1">
          {/* System Icons */}
          <div className="flex items-center gap-0.5">
            {/* Volume Button */}
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => {
                closeAllPanelsExcept('volume')
                setVolumeOpen(!volumeOpen)
              }}
              className="p-1.5 rounded transition-colors"
              style={{ 
                color: theme === 'dark' ? 'white' : 'rgba(0, 0, 0, 0.7)',
                background: volumeOpen ? (theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)') : 'transparent'
              }}
            >
              <Volume2 className="w-4 h-4" />
            </motion.button>
            
            {/* WiFi Button */}
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => {
                closeAllPanelsExcept('wifi')
                setWifiOpen(!wifiOpen)
              }}
              className="p-1.5 rounded transition-colors"
              style={{ 
                color: theme === 'dark' ? 'white' : 'rgba(0, 0, 0, 0.7)',
                background: wifiOpen ? (theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)') : 'transparent'
              }}
            >
              <Wifi className="w-4 h-4" />
            </motion.button>

            {/* Battery Button */}
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => {
                closeAllPanelsExcept('battery')
                setBatteryOpen(!batteryOpen)
              }}
              className="p-1.5 rounded transition-colors"
              style={{ 
                color: theme === 'dark' ? 'white' : 'rgba(0, 0, 0, 0.7)',
                background: batteryOpen ? (theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)') : 'transparent'
              }}
            >
              <Battery className="w-4 h-4" />
            </motion.button>

            {/* Theme Toggle */}
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={toggleTheme}
              className="p-1.5 rounded transition-colors"
              style={{ color: theme === 'dark' ? 'white' : 'rgba(0, 0, 0, 0.7)' }}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </motion.button>
          </div>

          {/* Divider */}
          <div 
            className="w-px h-6 mx-1"
            style={{ background: theme === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.2)' }}
          />

          {/* Time & Date */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            onClick={() => {
              closeAllPanelsExcept('calendar')
              setCalendarOpen(!calendarOpen)
            }}
            className="flex flex-col items-end px-2 py-1 rounded-lg cursor-pointer"
            style={{ 
              background: calendarOpen ? (theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)') : 'transparent'
            }}
          >
            <span 
              className="text-xs font-medium" 
              suppressHydrationWarning
              style={{ color: theme === 'dark' ? 'white' : 'rgba(0, 0, 0, 0.8)' }}
            >
              {mounted && currentTime ? formatTime(currentTime) : '--:-- --'}
            </span>
            <span 
              className="text-xs opacity-70" 
              suppressHydrationWarning
              style={{ color: theme === 'dark' ? 'white' : 'rgba(0, 0, 0, 0.6)' }}
            >
              {mounted && currentTime ? formatDate(currentTime) : '--/--/----'}
            </span>
          </motion.button>
        </div>
      </motion.div>

      {/* Start Menu */}
      <StartMenu 
        isOpen={startMenuOpen}
        onClose={() => setStartMenuOpen(false)}
        theme={theme}
        openApp={openApp}
      />

      {/* Panels */}
      <VolumePanel 
        isOpen={volumeOpen} 
        onClose={() => setVolumeOpen(false)} 
        position={panelPosition}
        theme={theme}
      />
      <WiFiPanel 
        isOpen={wifiOpen} 
        onClose={() => setWifiOpen(false)} 
        position={panelPosition}
        theme={theme}
      />
      <BatteryPanel 
        isOpen={batteryOpen} 
        onClose={() => setBatteryOpen(false)} 
        position={panelPosition}
        theme={theme}
      />
      <CalendarPanel 
        isOpen={calendarOpen} 
        onClose={() => setCalendarOpen(false)} 
        position={panelPosition}
        theme={theme}
        currentDate={currentTime}
      />
    </>
  )
}
