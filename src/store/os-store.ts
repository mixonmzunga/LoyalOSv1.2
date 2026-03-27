import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type OSPhase = 'install' | 'login' | 'desktop' | 'lock' | 'shutdown'

export interface OSUser {
  id: string
  username: string
  password: string
  displayName: string
  avatar?: string
}

export interface OSSettings {
  language: string
  region: string
  keyboardLayout: string
  timezone: string
  computerName: string
  theme: 'light' | 'dark' | 'auto'
  accentColor: string
}

export const DEFAULT_USERS: OSUser[] = []

interface OSState {
  // Installation - synced with database
  isInstalled: boolean
  isLoading: boolean

  // Phase
  phase: OSPhase
  bootProgress: number
  isBooting: boolean

  // User
  currentUser: OSUser | null
  users: OSUser[]
  loginError: string | null
  rememberUser: boolean
  savedUsername: string | null

  // Settings
  settings: OSSettings

  // Lock screen
  lockMessage: string | null

  // Security
  hasPatternLock: boolean
  biometricsEnabled: boolean

  // Actions
  setLoading: (loading: boolean) => void
  setInstalled: (installed: boolean) => void
  fetchInstallationStatus: () => Promise<void>
  resetInstallation: () => Promise<void>
  completeInstallation: (user: OSUser, settings: OSSettings) => Promise<void>
  startBoot: () => void
  completeBoot: () => void
  login: (username: string, password: string) => boolean
  logout: () => void
  lock: (message?: string) => void
  unlock: () => void
  shutdown: () => void
  setRememberUser: (remember: boolean) => void
  setLockMessage: (message: string | null) => void
  updateUserAvatar: (avatar: string) => void
  updateUserInfo: (displayName: string) => void
  changePassword: (currentPassword: string, newPassword: string) => { success: boolean; error?: string }
  updateSettings: (settings: Partial<OSSettings>) => void
}

export const useOSStore = create<OSState>()(
  persist(
    (set, get) => ({
      isInstalled: false,
      isLoading: true,
      phase: 'install',
      bootProgress: 100,
      isBooting: false,
      currentUser: null,
      users: DEFAULT_USERS,
      loginError: null,
      rememberUser: false,
      savedUsername: null,
      settings: {
        language: 'en-US',
        region: 'US',
        keyboardLayout: 'us',
        timezone: 'America/New_York',
        computerName: 'LoyalOS-PC',
        theme: 'dark',
        accentColor: '#F97316',
      },
      lockMessage: null,
      hasPatternLock: false,
      biometricsEnabled: false,

      setLoading: (loading) => set({ isLoading: loading }),

      setInstalled: (installed) => set({ isInstalled: installed }),

      fetchInstallationStatus: async () => {
        try {
          const response = await fetch('/api/install')
          const data = await response.json()
          
          if (data.isInstalled) {
            set({
              isInstalled: true,
              isLoading: false,
              phase: 'desktop',
              settings: {
                language: data.installation?.language || 'en-US',
                region: data.installation?.region || 'US',
                keyboardLayout: data.installation?.keyboardLayout || 'us',
                timezone: data.installation?.timezone || 'America/New_York',
                computerName: data.installation?.deviceName || 'LoyalOS-PC',
                theme: data.installation?.theme || 'dark',
                accentColor: data.installation?.accentColor || '#F97316',
              },
              currentUser: {
                id: 'user',
                username: data.installation?.username || 'user',
                password: '',
                displayName: data.installation?.displayName || 'User',
              },
              hasPatternLock: data.installation?.hasPatternLock || false,
              biometricsEnabled: data.installation?.biometricsEnabled || false,
            })
          } else {
            set({
              isInstalled: false,
              isLoading: false,
              phase: 'install',
            })
          }
        } catch (error) {
          console.error('Failed to fetch installation status:', error)
          set({ isLoading: false })
        }
      },

      resetInstallation: async () => {
        try {
          await fetch('/api/install/uninstall', { method: 'POST' })
          set({
            isInstalled: false,
            phase: 'install',
            currentUser: null,
            users: [],
            loginError: null,
            rememberUser: false,
            savedUsername: null,
            settings: {
              language: 'en-US',
              region: 'US',
              keyboardLayout: 'us',
              timezone: 'America/New_York',
              computerName: 'LoyalOS-PC',
              theme: 'dark',
              accentColor: '#F97316',
            },
            hasPatternLock: false,
            biometricsEnabled: false,
          })
        } catch (error) {
          console.error('Failed to reset installation:', error)
        }
      },

      completeInstallation: async (user, settings) => {
        try {
          await fetch('/api/install', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              username: user.username,
              displayName: user.displayName,
              language: settings.language,
              region: settings.region,
              keyboardLayout: settings.keyboardLayout,
              timezone: settings.timezone,
              computerName: settings.computerName,
              theme: settings.theme,
              accentColor: settings.accentColor,
            })
          })
          
          set({
            isInstalled: true,
            users: [user],
            currentUser: user,
            settings: settings,
            phase: 'desktop',
            loginError: null,
          })
        } catch (error) {
          console.error('Failed to complete installation:', error)
        }
      },

      startBoot: () => {
        const { savedUsername, rememberUser, users, currentUser, isInstalled } = get()

        if (!isInstalled) {
          set({ phase: 'install' })
          return
        }

        if (currentUser) {
          set({ phase: 'desktop' })
        } else if (rememberUser && savedUsername) {
          const user = users.find(u => u.username === savedUsername)
          set({
            phase: 'desktop',
            currentUser: user || null,
          })
        } else {
          set({ phase: 'login' })
        }
      },

      completeBoot: () => {
        const { savedUsername, rememberUser, users, currentUser, isInstalled } = get()

        if (!isInstalled) {
          set({ phase: 'install' })
          return
        }

        if (currentUser) {
          set({
            isBooting: false,
            phase: 'desktop',
          })
          return
        }

        set({
          isBooting: false,
          phase: rememberUser && savedUsername ? 'desktop' : 'login',
          currentUser: rememberUser && savedUsername
            ? users.find(u => u.username === savedUsername) || null
            : null,
        })
      },

      login: (username, password) => {
        const { users, rememberUser } = get()
        const user = users.find(
          u => u.username.toLowerCase() === username.toLowerCase()
        )

        if (!user) {
          set({ loginError: 'User not found' })
          return false
        }

        if (user.password !== '' && user.password !== password) {
          set({ loginError: 'Incorrect password' })
          return false
        }

        set({
          currentUser: user,
          phase: 'desktop',
          loginError: null,
          savedUsername: rememberUser ? user.username : null,
        })
        return true
      },

      logout: () => {
        set({
          currentUser: null,
          phase: 'login',
          loginError: null,
          savedUsername: null,
          rememberUser: false,
        })
      },

      lock: (message) => {
        set({
          phase: 'lock',
          lockMessage: message || null,
          loginError: null,
        })
      },

      unlock: () => {
        set({ phase: 'desktop', lockMessage: null })
      },

      shutdown: () => {
        set({
          phase: 'shutdown',
          currentUser: null,
          bootProgress: 0,
          loginError: null,
          savedUsername: null,
          rememberUser: false,
        })

        setTimeout(() => {
          const { isInstalled } = get()
          set({ phase: isInstalled ? 'login' : 'install' })
        }, 2000)
      },

      setRememberUser: (remember) => {
        set({ rememberUser: remember })
      },

      setLockMessage: (message) => {
        set({ lockMessage: message })
      },

      updateUserAvatar: (avatar: string) => {
        const { currentUser, users } = get()
        if (!currentUser) return

        const updatedUser = { ...currentUser, avatar }
        const updatedUsers = users.map(u => u.id === currentUser.id ? updatedUser : u)

        set({
          currentUser: updatedUser,
          users: updatedUsers
        })
      },

      updateUserInfo: (displayName: string) => {
        const { currentUser, users } = get()
        if (!currentUser) return

        const updatedUser = { ...currentUser, displayName }
        const updatedUsers = users.map(u => u.id === currentUser.id ? updatedUser : u)

        set({
          currentUser: updatedUser,
          users: updatedUsers
        })
      },

      changePassword: (currentPassword: string, newPassword: string) => {
        const { currentUser, users } = get()
        if (!currentUser) {
          return { success: false, error: 'No user logged in' }
        }

        if (newPassword === '') {
          if (currentUser.password !== '' && currentUser.password !== currentPassword) {
            return { success: false, error: 'Current password is incorrect' }
          }

          const updatedUser = { ...currentUser, password: '' }
          const updatedUsers = users.map(u => u.id === currentUser.id ? updatedUser : u)

          set({
            currentUser: updatedUser,
            users: updatedUsers
          })

          return { success: true }
        }

        if (currentUser.password !== currentPassword) {
          return { success: false, error: 'Current password is incorrect' }
        }

        if (newPassword.length < 4) {
          return { success: false, error: 'New password must be at least 4 characters' }
        }

        const updatedUser = { ...currentUser, password: newPassword }
        const updatedUsers = users.map(u => u.id === currentUser.id ? updatedUser : u)

        set({
          currentUser: updatedUser,
          users: updatedUsers
        })

        return { success: true }
      },

      updateSettings: (newSettings) => {
        set((state) => ({
          settings: { ...state.settings, ...newSettings }
        }))
      },
    }),
    {
      name: 'loyal-os-storage',
      partialize: (state) => ({
        rememberUser: state.rememberUser,
        savedUsername: state.savedUsername,
        currentUser: state.currentUser,
        settings: state.settings,
      }),
    }
  )
)
