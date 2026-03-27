'use client'

import { useState, useMemo, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useDesktopStore, DEFAULT_WALLPAPERS } from '@/store/desktop-store'
import { useUserStore } from '@/store/user-store'
import { useOSStore } from '@/store/os-store'
import { useTheme } from '@/hooks/useTheme'
import { getAllThemes, Theme } from '@/lib/themes'
import { 
  User, 
  Wifi, 
  Bluetooth, 
  Monitor, 
  Volume2, 
  Battery,
  Palette,
  Bell,
  Shield,
  Keyboard,
  Mouse,
  Globe,
  Clock,
  Info,
  ChevronRight,
  Check,
  Moon,
  Sun,
  Search,
  Smartphone,
  Display,
  Eye,
  Zap,
  Lock,
  HardDrive,
  Trash2,
  RefreshCw,
  Power,
  WifiOff,
  VolumeX,
  Mic,
  Maximize,
  Layers,
  Type,
  MousePointer,
  Timer,
  Calendar,
  MapPin,
  Languages,
  Sparkles,
  Image as ImageIcon,
  Camera,
  Mail,
  Key,
  Fingerprint,
  Edit3,
  LogOut,
  ShieldCheck,
  EyeOff,
  MonitorSmartphone,
  Clock4,
  AlertTriangle,
  Trash,
  X,
  Upload
} from 'lucide-react'

interface SettingItem {
  id: string
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>
  label: string
  description: string
}

const settingCategories: SettingItem[] = [
  { id: 'account', icon: User, label: 'Account', description: 'User profile & security' },
  { id: 'network', icon: Wifi, label: 'Network', description: 'Wi-Fi, Ethernet, VPN' },
  { id: 'bluetooth', icon: Bluetooth, label: 'Bluetooth', description: 'Devices & connections' },
  { id: 'display', icon: Monitor, label: 'Display', description: 'Resolution & brightness' },
  { id: 'sound', icon: Volume2, label: 'Sound', description: 'Volume & outputs' },
  { id: 'power', icon: Battery, label: 'Power', description: 'Battery & power saving' },
  { id: 'appearance', icon: Palette, label: 'Appearance', description: 'Theme & customization' },
  { id: 'notifications', icon: Bell, label: 'Notifications', description: 'Alerts & sounds' },
  { id: 'privacy', icon: Shield, label: 'Privacy', description: 'Security settings' },
  { id: 'keyboard', icon: Keyboard, label: 'Keyboard', description: 'Layout & shortcuts' },
  { id: 'mouse', icon: Mouse, label: 'Mouse', description: 'Pointer & gestures' },
  { id: 'datetime', icon: Clock, label: 'Date & Time', description: 'Timezone & format' },
  { id: 'language', icon: Globe, label: 'Language', description: 'Region & language' },
  { id: 'storage', icon: HardDrive, label: 'Storage', description: 'Disk space & cleanup' },
  { id: 'about', icon: Info, label: 'About', description: 'System information' },
]

// Toggle switch component
function Toggle({ enabled, onChange, accentColor }: { enabled: boolean; onChange: () => void; accentColor?: string }) {
  return (
    <button
      onClick={onChange}
      className="w-11 h-6 rounded-full relative transition-colors"
      style={{ background: enabled ? (accentColor || 'var(--theme-accent)') : 'rgba(128, 128, 128, 0.3)' }}
    >
      <motion.div
        animate={{ x: enabled ? 20 : 2 }}
        className="w-5 h-5 rounded-full bg-white shadow-md absolute top-0.5"
      />
    </button>
  )
}

// Slider component
function Slider({ value, onChange, min = 0, max = 100, accentColor }: { value: number; onChange: (v: number) => void; min?: number; max?: number; accentColor?: string }) {
  return (
    <div className="flex items-center gap-3">
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(parseInt(e.target.value))}
        className="w-32 h-1.5 rounded-full appearance-none cursor-pointer"
        style={{ 
          background: `linear-gradient(to right, ${accentColor || 'var(--theme-accent)'} ${value}%, rgba(128,128,128,0.3) ${value}%)`,
        }}
      />
      <span className="text-xs w-8" style={{ color: 'var(--theme-text-muted)' }}>{value}%</span>
    </div>
  )
}

// Setting row component
function SettingRow({ 
  label, 
  description, 
  children 
}: { 
  label: string; 
  description?: string; 
  children: React.ReactNode 
}) {
  return (
    <div className="flex items-center justify-between py-3">
      <div>
        <p className="text-sm font-medium" style={{ color: 'var(--theme-text)' }}>{label}</p>
        {description && <p className="text-xs mt-0.5" style={{ color: 'var(--theme-text-muted)' }}>{description}</p>}
      </div>
      {children}
    </div>
  )
}

// Theme card component
function ThemeCard({ 
  theme, 
  isSelected, 
  onClick 
}: { 
  theme: Theme
  isSelected: boolean
  onClick: () => void 
}) {
  return (
    <motion.button
      whileHover={{ scale: 1.02, y: -2 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`relative flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all ${
        isSelected ? 'border-2' : 'border-transparent'
      }`}
      style={{ 
        background: 'var(--theme-bg-secondary)',
        borderColor: isSelected ? 'var(--theme-accent)' : 'var(--theme-border)',
      }}
    >
      {/* Preview */}
      <div 
        className="w-20 h-14 rounded-lg overflow-hidden relative shadow-lg"
        style={{ background: theme.preview?.primary || theme.colors.background }}
      >
        <div 
          className="absolute inset-x-0 bottom-0 h-2/3 rounded-b-lg"
          style={{ background: theme.preview?.secondary || theme.colors.backgroundSecondary }}
        />
        <div 
          className="absolute bottom-1 left-1/2 -translate-x-1/2 w-8 h-1.5 rounded-full"
          style={{ background: theme.preview?.accent || theme.colors.accent }}
        />
      </div>
      
      {/* Label */}
      <span className="text-xs font-medium" style={{ color: 'var(--theme-text)' }}>
        {theme.label}
      </span>
      
      {/* Selected check */}
      {isSelected && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center"
          style={{ background: 'var(--theme-accent)' }}
        >
          <Check className="w-3 h-3 text-white" />
        </motion.div>
      )}
    </motion.button>
  )
}

type WallpaperTab = 'desktop' | 'lockscreen'

export function SettingsApp() {
  const { 
    theme, 
    toggleTheme, 
    masterTheme,
    setMasterTheme,
    masterColors,
  } = useTheme()
  
  // Get wallpaper state from store directly
  const currentWallpaper = useDesktopStore(state => state.currentWallpaper)
  const setWallpaper = useDesktopStore(state => state.setWallpaper)
  const lockScreenWallpaper = useDesktopStore(state => state.lockScreenWallpaper)
  const setLockScreenWallpaper = useDesktopStore(state => state.setLockScreenWallpaper)
  
  // OS Store for authentication
  const osCurrentUser = useOSStore(state => state.currentUser)
  const osLogout = useOSStore(state => state.logout)
  const osLock = useOSStore(state => state.lock)
  const osUpdateUserAvatar = useOSStore(state => state.updateUserAvatar)
  const osUpdateUserInfo = useOSStore(state => state.updateUserInfo)
  const osChangePassword = useOSStore(state => state.changePassword)
  const osResetInstallation = useOSStore(state => state.resetInstallation)
  
  // User store for settings only (not for user data)
  const {
    settings,
    updateSettings,
  } = useUserStore()
  
  // Use OS user as current user (the one who logged in)
  const currentUser = osCurrentUser ? {
    id: osCurrentUser.id,
    firstName: osCurrentUser.displayName?.split(' ')[0] || 'User',
    lastName: osCurrentUser.displayName?.split(' ')[1] || '',
    email: `${osCurrentUser.username}@loyalos.com`,
    role: 'admin' as const,
    isActive: true,
    createdAt: Date.now(),
    avatar: osCurrentUser.avatar, // Use avatar from OS store
  } : null
  
  // Hydration state
  const [hydrated, setHydrated] = useState(false)
  
  useEffect(() => {
    // Wait for hydration
    const timer = setTimeout(() => setHydrated(true), 100)
    return () => clearTimeout(timer)
  }, [])
  
  const [selectedCategory, setSelectedCategory] = useState('account')
  const [searchQuery, setSearchQuery] = useState('')
  const [volume, setVolume] = useState(75)
  const [brightness, setBrightness] = useState(100)
  const [wifiEnabled, setWifiEnabled] = useState(true)
  const [bluetoothEnabled, setBluetoothEnabled] = useState(false)
  const [nightMode, setNightMode] = useState(false)
  const [doNotDisturb, setDoNotDisturb] = useState(false)
  const [locationServices, setLocationServices] = useState(true)
  const [wallpaperTab, setWallpaperTab] = useState<WallpaperTab>('desktop')
  
  // Account editing state
  const [isEditingProfile, setIsEditingProfile] = useState(false)
  const [editFirstName, setEditFirstName] = useState('')
  const [editLastName, setEditLastName] = useState('')
  const [editEmail, setEditEmail] = useState('')
  const [showPasswordForm, setShowPasswordForm] = useState(false)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordError, setPasswordError] = useState<string | null>(null)
  const [passwordSuccess, setPasswordSuccess] = useState(false)
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null)
  const [showAvatarPicker, setShowAvatarPicker] = useState(false)
  const [showUninstallConfirm, setShowUninstallConfirm] = useState(false)
  const [isUninstalling, setIsUninstalling] = useState(false)
  
  // Predefined avatar options
  const AVATAR_OPTIONS = [
    // Gradient avatars
    'gradient-blue',
    'gradient-purple',
    'gradient-green',
    'gradient-orange',
    'gradient-pink',
    'gradient-teal',
    // Emoji-style avatars
    'emoji-1',
    'emoji-2',
    'emoji-3',
    'emoji-4',
  ]
  
  const AVATAR_GRADIENTS: Record<string, string> = {
    'gradient-blue': 'linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%)',
    'gradient-purple': 'linear-gradient(135deg, #8B5CF6 0%, #6D28D9 100%)',
    'gradient-green': 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
    'gradient-orange': 'linear-gradient(135deg, #F97316 0%, #EA580C 100%)',
    'gradient-pink': 'linear-gradient(135deg, #EC4899 0%, #DB2777 100%)',
    'gradient-teal': 'linear-gradient(135deg, #14B8A6 0%, #0D9488 100%)',
  }
  
  // Handle file upload for custom avatar
  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        const base64 = reader.result as string
        osUpdateUserAvatar(base64)
        setShowAvatarPicker(false)
      }
      reader.readAsDataURL(file)
    }
  }
  
  // Handle predefined avatar selection
  const handleSelectAvatar = (avatarId: string) => {
    osUpdateUserAvatar(avatarId)
    setShowAvatarPicker(false)
  }
  
  // Render avatar content
  const renderAvatarContent = (avatar?: string, firstName?: string, lastName?: string, size: 'large' | 'small' = 'large') => {
    if (!avatar) {
      // Show initials
      const initials = `${firstName?.charAt(0) || 'U'}${lastName?.charAt(0) || ''}`.toUpperCase()
      return <span className={size === 'large' ? 'text-3xl' : 'text-sm'}>{initials}</span>
    }
    
    if (avatar.startsWith('gradient-')) {
      // It's a gradient avatar
      return null // The gradient will be applied as background
    }
    
    if (avatar.startsWith('data:')) {
      // It's a base64 image
      return (
        <img 
          src={avatar} 
          alt="Avatar" 
          className="w-full h-full object-cover rounded-2xl"
        />
      )
    }
    
    // Default to initials
    const initials = `${firstName?.charAt(0) || 'U'}${lastName?.charAt(0) || ''}`.toUpperCase()
    return <span className={size === 'large' ? 'text-3xl' : 'text-sm'}>{initials}</span>
  }
  
  // Get avatar background style
  const getAvatarStyle = (avatar?: string) => {
    if (!avatar) {
      return {
        background: `linear-gradient(135deg, ${masterColors.accent} 0%, #8B5CF6 100%)`,
        boxShadow: `0 8px 30px ${masterColors.accent}40`
      }
    }
    
    if (avatar.startsWith('gradient-')) {
      return {
        background: AVATAR_GRADIENTS[avatar] || AVATAR_GRADIENTS['gradient-blue'],
        boxShadow: `0 8px 30px rgba(0,0,0,0.2)`
      }
    }
    
    if (avatar.startsWith('data:')) {
      return {
        background: 'transparent',
        boxShadow: `0 8px 30px rgba(0,0,0,0.2)`
      }
    }
    
    return {
      background: `linear-gradient(135deg, ${masterColors.accent} 0%, #8B5CF6 100%)`,
      boxShadow: `0 8px 30px ${masterColors.accent}40`
    }
  }
  
  // Initialize edit form with current user data when editing starts
  const openEditProfile = () => {
    if (currentUser) {
      setEditFirstName(currentUser.firstName)
      setEditLastName(currentUser.lastName)
      setEditEmail(currentUser.email)
    }
    setIsEditingProfile(true)
  }
  
  // Get all available themes
  const allThemes = useMemo(() => getAllThemes(), [])
  const lightThemes = useMemo(() => allThemes.filter(t => t.mode === 'light'), [allThemes])
  const darkThemes = useMemo(() => allThemes.filter(t => t.mode === 'dark'), [allThemes])

  const filteredCategories = settingCategories.filter(cat =>
    cat.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
    cat.description.toLowerCase().includes(searchQuery.toLowerCase())
  )
  
  // Save profile changes
  const handleSaveProfile = () => {
    const displayName = `${editFirstName} ${editLastName}`.trim()
    osUpdateUserInfo(displayName)
    setIsEditingProfile(false)
  }
  
  // Handle password change
  const handleChangePassword = () => {
    setPasswordError(null)
    setPasswordSuccess(false)
    
    // Check if removing password (blank new password)
    const isRemovingPassword = newPassword === '' && confirmPassword === ''
    
    if (!isRemovingPassword) {
      // Validate for setting new password
      if (!currentPassword || !newPassword || !confirmPassword) {
        setPasswordError('All fields are required')
        return
      }
      
      if (newPassword !== confirmPassword) {
        setPasswordError('New passwords do not match')
        return
      }
      
      if (newPassword.length < 4) {
        setPasswordError('New password must be at least 4 characters')
        return
      }
    } else {
      // Removing password - still need current password if user has one
      if (osCurrentUser?.password && osCurrentUser.password !== '' && !currentPassword) {
        setPasswordError('Current password is required to remove password')
        return
      }
    }
    
    // Attempt to change password
    const result = osChangePassword(currentPassword, newPassword)
    
    if (result.success) {
      setPasswordSuccess(true)
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setTimeout(() => {
        setShowPasswordForm(false)
        setPasswordSuccess(false)
      }, 2000)
    } else {
      setPasswordError(result.error || 'Failed to change password')
    }
  }
  
  // Get role badge color
  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin': return masterColors.accent
      case 'standard': return '#10B981'
      case 'guest': return '#64748B'
      default: return masterColors.accent
    }
  }

  const renderSettingContent = () => {
    const accentColor = masterColors.accent

    switch (selectedCategory) {
      case 'account':
        return (
          <div className="p-6 max-w-3xl">
            <h2 className="text-2xl font-bold mb-6" style={{ color: 'var(--theme-text)' }}>Account</h2>
            
            {/* User Profile Card */}
            <div 
              className="rounded-2xl p-6 mb-6 relative overflow-hidden"
              style={{ 
                background: `linear-gradient(135deg, ${accentColor}15 0%, ${accentColor}05 100%)`,
                border: '1px solid var(--theme-border)'
              }}
            >
              <div className="flex items-start gap-5">
                {/* Avatar */}
                <div className="relative">
                  <div 
                    className="w-24 h-24 rounded-2xl flex items-center justify-center text-white shadow-xl overflow-hidden"
                    style={getAvatarStyle(currentUser?.avatar)}
                  >
                    {renderAvatarContent(currentUser?.avatar, currentUser?.firstName, currentUser?.lastName, 'large')}
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setShowAvatarPicker(true)}
                    className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full flex items-center justify-center shadow-lg"
                    style={{ background: accentColor }}
                  >
                    <Camera className="w-4 h-4 text-white" />
                  </motion.button>
                </div>
                
                {/* User Info */}
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className="text-xl font-bold" style={{ color: 'var(--theme-text)' }}>
                      {currentUser ? `${currentUser.firstName} ${currentUser.lastName}` : 'Unknown User'}
                    </h3>
                    <span 
                      className="px-2 py-0.5 rounded-full text-xs font-medium capitalize"
                      style={{ background: `${getRoleColor(currentUser?.role || 'standard')}20`, color: getRoleColor(currentUser?.role || 'standard') }}
                    >
                      {currentUser?.role || 'Standard'}
                    </span>
                  </div>
                  <p className="text-sm mb-3" style={{ color: 'var(--theme-text-muted)' }}>{currentUser?.email || 'No email'}</p>
                  <div className="flex gap-2">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={openEditProfile}
                      className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium"
                      style={{ background: accentColor, color: 'white' }}
                    >
                      <Edit3 className="w-4 h-4" />
                      Edit Profile
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => {
                        osLogout()
                      }}
                      className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium"
                      style={{ background: 'var(--theme-bg-secondary)', color: 'var(--theme-text)', border: '1px solid var(--theme-border)' }}
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </motion.button>
                  </div>
                </div>
              </div>
              
              {/* Edit Form */}
              <AnimatePresence>
                {isEditingProfile && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="mt-6 pt-6 border-t overflow-hidden"
                    style={{ borderColor: 'var(--theme-border)' }}
                  >
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-medium mb-1.5 block" style={{ color: 'var(--theme-text-muted)' }}>First Name</label>
                        <input 
                          type="text"
                          value={editFirstName}
                          onChange={(e) => setEditFirstName(e.target.value)}
                          className="w-full px-3 py-2.5 rounded-lg text-sm outline-none"
                          style={{ background: 'var(--theme-bg-secondary)', color: 'var(--theme-text)', border: '1px solid var(--theme-border)' }}
                        />
                      </div>
                      <div>
                        <label className="text-xs font-medium mb-1.5 block" style={{ color: 'var(--theme-text-muted)' }}>Last Name</label>
                        <input 
                          type="text"
                          value={editLastName}
                          onChange={(e) => setEditLastName(e.target.value)}
                          className="w-full px-3 py-2.5 rounded-lg text-sm outline-none"
                          style={{ background: 'var(--theme-bg-secondary)', color: 'var(--theme-text)', border: '1px solid var(--theme-border)' }}
                        />
                      </div>
                      <div className="col-span-2">
                        <label className="text-xs font-medium mb-1.5 block" style={{ color: 'var(--theme-text-muted)' }}>Email</label>
                        <input 
                          type="email"
                          value={editEmail}
                          onChange={(e) => setEditEmail(e.target.value)}
                          className="w-full px-3 py-2.5 rounded-lg text-sm outline-none"
                          style={{ background: 'var(--theme-bg-secondary)', color: 'var(--theme-text)', border: '1px solid var(--theme-border)' }}
                        />
                      </div>
                      <div className="col-span-2 flex justify-end gap-2 mt-2">
                        <button
                          onClick={() => setIsEditingProfile(false)}
                          className="px-4 py-2 rounded-lg text-sm"
                          style={{ background: 'var(--theme-bg-secondary)', color: 'var(--theme-text)' }}
                        >
                          Cancel
                        </button>
                        <button
                          onClick={handleSaveProfile}
                          className="px-4 py-2 rounded-lg text-sm text-white"
                          style={{ background: accentColor }}
                        >
                          Save Changes
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Account Settings Grid */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              {/* Security Card */}
              <div 
                className="rounded-xl p-5"
                style={{ background: 'var(--theme-bg-secondary)', border: '1px solid var(--theme-border)' }}
              >
                <div className="flex items-center gap-3 mb-4">
                  <div 
                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ background: `${accentColor}15` }}
                  >
                    <ShieldCheck className="w-5 h-5" style={{ color: accentColor }} />
                  </div>
                  <div>
                    <h4 className="font-medium" style={{ color: 'var(--theme-text)' }}>Security</h4>
                    <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>Password & authentication</p>
                  </div>
                </div>
                
                <div className="space-y-3">
                  {/* Change Password Row */}
                  <div 
                    className="p-3 rounded-lg cursor-pointer hover:opacity-80"
                    style={{ background: 'var(--theme-bg-tertiary)' }}
                    onClick={() => setShowPasswordForm(!showPasswordForm)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Key className="w-4 h-4" style={{ color: 'var(--theme-text-muted)' }} />
                        <span className="text-sm" style={{ color: 'var(--theme-text)' }}>Change Password</span>
                      </div>
                      <motion.div
                        animate={{ rotate: showPasswordForm ? 90 : 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <ChevronRight className="w-4 h-4" style={{ color: 'var(--theme-text-muted)' }} />
                      </motion.div>
                    </div>
                    
                    {/* Password Form */}
                    <AnimatePresence>
                      {showPasswordForm && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden mt-3"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="space-y-3 pt-3 border-t" style={{ borderColor: 'var(--theme-border)' }}>
                            {/* Success Message */}
                            {passwordSuccess && (
                              <motion.div
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="p-2 rounded-lg text-sm text-center"
                                style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10B981' }}
                              >
                                {newPassword === '' && confirmPassword === '' ? 'Password removed successfully!' : 'Password changed successfully!'}
                              </motion.div>
                            )}
                            
                            {/* Error Message */}
                            {passwordError && (
                              <motion.div
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="p-2 rounded-lg text-sm text-center"
                                style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#EF4444' }}
                              >
                                {passwordError}
                              </motion.div>
                            )}
                            
                            {/* Current Password */}
                            <div>
                              <label className="text-xs font-medium mb-1.5 block" style={{ color: 'var(--theme-text-muted)' }}>Current Password</label>
                              <div className="relative">
                                <input 
                                  type={showCurrentPassword ? 'text' : 'password'}
                                  value={currentPassword}
                                  onChange={(e) => setCurrentPassword(e.target.value)}
                                  placeholder="Enter current password"
                                  className="w-full px-3 py-2 pr-10 rounded-lg text-sm outline-none"
                                  style={{ background: 'var(--theme-bg-secondary)', color: 'var(--theme-text)', border: '1px solid var(--theme-border)' }}
                                />
                                <button
                                  type="button"
                                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1"
                                  style={{ color: 'var(--theme-text-muted)' }}
                                >
                                  {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                              </div>
                            </div>
                            
                            {/* New Password */}
                            <div>
                              <label className="text-xs font-medium mb-1.5 block" style={{ color: 'var(--theme-text-muted)' }}>New Password</label>
                              <div className="relative">
                                <input 
                                  type={showNewPassword ? 'text' : 'password'}
                                  value={newPassword}
                                  onChange={(e) => setNewPassword(e.target.value)}
                                  placeholder="Enter new password"
                                  className="w-full px-3 py-2 pr-10 rounded-lg text-sm outline-none"
                                  style={{ background: 'var(--theme-bg-secondary)', color: 'var(--theme-text)', border: '1px solid var(--theme-border)' }}
                                />
                                <button
                                  type="button"
                                  onClick={() => setShowNewPassword(!showNewPassword)}
                                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1"
                                  style={{ color: 'var(--theme-text-muted)' }}
                                >
                                  {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                              </div>
                              <p className="text-xs mt-1" style={{ color: 'var(--theme-text-muted)' }}>
                                Leave blank to remove password
                              </p>
                            </div>
                            
                            {/* Confirm Password */}
                            <div>
                              <label className="text-xs font-medium mb-1.5 block" style={{ color: 'var(--theme-text-muted)' }}>Confirm New Password</label>
                              <input 
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                placeholder="Confirm new password"
                                className="w-full px-3 py-2 rounded-lg text-sm outline-none"
                                style={{ background: 'var(--theme-bg-secondary)', color: 'var(--theme-text)', border: '1px solid var(--theme-border)' }}
                              />
                            </div>
                            
                            {/* Actions */}
                            <div className="flex justify-end gap-2 pt-2">
                              <button
                                onClick={() => {
                                  setShowPasswordForm(false)
                                  setCurrentPassword('')
                                  setNewPassword('')
                                  setConfirmPassword('')
                                  setPasswordError(null)
                                }}
                                className="px-3 py-1.5 rounded-lg text-sm"
                                style={{ background: 'var(--theme-bg-secondary)', color: 'var(--theme-text)' }}
                              >
                                Cancel
                              </button>
                              <button
                                onClick={handleChangePassword}
                                className="px-3 py-1.5 rounded-lg text-sm text-white"
                                style={{ background: newPassword === '' && confirmPassword === '' ? '#EF4444' : accentColor }}
                              >
                                {newPassword === '' && confirmPassword === '' ? 'Remove Password' : 'Change Password'}
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  
                  {/* Two-Factor Auth */}
                  <div 
                    className="flex items-center justify-between p-3 rounded-lg"
                    style={{ background: 'var(--theme-bg-tertiary)' }}
                  >
                    <div className="flex items-center gap-3">
                      <Fingerprint className="w-4 h-4" style={{ color: 'var(--theme-text-muted)' }} />
                      <div>
                        <span className="text-sm block" style={{ color: 'var(--theme-text)' }}>Two-Factor Auth</span>
                        <span className="text-xs" style={{ color: settings.twoFactorEnabled ? 'var(--theme-success)' : 'var(--theme-text-muted)' }}>
                          {settings.twoFactorEnabled ? 'Enabled' : 'Disabled'}
                        </span>
                      </div>
                    </div>
                    <Toggle 
                      enabled={settings.twoFactorEnabled} 
                      onChange={() => updateSettings({ twoFactorEnabled: !settings.twoFactorEnabled })} 
                      accentColor={accentColor} 
                    />
                  </div>
                </div>
              </div>
              
              {/* Sign-in Options Card */}
              <div 
                className="rounded-xl p-5"
                style={{ background: 'var(--theme-bg-secondary)', border: '1px solid var(--theme-border)' }}
              >
                <div className="flex items-center gap-3 mb-4">
                  <div 
                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ background: `${accentColor}15` }}
                  >
                    <LogOut className="w-5 h-5" style={{ color: accentColor }} />
                  </div>
                  <div>
                    <h4 className="font-medium" style={{ color: 'var(--theme-text)' }}>Sign-in Options</h4>
                    <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>Login preferences</p>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <div 
                    className="flex items-center justify-between p-3 rounded-lg"
                    style={{ background: 'var(--theme-bg-tertiary)' }}
                  >
                    <div className="flex items-center gap-3">
                      <Zap className="w-4 h-4" style={{ color: 'var(--theme-text-muted)' }} />
                      <span className="text-sm" style={{ color: 'var(--theme-text)' }}>Auto Login</span>
                    </div>
                    <Toggle 
                      enabled={settings.autoLogin} 
                      onChange={() => updateSettings({ autoLogin: !settings.autoLogin })} 
                      accentColor={accentColor} 
                    />
                  </div>
                  
                  <div 
                    className="flex items-center justify-between p-3 rounded-lg"
                    style={{ background: 'var(--theme-bg-tertiary)' }}
                  >
                    <div className="flex items-center gap-3">
                      <Lock className="w-4 h-4" style={{ color: 'var(--theme-text-muted)' }} />
                      <span className="text-sm" style={{ color: 'var(--theme-text)' }}>Show Lock Screen</span>
                    </div>
                    <Toggle 
                      enabled={settings.showLockScreen} 
                      onChange={() => updateSettings({ showLockScreen: !settings.showLockScreen })} 
                      accentColor={accentColor} 
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Lock Screen Settings */}
            <div 
              className="rounded-xl p-5 mb-6"
              style={{ background: 'var(--theme-bg-secondary)', border: '1px solid var(--theme-border)' }}
            >
              <div className="flex items-center gap-3 mb-4">
                <MonitorSmartphone className="w-5 h-5" style={{ color: accentColor }} />
                <h4 className="font-medium" style={{ color: 'var(--theme-text)' }}>Lock Screen & Sleep</h4>
              </div>
              
              <div className="space-y-1">
                <SettingRow label="Lock after sleep" description="Automatically lock when computer goes to sleep">
                  <Toggle 
                    enabled={settings.lockAfterSleep} 
                    onChange={() => updateSettings({ lockAfterSleep: !settings.lockAfterSleep })} 
                    accentColor={accentColor} 
                  />
                </SettingRow>
                <SettingRow label="Require password on wake" description="Ask for password when waking from sleep">
                  <Toggle 
                    enabled={settings.requirePasswordWake} 
                    onChange={() => updateSettings({ requirePasswordWake: !settings.requirePasswordWake })} 
                    accentColor={accentColor} 
                  />
                </SettingRow>
                <SettingRow label="Screen lock timeout" description="Lock screen after inactivity">
                  <select 
                    value={settings.lockTimeout}
                    onChange={(e) => updateSettings({ lockTimeout: parseInt(e.target.value) })}
                    className="px-3 py-1.5 rounded-lg text-sm outline-none"
                    style={{ background: 'var(--theme-bg-tertiary)', color: 'var(--theme-text)', border: '1px solid var(--theme-border)' }}
                  >
                    <option value={1}>1 minute</option>
                    <option value={5}>5 minutes</option>
                    <option value={10}>10 minutes</option>
                    <option value={30}>30 minutes</option>
                    <option value={0}>Never</option>
                  </select>
                </SettingRow>
              </div>
            </div>

            {/* Danger Zone */}
            <div 
              className="rounded-xl p-5"
              style={{ background: 'rgba(239, 68, 68, 0.05)', border: '1px solid rgba(239, 68, 68, 0.2)' }}
            >
              <div className="flex items-center gap-3 mb-4">
                <AlertTriangle className="w-5 h-5 text-red-500" />
                <h4 className="font-medium text-red-500">Danger Zone</h4>
              </div>
              
              <div className="space-y-4">
                {/* Uninstall OS */}
                <div className="flex items-center justify-between pb-4 border-b" style={{ borderColor: 'rgba(239, 68, 68, 0.2)' }}>
                  <div>
                    <p className="text-sm" style={{ color: 'var(--theme-text)' }}>Uninstall LoyalOS</p>
                    <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>Remove LoyalOS and return to installation screen</p>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setShowUninstallConfirm(true)}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-red-500 text-white"
                  >
                    <HardDrive className="w-4 h-4" />
                    Uninstall OS
                  </motion.button>
                </div>
                
                {/* Delete Account */}
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm" style={{ color: 'var(--theme-text)' }}>Delete Account</p>
                    <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>Permanently delete your account and all data</p>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      if (currentUser) {
                        setShowDeleteConfirm(currentUser.id)
                      }
                    }}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-red-500 text-white"
                  >
                    <Trash className="w-4 h-4" />
                    Delete Account
                  </motion.button>
                </div>
              </div>
            </div>
            
            {/* Avatar Picker Modal */}
            <AnimatePresence>
              {showAvatarPicker && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 flex items-center justify-center z-50"
                  style={{ background: 'rgba(0,0,0,0.6)' }}
                  onClick={() => setShowAvatarPicker(false)}
                >
                  <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.9, opacity: 0 }}
                    className="p-6 rounded-2xl max-w-md w-full mx-4"
                    style={{ 
                      background: 'var(--theme-bg)',
                      border: '1px solid var(--theme-border)',
                      boxShadow: '0 25px 50px rgba(0,0,0,0.3)'
                    }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-lg font-bold" style={{ color: 'var(--theme-text)' }}>Change Avatar</h3>
                      <button
                        onClick={() => setShowAvatarPicker(false)}
                        className="p-2 rounded-lg hover:opacity-70"
                        style={{ background: 'var(--theme-bg-secondary)' }}
                      >
                        <X className="w-4 h-4" style={{ color: 'var(--theme-text-muted)' }} />
                      </button>
                    </div>
                    
                    {/* Upload Custom Image */}
                    <div className="mb-6">
                      <label 
                        className="flex flex-col items-center justify-center p-6 rounded-xl border-2 border-dashed cursor-pointer hover:opacity-80 transition-opacity"
                        style={{ 
                          borderColor: 'var(--theme-border)',
                          background: 'var(--theme-bg-secondary)'
                        }}
                      >
                        <Upload className="w-8 h-8 mb-2" style={{ color: accentColor }} />
                        <span className="text-sm font-medium" style={{ color: 'var(--theme-text)' }}>
                          Upload Custom Image
                        </span>
                        <span className="text-xs mt-1" style={{ color: 'var(--theme-text-muted)' }}>
                          PNG, JPG up to 5MB
                        </span>
                        <input 
                          type="file" 
                          accept="image/*"
                          onChange={handleAvatarUpload}
                          className="hidden"
                        />
                      </label>
                    </div>
                    
                    {/* Divider */}
                    <div className="flex items-center gap-3 mb-6">
                      <div className="flex-1 h-px" style={{ background: 'var(--theme-border)' }} />
                      <span className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>or choose a preset</span>
                      <div className="flex-1 h-px" style={{ background: 'var(--theme-border)' }} />
                    </div>
                    
                    {/* Gradient Avatars */}
                    <div className="grid grid-cols-6 gap-3">
                      {Object.keys(AVATAR_GRADIENTS).map((gradientId) => (
                        <motion.button
                          key={gradientId}
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => handleSelectAvatar(gradientId)}
                          className={`w-12 h-12 rounded-xl ${currentUser?.avatar === gradientId ? 'ring-2 ring-offset-2' : ''}`}
                          style={{ 
                            background: AVATAR_GRADIENTS[gradientId],
                            ringColor: accentColor,
                            ringOffsetColor: 'var(--theme-bg)'
                          }}
                        >
                          {currentUser?.avatar === gradientId && (
                            <Check className="w-5 h-5 text-white mx-auto" />
                          )}
                        </motion.button>
                      ))}
                    </div>
                    
                    {/* Current Selection Preview */}
                    {currentUser?.avatar && currentUser.avatar.startsWith('data:') && (
                      <div className="mt-6 p-4 rounded-xl" style={{ background: 'var(--theme-bg-secondary)' }}>
                        <p className="text-xs mb-3" style={{ color: 'var(--theme-text-muted)' }}>Current Avatar</p>
                        <div className="flex items-center gap-4">
                          <div 
                            className="w-16 h-16 rounded-xl overflow-hidden"
                            style={getAvatarStyle(currentUser.avatar)}
                          >
                            {renderAvatarContent(currentUser.avatar, currentUser.firstName, currentUser.lastName, 'large')}
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium" style={{ color: 'var(--theme-text)' }}>
                              Custom Image
                            </p>
                            <button
                              onClick={() => updateAvatar('')}
                              className="text-xs mt-1 hover:underline"
                              style={{ color: accentColor }}
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
            
            {/* Uninstall Confirmation Modal */}
            <AnimatePresence>
              {showUninstallConfirm && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 flex items-center justify-center z-50"
                  style={{ background: 'rgba(0,0,0,0.6)' }}
                  onClick={() => !isUninstalling && setShowUninstallConfirm(false)}
                >
                  <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.9, opacity: 0 }}
                    className="p-6 rounded-2xl max-w-md w-full mx-4"
                    style={{ 
                      background: 'var(--theme-bg)',
                      border: '1px solid rgba(239, 68, 68, 0.3)',
                      boxShadow: '0 25px 50px rgba(0,0,0,0.3)'
                    }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center">
                        <AlertTriangle className="w-6 h-6 text-red-500" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold" style={{ color: 'var(--theme-text)' }}>Uninstall LoyalOS</h3>
                        <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>This action cannot be undone</p>
                      </div>
                    </div>
                    
                    <p className="text-sm mb-6" style={{ color: 'var(--theme-text-muted)' }}>
                      Are you sure you want to uninstall LoyalOS? This will remove all your data, settings, and return you to the installation screen.
                    </p>
                    
                    <div className="flex justify-end gap-3">
                      <button
                        onClick={() => !isUninstalling && setShowUninstallConfirm(false)}
                        disabled={isUninstalling}
                        className="px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50"
                        style={{ background: 'var(--theme-bg-secondary)', color: 'var(--theme-text)' }}
                      >
                        Cancel
                      </button>
                      <motion.button
                        whileHover={{ scale: isUninstalling ? 1 : 1.02 }}
                        whileTap={{ scale: isUninstalling ? 1 : 0.98 }}
                        onClick={async () => {
                          setIsUninstalling(true)
                          await osResetInstallation()
                          window.location.reload()
                        }}
                        disabled={isUninstalling}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-red-500 text-white disabled:opacity-50"
                      >
                        {isUninstalling ? (
                          <>
                            <motion.div
                              animate={{ rotate: 360 }}
                              transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                            >
                              <RefreshCw className="w-4 h-4" />
                            </motion.div>
                            Uninstalling...
                          </>
                        ) : (
                          <>
                            <HardDrive className="w-4 h-4" />
                            Uninstall OS
                          </>
                        )}
                      </motion.button>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )

      case 'appearance':
        return (
          <div className="p-6 max-w-2xl">
            <h2 className="text-2xl font-bold mb-6" style={{ color: 'var(--theme-text)' }}>Appearance</h2>
            
            {/* Master Theme Selection */}
            <div className="mb-8">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="w-4 h-4" style={{ color: accentColor }} />
                <h3 className="text-sm font-medium" style={{ color: 'var(--theme-text-muted)' }}>Theme</h3>
              </div>
              
              {/* Light Themes */}
              <div className="mb-4">
                <p className="text-xs mb-3 uppercase tracking-wider" style={{ color: 'var(--theme-text-faint)' }}>
                  Light Themes
                </p>
                <div className="grid grid-cols-4 gap-3">
                  {lightThemes.map((t) => (
                    <ThemeCard
                      key={t.name}
                      theme={t}
                      isSelected={masterTheme === t.name}
                      onClick={() => setMasterTheme(t.name)}
                    />
                  ))}
                </div>
              </div>
              
              {/* Dark Themes */}
              <div>
                <p className="text-xs mb-3 uppercase tracking-wider" style={{ color: 'var(--theme-text-faint)' }}>
                  Dark Themes
                </p>
                <div className="grid grid-cols-4 gap-3">
                  {darkThemes.map((t) => (
                    <ThemeCard
                      key={t.name}
                      theme={t}
                      isSelected={masterTheme === t.name}
                      onClick={() => setMasterTheme(t.name)}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Accent Color */}
            <div className="mb-8">
              <h3 className="text-sm font-medium mb-4" style={{ color: 'var(--theme-text-muted)' }}>Custom Accent</h3>
              <div className="flex gap-3 flex-wrap">
                {['#F97316', '#8B5CF6', '#06B6D4', '#10B981', '#F43F5E', '#3B82F6', '#F59E0B', '#EC4899'].map((color) => (
                  <motion.button
                    key={color}
                    whileHover={{ scale: 1.15 }}
                    whileTap={{ scale: 0.9 }}
                    className="w-10 h-10 rounded-full relative"
                    style={{ 
                      background: color,
                      boxShadow: `0 4px 15px ${color}40`,
                    }}
                  >
                    {masterColors.accent === color && (
                      <Check className="w-4 h-4 text-white absolute inset-0 m-auto" />
                    )}
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Wallpapers */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium" style={{ color: 'var(--theme-text-muted)' }}>Wallpaper</h3>
              </div>
              
              {/* Desktop / Lock Screen Tabs */}
              <div 
                className="flex rounded-lg p-1 mb-4"
                style={{ background: 'var(--theme-bg-secondary)' }}
              >
                <button
                  onClick={() => setWallpaperTab('desktop')}
                  className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-all"
                  style={{
                    background: wallpaperTab === 'desktop' 
                      ? accentColor 
                      : 'transparent',
                    color: wallpaperTab === 'desktop' 
                      ? 'white' 
                      : 'var(--theme-text-muted)',
                  }}
                >
                  <Monitor className="w-4 h-4" />
                  Desktop
                </button>
                <button
                  onClick={() => setWallpaperTab('lockscreen')}
                  className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-all"
                  style={{
                    background: wallpaperTab === 'lockscreen' 
                      ? accentColor 
                      : 'transparent',
                    color: wallpaperTab === 'lockscreen' 
                      ? 'white' 
                      : 'var(--theme-text-muted)',
                  }}
                >
                  <Lock className="w-4 h-4" />
                  Lock Screen
                </button>
              </div>

              {/* Current Wallpaper Preview */}
              <div className="flex items-center gap-3 mb-4 p-3 rounded-lg" style={{ background: 'var(--theme-bg-secondary)' }}>
                <div 
                  className="w-16 h-10 rounded-lg"
                  style={{ 
                    background: wallpaperTab === 'desktop' 
                      ? currentWallpaper?.value 
                      : (lockScreenWallpaper?.value || DEFAULT_WALLPAPERS[11].value)
                  }}
                />
                <div>
                  <p className="text-sm font-medium" style={{ color: 'var(--theme-text)' }}>
                    {wallpaperTab === 'desktop' ? 'Desktop Wallpaper' : 'Lock Screen Wallpaper'}
                  </p>
                  <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                    {wallpaperTab === 'desktop' ? currentWallpaper?.name : (lockScreenWallpaper?.name || DEFAULT_WALLPAPERS[11].name)}
                  </p>
                </div>
              </div>
              
              {/* Wallpaper Grid */}
              <div className="grid grid-cols-4 gap-3">
                {DEFAULT_WALLPAPERS.slice(0, 16).map((wp) => {
                  const isActive = wallpaperTab === 'desktop' 
                    ? currentWallpaper?.id === wp.id 
                    : lockScreenWallpaper?.id === wp.id
                  const handleSetWallpaper = wallpaperTab === 'desktop' 
                    ? () => setWallpaper(wp) 
                    : () => setLockScreenWallpaper(wp)
                  
                  return (
                    <motion.button
                      key={wp.id}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={handleSetWallpaper}
                      className={`aspect-video rounded-lg overflow-hidden border-2 transition-all ${
                        isActive ? '' : 'border-transparent'
                      }`}
                      style={{ 
                        background: wp.value,
                        borderColor: isActive ? accentColor : 'transparent',
                        boxShadow: isActive ? `0 0 15px ${accentColor}40` : 'none',
                      }}
                    >
                      {isActive && (
                        <div className="w-full h-full flex items-center justify-center bg-black/20">
                          <Check className="w-5 h-5 text-white drop-shadow-lg" />
                        </div>
                      )}
                    </motion.button>
                  )
                })}
              </div>
            </div>

            {/* Effects */}
            <div className="rounded-xl p-4" style={{ background: 'var(--theme-bg-secondary)', border: '1px solid var(--theme-border)' }}>
              <h3 className="text-sm font-medium mb-4" style={{ color: 'var(--theme-text)' }}>Visual Effects</h3>
              <SettingRow label="Window animations" description="Smooth window transitions">
                <Toggle enabled={true} onChange={() => {}} accentColor={accentColor} />
              </SettingRow>
              <SettingRow label="Blur effects" description="Background blur in windows">
                <Toggle enabled={true} onChange={() => {}} accentColor={accentColor} />
              </SettingRow>
              <SettingRow label="Transparency" description="Window transparency effects">
                <Toggle enabled={true} onChange={() => {}} accentColor={accentColor} />
              </SettingRow>
            </div>
          </div>
        )

      case 'display':
        return (
          <div className="p-6 max-w-2xl">
            <h2 className="text-2xl font-bold mb-6" style={{ color: 'var(--theme-text)' }}>Display</h2>
            
            <div className="rounded-xl p-4 mb-6" style={{ background: 'var(--theme-bg-secondary)', border: '1px solid var(--theme-border)' }}>
              <h3 className="text-sm font-medium mb-4" style={{ color: 'var(--theme-text)' }}>Brightness</h3>
              <div className="flex items-center gap-4">
                <Sun className="w-5 h-5" style={{ color: 'var(--theme-text-muted)' }} />
                <Slider value={brightness} onChange={setBrightness} accentColor={accentColor} />
              </div>
            </div>

            <div className="rounded-xl p-4 mb-6" style={{ background: 'var(--theme-bg-secondary)', border: '1px solid var(--theme-border)' }}>
              <h3 className="text-sm font-medium mb-4" style={{ color: 'var(--theme-text)' }}>Resolution</h3>
              <select 
                className="w-full p-3 rounded-lg text-sm outline-none"
                style={{ 
                  background: 'var(--theme-bg-tertiary)',
                  color: 'var(--theme-text)',
                  border: '1px solid var(--theme-border)'
                }}
              >
                <option>1920 x 1080 (Recommended)</option>
                <option>2560 x 1440</option>
                <option>3840 x 2160 (4K)</option>
              </select>
            </div>

            <div className="rounded-xl p-4" style={{ background: 'var(--theme-bg-secondary)', border: '1px solid var(--theme-border)' }}>
              <SettingRow label="Night Mode" description="Reduce blue light in the evening">
                <Toggle enabled={nightMode} onChange={() => setNightMode(!nightMode)} accentColor={accentColor} />
              </SettingRow>
              <SettingRow label="Auto-brightness" description="Adjust brightness automatically">
                <Toggle enabled={false} onChange={() => {}} accentColor={accentColor} />
              </SettingRow>
              <SettingRow label="HDR" description="High dynamic range display">
                <Toggle enabled={true} onChange={() => {}} accentColor={accentColor} />
              </SettingRow>
            </div>
          </div>
        )

      case 'sound':
        return (
          <div className="p-6 max-w-2xl">
            <h2 className="text-2xl font-bold mb-6" style={{ color: 'var(--theme-text)' }}>Sound</h2>
            
            <div className="rounded-xl p-4 mb-6" style={{ background: 'var(--theme-bg-secondary)', border: '1px solid var(--theme-border)' }}>
              <h3 className="text-sm font-medium mb-4" style={{ color: 'var(--theme-text)' }}>Output Volume</h3>
              <div className="flex items-center gap-4">
                <VolumeX className="w-5 h-5" style={{ color: 'var(--theme-text-muted)' }} />
                <Slider value={volume} onChange={setVolume} accentColor={accentColor} />
                <Volume2 className="w-5 h-5" style={{ color: 'var(--theme-text-muted)' }} />
              </div>
            </div>

            <div className="rounded-xl p-4 mb-6" style={{ background: 'var(--theme-bg-secondary)', border: '1px solid var(--theme-border)' }}>
              <h3 className="text-sm font-medium mb-4" style={{ color: 'var(--theme-text)' }}>Input Volume</h3>
              <div className="flex items-center gap-4">
                <Mic className="w-5 h-5" style={{ color: 'var(--theme-text-muted)' }} />
                <Slider value={80} onChange={() => {}} accentColor={accentColor} />
              </div>
            </div>

            <div className="rounded-xl p-4" style={{ background: 'var(--theme-bg-secondary)', border: '1px solid var(--theme-border)' }}>
              <h3 className="text-sm font-medium mb-4" style={{ color: 'var(--theme-text)' }}>Sound Effects</h3>
              <SettingRow label="Startup sound">
                <Toggle enabled={true} onChange={() => {}} accentColor={accentColor} />
              </SettingRow>
              <SettingRow label="Notification sounds">
                <Toggle enabled={true} onChange={() => {}} accentColor={accentColor} />
              </SettingRow>
              <SettingRow label="Click sounds">
                <Toggle enabled={false} onChange={() => {}} accentColor={accentColor} />
              </SettingRow>
            </div>
          </div>
        )

      case 'network':
        return (
          <div className="p-6 max-w-2xl">
            <h2 className="text-2xl font-bold mb-6" style={{ color: 'var(--theme-text)' }}>Network</h2>
            
            <div className="rounded-xl p-4 mb-6" style={{ background: 'var(--theme-bg-secondary)', border: '1px solid var(--theme-border)' }}>
              <SettingRow label="Wi-Fi" description="Connected to HomeNetwork">
                <Toggle enabled={wifiEnabled} onChange={() => setWifiEnabled(!wifiEnabled)} accentColor={accentColor} />
              </SettingRow>
            </div>

            {wifiEnabled && (
              <div className="rounded-xl p-4 mb-6" style={{ background: 'var(--theme-bg-secondary)', border: '1px solid var(--theme-border)' }}>
                <h3 className="text-sm font-medium mb-4" style={{ color: 'var(--theme-text)' }}>Available Networks</h3>
                {['HomeNetwork', 'Guest_WiFi', 'Office_5G', 'Neighbor_Net'].map((network, i) => (
                  <div key={network} className="flex items-center justify-between py-2">
                    <div className="flex items-center gap-3">
                      <Wifi className="w-4 h-4" style={{ color: 'var(--theme-text-muted)' }} />
                      <span className="text-sm" style={{ color: 'var(--theme-text)' }}>{network}</span>
                      {i === 0 && <span className="text-xs" style={{ color: 'var(--theme-success)' }}>Connected</span>}
                    </div>
                    <div className="flex items-center gap-1">
                      {[1,2,3,4].map(s => (
                        <div key={s} className={`w-1 rounded-sm`} 
                          style={{ 
                            height: `${s * 3}px`,
                            background: s <= (4-i) ? accentColor : 'var(--theme-text-faint)'
                          }} 
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="rounded-xl p-4" style={{ background: 'var(--theme-bg-secondary)', border: '1px solid var(--theme-border)' }}>
              <SettingRow label="Airplane Mode">
                <Toggle enabled={false} onChange={() => {}} accentColor={accentColor} />
              </SettingRow>
            </div>
          </div>
        )

      case 'notifications':
        return (
          <div className="p-6 max-w-2xl">
            <h2 className="text-2xl font-bold mb-6" style={{ color: 'var(--theme-text)' }}>Notifications</h2>
            
            <div className="rounded-xl p-4 mb-6" style={{ background: 'var(--theme-bg-secondary)', border: '1px solid var(--theme-border)' }}>
              <SettingRow label="Do Not Disturb" description="Silence all notifications">
                <Toggle enabled={doNotDisturb} onChange={() => setDoNotDisturb(!doNotDisturb)} accentColor={accentColor} />
              </SettingRow>
            </div>

            <div className="rounded-xl p-4 mb-6" style={{ background: 'var(--theme-bg-secondary)', border: '1px solid var(--theme-border)' }}>
              <h3 className="text-sm font-medium mb-4" style={{ color: 'var(--theme-text)' }}>Application Notifications</h3>
              {['Mail', 'Messages', 'Calendar', 'News', 'App Store'].map(app => (
                <SettingRow key={app} label={app}>
                  <Toggle enabled={true} onChange={() => {}} accentColor={accentColor} />
                </SettingRow>
              ))}
            </div>

            <div className="rounded-xl p-4" style={{ background: 'var(--theme-bg-secondary)', border: '1px solid var(--theme-border)' }}>
              <h3 className="text-sm font-medium mb-4" style={{ color: 'var(--theme-text)' }}>Notification Style</h3>
              <SettingRow label="Show previews" description="Display message content">
                <Toggle enabled={true} onChange={() => {}} accentColor={accentColor} />
              </SettingRow>
              <SettingRow label="Sound alerts">
                <Toggle enabled={true} onChange={() => {}} accentColor={accentColor} />
              </SettingRow>
              <SettingRow label="Badge app icons">
                <Toggle enabled={true} onChange={() => {}} accentColor={accentColor} />
              </SettingRow>
            </div>
          </div>
        )

      case 'privacy':
        return (
          <div className="p-6 max-w-2xl">
            <h2 className="text-2xl font-bold mb-6" style={{ color: 'var(--theme-text)' }}>Privacy & Security</h2>
            
            <div className="rounded-xl p-4 mb-6" style={{ background: 'var(--theme-bg-secondary)', border: '1px solid var(--theme-border)' }}>
              <SettingRow label="Location Services">
                <Toggle enabled={locationServices} onChange={() => setLocationServices(!locationServices)} accentColor={accentColor} />
              </SettingRow>
              <SettingRow label="Camera access">
                <Toggle enabled={true} onChange={() => {}} accentColor={accentColor} />
              </SettingRow>
              <SettingRow label="Microphone access">
                <Toggle enabled={true} onChange={() => {}} accentColor={accentColor} />
              </SettingRow>
            </div>

            <div className="rounded-xl p-4 mb-6" style={{ background: 'var(--theme-bg-secondary)', border: '1px solid var(--theme-border)' }}>
              <h3 className="text-sm font-medium mb-4" style={{ color: 'var(--theme-text)' }}>Security</h3>
              <SettingRow label="Firewall">
                <Toggle enabled={true} onChange={() => {}} accentColor={accentColor} />
              </SettingRow>
              <SettingRow label="Automatic updates">
                <Toggle enabled={true} onChange={() => {}} accentColor={accentColor} />
              </SettingRow>
            </div>

            <div className="rounded-xl p-4" style={{ background: 'var(--theme-bg-secondary)', border: '1px solid var(--theme-border)' }}>
              <h3 className="text-sm font-medium mb-4" style={{ color: 'var(--theme-text)' }}>Data</h3>
              <SettingRow label="Analytics sharing">
                <Toggle enabled={false} onChange={() => {}} accentColor={accentColor} />
              </SettingRow>
              <SettingRow label="Personalized ads">
                <Toggle enabled={false} onChange={() => {}} accentColor={accentColor} />
              </SettingRow>
            </div>
          </div>
        )

      case 'datetime':
        return (
          <div className="p-6 max-w-2xl">
            <h2 className="text-2xl font-bold mb-6" style={{ color: 'var(--theme-text)' }}>Date & Time</h2>
            
            <div className="rounded-xl p-4 mb-6 text-center" style={{ background: 'var(--theme-bg-secondary)', border: '1px solid var(--theme-border)' }}>
              <div className="py-4">
                <p className="text-5xl font-light mb-2" style={{ color: 'var(--theme-text)' }}>
                  {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
                <p className="text-lg" style={{ color: 'var(--theme-text-muted)' }}>
                  {new Date().toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                </p>
              </div>
            </div>

            <div className="rounded-xl p-4" style={{ background: 'var(--theme-bg-secondary)', border: '1px solid var(--theme-border)' }}>
              <SettingRow label="Set automatically">
                <Toggle enabled={true} onChange={() => {}} accentColor={accentColor} />
              </SettingRow>
              <SettingRow label="24-hour format">
                <Toggle enabled={false} onChange={() => {}} accentColor={accentColor} />
              </SettingRow>
              <SettingRow label="Time zone" description="America/New_York">
                <ChevronRight className="w-5 h-5" style={{ color: 'var(--theme-text-muted)' }} />
              </SettingRow>
            </div>
          </div>
        )

      case 'about':
        return (
          <div className="p-6 max-w-2xl">
            <h2 className="text-2xl font-bold mb-6" style={{ color: 'var(--theme-text)' }}>About</h2>
            
            <div className="rounded-xl p-6 mb-6 text-center" style={{ background: 'var(--theme-bg-secondary)', border: '1px solid var(--theme-border)' }}>
              <div 
                className="w-20 h-20 rounded-2xl mx-auto mb-4 flex items-center justify-center text-3xl font-bold text-white"
                style={{ background: `linear-gradient(135deg, ${accentColor} 0%, #EC4899 100%)` }}
              >
                L
              </div>
              <h3 className="text-xl font-bold mb-1" style={{ color: 'var(--theme-text)' }}>LoyalOS</h3>
              <p className="text-sm" style={{ color: 'var(--theme-text-muted)' }}>Version 1.0.0 (Build 2024)</p>
            </div>

            <div className="rounded-xl p-4" style={{ background: 'var(--theme-bg-secondary)', border: '1px solid var(--theme-border)' }}>
              {[
                { label: 'Kernel', value: '6.1.0-loyalos' },
                { label: 'Processor', value: 'Intel Core i7-12700K' },
                { label: 'Memory', value: '32 GB DDR5' },
                { label: 'Graphics', value: 'NVIDIA RTX 4080' },
                { label: 'Storage', value: '1 TB NVMe SSD' },
                { label: 'Uptime', value: '3 hours, 24 minutes' },
              ].map(item => (
                <div key={item.label} className="flex items-center justify-between py-2">
                  <span className="text-sm" style={{ color: 'var(--theme-text-muted)' }}>{item.label}</span>
                  <span className="text-sm" style={{ color: 'var(--theme-text)' }}>{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        )

      default:
        return (
          <div className="flex items-center justify-center h-full">
            <p style={{ color: 'var(--theme-text-muted)' }}>
              Select a category to view settings
            </p>
          </div>
        )
    }
  }

  const accentColor = masterColors.accent

  return (
    <div className="flex h-full" style={{ background: 'var(--theme-bg)', color: 'var(--theme-text)' }}>
      {/* Sidebar */}
      <div 
        className="w-72 border-r overflow-y-auto shrink-0"
        style={{ 
          borderColor: 'var(--theme-border)',
          background: 'var(--theme-bg-secondary)',
        }}
      >
        <div className="p-4">
          {/* Search */}
          <div 
            className="flex items-center gap-2 px-3 py-2.5 rounded-xl mb-4"
            style={{ background: 'var(--theme-bg-tertiary)' }}
          >
            <Search className="w-4 h-4" style={{ color: 'var(--theme-text-muted)' }} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search settings..."
              className="flex-1 bg-transparent outline-none text-sm"
              style={{ color: 'var(--theme-text)' }}
            />
          </div>

          {/* Categories */}
          <div className="space-y-1">
            {filteredCategories.map((category) => (
              <motion.button
                key={category.id}
                whileHover={{ backgroundColor: 'var(--theme-bg-tertiary)' }}
                onClick={() => setSelectedCategory(category.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all ${
                  selectedCategory === category.id ? '' : ''
                }`}
                style={{ 
                  background: selectedCategory === category.id ? 'var(--theme-bg-tertiary)' : 'transparent'
                }}
              >
                <div 
                  className="w-8 h-8 rounded-lg flex items-center justify-center"
                  style={{ 
                    background: selectedCategory === category.id ? accentColor : 'var(--theme-bg-tertiary)',
                    color: selectedCategory === category.id ? 'white' : 'var(--theme-text)',
                  }}
                >
                  <category.icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0 text-left">
                  <p className="text-sm font-medium" style={{ color: 'var(--theme-text)' }}>
                    {category.label}
                  </p>
                  <p className="text-xs truncate" style={{ color: 'var(--theme-text-muted)' }}>
                    {category.description}
                  </p>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedCategory}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
          >
            {renderSettingContent()}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
