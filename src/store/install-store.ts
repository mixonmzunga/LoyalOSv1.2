import { create } from 'zustand'

export type InstallStep = 
  | 'welcome' 
  | 'preferences' 
  | 'theme' 
  | 'account' 
  | 'profileImage' 
  | 'security' 
  | 'disk' 
  | 'installing' 
  | 'complete'

export interface DiskInfo {
  id: string
  name: string
  type: 'HDD' | 'SSD' | 'Removable'
  size: string
  available: boolean
}

// Password strength levels
export type PasswordStrength = 'weak' | 'medium' | 'strong' | 'very-strong'

interface InstallState {
  // Navigation
  currentStep: InstallStep
  
  // Step 1: Preferences (Language, Region, Keyboard)
  language: string
  currency: string
  keyboard: string
  
  // Step 2: Theme Selection
  theme: 'light' | 'dark' | 'auto'
  accentColor: string
  
  // Step 3: Account Creation
  username: string
  displayName: string
  password: string
  confirmPassword: string
  userRole: 'admin' | 'standard'
  deviceName: string
  
  // Step 4: Profile Image
  profileImage: string | null  // base64 or avatar ID
  profileImageType: 'upload' | 'camera' | 'avatar'
  
  // Step 5: Security
  hasPassword: boolean
  patternLock: number[] | null  // Pattern points for grid lock
  biometricsEnabled: boolean
  
  // Step 6: Disk Selection
  selectedDisk: string | null
  disks: DiskInfo[]
  
  // Installation Progress
  installProgress: number
  installPhase: string
  
  // Actions
  setStep: (step: InstallStep) => void
  nextStep: () => void
  prevStep: () => void
  
  // Preferences
  setLanguage: (lang: string) => void
  setCurrency: (currency: string) => void
  setKeyboard: (keyboard: string) => void
  
  // Theme
  setTheme: (theme: 'light' | 'dark' | 'auto') => void
  setAccentColor: (color: string) => void
  
  // Account
  setUsername: (username: string) => void
  setDisplayName: (name: string) => void
  setPassword: (password: string) => void
  setConfirmPassword: (password: string) => void
  setUserRole: (role: 'admin' | 'standard') => void
  setDeviceName: (name: string) => void
  
  // Profile Image
  setProfileImage: (image: string | null) => void
  setProfileImageType: (type: 'upload' | 'camera' | 'avatar') => void
  
  // Security
  setHasPassword: (has: boolean) => void
  setPatternLock: (pattern: number[] | null) => void
  setBiometricsEnabled: (enabled: boolean) => void
  
  // Disk
  setSelectedDisk: (diskId: string) => void
  
  // Installation
  startInstall: () => void
  setInstallProgress: (progress: number, phase?: string) => void
  
  // Utilities
  getPasswordStrength: () => PasswordStrength
  isAccountValid: () => boolean
  isProfileImageValid: () => boolean
  
  reset: () => void
}

const STEP_ORDER: InstallStep[] = [
  'welcome', 
  'preferences', 
  'theme', 
  'account', 
  'profileImage', 
  'security', 
  'disk', 
  'installing', 
  'complete'
]

const DEFAULT_DISKS: DiskInfo[] = [
  { id: 'disk-1', name: 'Local Disk (C:)', type: 'SSD', size: '256 GB', available: true },
  { id: 'disk-2', name: 'Local Disk (D:)', type: 'HDD', size: '1 TB', available: true },
  { id: 'disk-3', name: 'USB Drive', type: 'Removable', size: '32 GB', available: true },
]

const initialState = {
  currentStep: 'welcome' as InstallStep,
  
  language: 'en-GB',
  currency: 'USD',
  keyboard: 'en-US',
  
  theme: 'dark' as 'light' | 'dark' | 'auto',
  accentColor: '#F97316',
  
  username: '',
  displayName: '',
  password: '',
  confirmPassword: '',
  userRole: 'admin' as 'admin' | 'standard',
  deviceName: '',
  
  profileImage: null,
  profileImageType: 'avatar' as 'upload' | 'camera' | 'avatar',
  
  hasPassword: true,
  patternLock: null,
  biometricsEnabled: false,
  
  selectedDisk: null,
  disks: DEFAULT_DISKS,
  installProgress: 0,
  installPhase: '',
}

export const useInstallStore = create<InstallState>((set, get) => ({
  ...initialState,

  setStep: (step) => set({ currentStep: step }),

  nextStep: () => {
    const { currentStep } = get()
    const currentIndex = STEP_ORDER.indexOf(currentStep)
    if (currentIndex < STEP_ORDER.length - 1) {
      set({ currentStep: STEP_ORDER[currentIndex + 1] })
    }
  },

  prevStep: () => {
    const { currentStep } = get()
    const currentIndex = STEP_ORDER.indexOf(currentStep)
    if (currentIndex > 0) {
      set({ currentStep: STEP_ORDER[currentIndex - 1] })
    }
  },

  setLanguage: (lang) => set({ language: lang }),
  setCurrency: (currency) => set({ currency: currency }),
  setKeyboard: (keyboard) => set({ keyboard: keyboard }),
  
  setTheme: (theme) => set({ theme: theme }),
  setAccentColor: (color) => set({ accentColor: color }),
  
  setUsername: (username) => set({ username: username }),
  setDisplayName: (name) => set({ displayName: name }),
  setPassword: (password) => set({ password: password }),
  setConfirmPassword: (password) => set({ confirmPassword: password }),
  setUserRole: (role) => set({ userRole: role }),
  setDeviceName: (name) => set({ deviceName: name }),
  
  setProfileImage: (image) => set({ profileImage: image }),
  setProfileImageType: (type) => set({ profileImageType: type }),
  
  setHasPassword: (has) => set({ hasPassword: has }),
  setPatternLock: (pattern) => set({ patternLock: pattern }),
  setBiometricsEnabled: (enabled) => set({ biometricsEnabled: enabled }),
  
  setSelectedDisk: (diskId) => set({ selectedDisk: diskId }),

  startInstall: () => set({
    installProgress: 0,
    installPhase: 'Preparing installation...',
  }),

  setInstallProgress: (progress, phase) => set({
    installProgress: progress,
    installPhase: phase || get().installPhase,
  }),

  getPasswordStrength: () => {
    const { password } = get()
    if (!password) return 'weak'
    
    let score = 0
    if (password.length >= 8) score++
    if (password.length >= 12) score++
    if (/[A-Z]/.test(password)) score++
    if (/[a-z]/.test(password)) score++
    if (/[0-9]/.test(password)) score++
    if (/[^A-Za-z0-9]/.test(password)) score++
    
    if (score <= 2) return 'weak'
    if (score <= 3) return 'medium'
    if (score <= 4) return 'strong'
    return 'very-strong'
  },

  isAccountValid: () => {
    const { username, password, confirmPassword, deviceName, hasPassword } = get()
    
    if (!username || username.length < 3) return false
    if (!deviceName || deviceName.length < 1) return false
    if (hasPassword) {
      if (password.length < 4) return false
      if (password !== confirmPassword) return false
    }
    return true
  },

  isProfileImageValid: () => {
    const { profileImage } = get()
    return profileImage !== null
  },

  reset: () => set(initialState),
}))
