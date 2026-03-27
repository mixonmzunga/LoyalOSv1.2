import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface User {
  id: string
  firstName: string
  lastName: string
  email: string
  avatar?: string
  role: 'admin' | 'standard' | 'guest'
  isActive: boolean
  createdAt: number
  lastLogin?: number
}

export interface UserSettings {
  // Security
  twoFactorEnabled: boolean
  passwordLastChanged: number | null
  
  // Sign-in Options
  autoLogin: boolean
  showLockScreen: boolean
  
  // Lock Screen & Sleep
  lockAfterSleep: boolean
  requirePasswordWake: boolean
  lockTimeout: number // in minutes, 0 = never
  
  // Account Status
  isLocked: boolean
  failedLoginAttempts: number
}

interface UserState {
  // Current active user
  currentUser: User | null
  
  // All users on the system
  users: User[]
  
  // User settings
  settings: UserSettings
  
  // Session state
  isAuthenticated: boolean
  isLocked: boolean
  
  // Actions
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>
  logout: () => void
  lock: () => void
  unlock: (password: string) => Promise<{ success: boolean; error?: string }>
  
  // User management
  updateUser: (updates: Partial<User>) => void
  updateAvatar: (avatar: string) => void
  addUser: (user: Omit<User, 'id' | 'createdAt'>) => void
  removeUser: (id: string) => void
  setActiveUser: (id: string) => void
  
  // Settings management
  updateSettings: (settings: Partial<UserSettings>) => void
  
  // Password management
  changePassword: (currentPassword: string, newPassword: string) => Promise<{ success: boolean; error?: string }>
}

// Generate unique ID
const generateId = () => `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

// Default admin user
const DEFAULT_ADMIN: User = {
  id: 'user-admin',
  firstName: 'John',
  lastName: 'Doe',
  email: 'admin@loyalos.com',
  role: 'admin',
  isActive: true,
  createdAt: Date.now(),
  lastLogin: Date.now(),
}

const DEFAULT_SETTINGS: UserSettings = {
  twoFactorEnabled: false,
  passwordLastChanged: null,
  autoLogin: true,
  showLockScreen: true,
  lockAfterSleep: true,
  requirePasswordWake: true,
  lockTimeout: 10,
  isLocked: false,
  failedLoginAttempts: 0,
}

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      currentUser: DEFAULT_ADMIN,
      users: [
        DEFAULT_ADMIN,
        {
          id: 'user-guest',
          firstName: 'Guest',
          lastName: '',
          email: 'guest@loyalos.com',
          role: 'guest',
          isActive: true,
          createdAt: Date.now(),
        },
        {
          id: 'user-sarah',
          firstName: 'Sarah',
          lastName: 'Doe',
          email: 'sarah@loyalos.com',
          role: 'standard',
          isActive: true,
          createdAt: Date.now(),
        },
      ],
      settings: DEFAULT_SETTINGS,
      isAuthenticated: true,
      isLocked: false,
      
      login: async (email: string, password: string) => {
        // Simulate password check (in real app, this would be server-side)
        const user = get().users.find(u => u.email === email && u.isActive)
        
        if (!user) {
          return { success: false, error: 'User not found' }
        }
        
        // For demo, accept any password
        set({ 
          currentUser: user, 
          isAuthenticated: true, 
          isLocked: false,
          users: get().users.map(u => 
            u.id === user.id ? { ...u, lastLogin: Date.now() } : u
          )
        })
        
        return { success: true }
      },
      
      logout: () => {
        set({ 
          isAuthenticated: false, 
          isLocked: false,
          currentUser: null 
        })
      },
      
      lock: () => {
        set({ isLocked: true })
      },
      
      unlock: async (password: string) => {
        // For demo, accept any password
        const { settings } = get()
        
        set({ 
          isLocked: false,
          settings: { ...settings, failedLoginAttempts: 0 }
        })
        
        return { success: true }
      },
      
      updateUser: (updates: Partial<User>) => {
        const { currentUser, users } = get()
        if (!currentUser) return
        
        const updatedUser = { ...currentUser, ...updates }
        set({
          currentUser: updatedUser,
          users: users.map(u => u.id === currentUser.id ? updatedUser : u)
        })
      },
      
      updateAvatar: (avatar: string) => {
        const { currentUser, users } = get()
        if (!currentUser) return
        
        const updatedUser = { ...currentUser, avatar }
        set({
          currentUser: updatedUser,
          users: users.map(u => u.id === currentUser.id ? updatedUser : u)
        })
      },
      
      addUser: (userData: Omit<User, 'id' | 'createdAt'>) => {
        const newUser: User = {
          ...userData,
          id: generateId(),
          createdAt: Date.now(),
        }
        set(state => ({ users: [...state.users, newUser] }))
      },
      
      removeUser: (id: string) => {
        const { currentUser } = get()
        // Can't remove yourself
        if (currentUser?.id === id) return
        
        set(state => ({
          users: state.users.filter(u => u.id !== id)
        }))
      },
      
      setActiveUser: (id: string) => {
        const user = get().users.find(u => u.id === id)
        if (user) {
          set({ 
            currentUser: user,
            isAuthenticated: true,
            users: get().users.map(u => 
              u.id === user.id ? { ...u, lastLogin: Date.now() } : u
            )
          })
        }
      },
      
      updateSettings: (newSettings: Partial<UserSettings>) => {
        set(state => ({
          settings: { ...state.settings, ...newSettings }
        }))
      },
      
      changePassword: async (currentPassword: string, newPassword: string) => {
        // In a real app, this would validate the current password server-side
        const { settings } = get()
        
        set({
          settings: {
            ...settings,
            passwordLastChanged: Date.now()
          }
        })
        
        return { success: true }
      },
    }),
    {
      name: 'user-storage',
      partialize: (state) => ({
        currentUser: state.currentUser,
        users: state.users,
        settings: state.settings,
      }),
    }
  )
)
