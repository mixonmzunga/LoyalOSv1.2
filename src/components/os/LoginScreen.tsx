'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useState, useEffect, useCallback } from 'react'
import { useOSStore } from '@/store/os-store'
import { useDesktopStore, DEFAULT_WALLPAPERS } from '@/store/desktop-store'
import { useTheme } from '@/hooks/useTheme'
import { User, Lock, Eye, EyeOff, ArrowRight, AlertCircle } from 'lucide-react'

export function LoginScreen() {
  const { phase, login, loginError, rememberUser, setRememberUser, savedUsername, users } = useOSStore()
  const lockScreenWallpaper = useDesktopStore(state => state.lockScreenWallpaper)
  const { masterColors } = useTheme()
  
  const [username, setUsername] = useState(savedUsername || '')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [currentTime, setCurrentTime] = useState<Date | null>(null)
  const [showSignIn, setShowSignIn] = useState(false)
  const [selectedUser, setSelectedUser] = useState<typeof users[0] | null>(null)
  const [shake, setShake] = useState(false)

  // Ensure wallpaper has a default
  const currentWallpaper = lockScreenWallpaper ?? DEFAULT_WALLPAPERS[11]

  // Avatar gradient mapping
  const AVATAR_GRADIENTS: Record<string, string> = {
    'gradient-blue': 'linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%)',
    'gradient-purple': 'linear-gradient(135deg, #8B5CF6 0%, #6D28D9 100%)',
    'gradient-green': 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
    'gradient-orange': 'linear-gradient(135deg, #F97316 0%, #EA580C 100%)',
    'gradient-pink': 'linear-gradient(135deg, #EC4899 0%, #DB2777 100%)',
    'gradient-teal': 'linear-gradient(135deg, #14B8A6 0%, #0D9488 100%)',
  }
  
  const getAvatarGradient = (avatar: string) => {
    return AVATAR_GRADIENTS[avatar] || AVATAR_GRADIENTS['gradient-blue']
  }

  // Update time every second - only on client side
  useEffect(() => {
    let animationFrameId: number
    
    const updateTime = () => {
      setCurrentTime(new Date())
    }
    
    // Defer initial time set to avoid lint warning
    animationFrameId = requestAnimationFrame(() => {
      updateTime()
    })
    
    const timer = setInterval(updateTime, 1000)
    return () => {
      cancelAnimationFrame(animationFrameId)
      clearInterval(timer)
    }
  }, [])

  // Auto-fill if remember user is set
  useEffect(() => {
    if (rememberUser && savedUsername) {
      const user = users.find(u => u.username === savedUsername)
      if (user) {
        // Use setTimeout to avoid synchronous setState warning
        const timer = setTimeout(() => {
          setSelectedUser(user)
          setUsername(user.username)
        }, 0)
        return () => clearTimeout(timer)
      }
    }
  }, [rememberUser, savedUsername, users])

  const handleSubmit = useCallback(async (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    
    setIsLoading(true)
    setShake(false)
    
    // Simulate login delay
    await new Promise(resolve => setTimeout(resolve, 500))
    
    const success = login(username, password)
    if (!success) {
      setIsLoading(false)
      setShake(true)
      setTimeout(() => setShake(false), 500)
    }
  }, [username, password, login])

  // Handle key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (phase !== 'login') return
      
      if (e.key === 'Enter') {
        if (selectedUser) {
          handleSubmit()
        } else if (username) {
          handleSubmit()
        }
      } else if (e.key === 'Escape') {
        if (selectedUser) {
          setSelectedUser(null)
          setPassword('')
        } else if (showSignIn) {
          setShowSignIn(false)
        }
      }
    }
    
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [phase, selectedUser, username, showSignIn, handleSubmit])

  // Format time
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    })
  }

  // Format date
  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    })
  }

  // Handle user selection
  const handleSelectUser = (user: typeof users[0]) => {
    setSelectedUser(user)
    setUsername(user.username)
  }

  if (phase !== 'login') return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[99998]"
      >
        {/* Wallpaper Background with Blur */}
        <div 
          className="absolute inset-0"
          style={{
            backgroundImage: currentWallpaper.type === 'image' 
              ? `url(${currentWallpaper.value})` 
              : currentWallpaper.value,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            filter: 'blur(20px)',
            transform: 'scale(1.1)',
          }}
        >
          {/* Dark overlay for better readability */}
          <div className="absolute inset-0 bg-black/40" />
        </div>

        {/* Content */}
        <div 
          className="relative h-full flex flex-col items-center justify-center px-8"
          onClick={() => !showSignIn && setShowSignIn(true)}
        >
          <AnimatePresence mode="wait">
            {!showSignIn ? (
              // Time Display (Initial View)
              <motion.div
                key="time"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="text-center text-white cursor-pointer"
              >
                {/* Time */}
                <motion.div
                  initial={{ scale: 0.9 }}
                  animate={{ scale: 1 }}
                  className="text-8xl font-light tracking-tight mb-4"
                  style={{ textShadow: '0 4px 20px rgba(0, 0, 0, 0.5)' }}
                  suppressHydrationWarning
                >
                  {currentTime ? formatTime(currentTime) : '--:--'}
                </motion.div>

                {/* Date */}
                <div
                  className="text-2xl font-light opacity-90"
                  style={{ textShadow: '0 2px 10px rgba(0, 0, 0, 0.5)' }}
                  suppressHydrationWarning
                >
                  {currentTime ? formatDate(currentTime) : 'Loading...'}
                </div>

                {/* Hint */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1 }}
                  className="mt-16 text-white/60 text-sm"
                >
                  Click anywhere to sign in
                </motion.div>
              </motion.div>
            ) : (
              // Sign In View
              <motion.div
                key="signin"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="w-full max-w-sm"
                onClick={(e) => e.stopPropagation()}
              >
                <AnimatePresence mode="wait">
                  {!selectedUser ? (
                    // User Selection View
                    <motion.div
                      key="user-select"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="flex flex-col items-center"
                    >
                      {/* User List */}
                      <div className="w-full space-y-3 mb-6">
                        {users.map((user) => (
                          <motion.button
                            key={user.id}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => handleSelectUser(user)}
                            className="w-full flex items-center gap-4 p-4 rounded-2xl transition-all"
                            style={{ 
                              background: 'rgba(255, 255, 255, 0.1)',
                              border: '1.5px solid rgba(255, 255, 255, 0.2)',
                            }}
                          >
                            {/* Avatar */}
                            <div 
                              className="w-12 h-12 rounded-full flex items-center justify-center overflow-hidden"
                              style={{ 
                                background: user.avatar?.startsWith('gradient-') 
                                  ? getAvatarGradient(user.avatar)
                                  : 'rgba(255, 255, 255, 0.15)',
                                border: '2px solid rgba(255, 255, 255, 0.25)',
                              }}
                            >
                              {user.avatar?.startsWith('data:') ? (
                                <img src={user.avatar} alt="Avatar" className="w-full h-full object-cover" />
                              ) : (
                                <span className="text-xl font-bold text-white">
                                  {user.displayName?.charAt(0) || 'U'}
                                </span>
                              )}
                            </div>
                            <span className="text-lg text-white font-light">{user.displayName}</span>
                          </motion.button>
                        ))}
                      </div>

                      {/* Other User */}
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setSelectedUser({ id: 'other', username: '', password: '', displayName: 'Other User' })}
                        className="text-white/60 hover:text-white text-sm transition-colors"
                      >
                        Other user
                      </motion.button>
                    </motion.div>
                  ) : (
                    // Password Input View
                    <motion.div
                      key="password"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      className="flex flex-col items-center"
                    >
                      {/* User Avatar */}
                      <motion.div 
                        className="w-32 h-32 rounded-full flex items-center justify-center mb-6 overflow-hidden cursor-pointer"
                        style={{ 
                          background: selectedUser.avatar?.startsWith('gradient-') 
                            ? getAvatarGradient(selectedUser.avatar)
                            : selectedUser.avatar?.startsWith('data:') 
                              ? 'transparent'
                              : 'rgba(255, 255, 255, 0.15)',
                          border: selectedUser.avatar?.startsWith('data:') 
                            ? 'none' 
                            : '2px solid rgba(255, 255, 255, 0.25)',
                          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
                        }}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        {selectedUser.avatar?.startsWith('data:') ? (
                          <img src={selectedUser.avatar} alt="Avatar" className="w-full h-full object-cover" />
                        ) : selectedUser.avatar?.startsWith('gradient-') ? (
                          <span className="text-4xl font-bold text-white">
                            {selectedUser.displayName?.charAt(0) || 'U'}
                          </span>
                        ) : (
                          <User className="w-16 h-16 text-white/90" strokeWidth={1.5} />
                        )}
                      </motion.div>
                      
                      {/* Username */}
                      <div 
                        className="text-2xl font-light text-white mb-6 tracking-wide"
                        style={{ textShadow: '0 2px 10px rgba(0, 0, 0, 0.5)' }}
                      >
                        {selectedUser.displayName || 'Sign In'}
                      </div>

                      {/* Username Input (for "Other User") */}
                      {selectedUser.id === 'other' && (
                        <motion.div
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="w-full max-w-xs mb-4"
                        >
                          <div 
                            className="flex items-center gap-3 px-5 py-3.5 rounded-full"
                            style={{ 
                              background: 'rgba(255, 255, 255, 0.1)',
                              backdropFilter: 'blur(20px)',
                              border: '1.5px solid rgba(255, 255, 255, 0.2)',
                            }}
                          >
                            <User className="w-5 h-5 text-white/60" strokeWidth={1.5} />
                            <input
                              type="text"
                              value={username}
                              onChange={(e) => setUsername(e.target.value)}
                              placeholder="Username"
                              className="flex-1 bg-transparent outline-none text-white placeholder-white/40 text-sm"
                              autoFocus
                            />
                          </div>
                        </motion.div>
                      )}

                      {/* Password Input */}
                      <motion.div
                        animate={shake ? { x: [-10, 10, -10, 10, 0] } : {}}
                        className="w-full max-w-xs"
                      >
                        <div 
                          className="flex items-center gap-3 px-5 py-3.5 rounded-full"
                          style={{ 
                            background: 'rgba(255, 255, 255, 0.1)',
                            backdropFilter: 'blur(20px)',
                            border: '1.5px solid rgba(255, 255, 255, 0.2)',
                          }}
                        >
                          <Lock className="w-5 h-5 text-white/60" strokeWidth={1.5} />
                          <input
                            type={showPassword ? 'text' : 'password'}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Password"
                            className="flex-1 bg-transparent outline-none text-white placeholder-white/40 text-sm"
                            autoFocus={selectedUser.id !== 'other'}
                          />
                          <button
                            onClick={() => setShowPassword(!showPassword)}
                            className="p-1 text-white/60 hover:text-white transition-colors"
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </motion.div>

                      {/* Error Message */}
                      <AnimatePresence>
                        {loginError && (
                          <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="flex items-center gap-2 mt-3 text-red-400 text-sm"
                          >
                            <AlertCircle className="w-4 h-4" />
                            <span>{loginError}</span>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* Remember Me */}
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex items-center gap-2 mt-4"
                      >
                        <button
                          onClick={() => setRememberUser(!rememberUser)}
                          className={`w-5 h-5 rounded-md flex items-center justify-center transition-all ${
                            rememberUser 
                              ? 'bg-white/30' 
                              : 'bg-white/10 border border-white/30'
                          }`}
                        >
                          {rememberUser && (
                            <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                            </svg>
                          )}
                        </button>
                        <span 
                          className="text-white/60 text-sm cursor-pointer"
                          onClick={() => setRememberUser(!rememberUser)}
                        >
                          Remember me
                        </span>
                      </motion.div>

                      {/* Sign In Button */}
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleSubmit()}
                        disabled={isLoading}
                        className="w-full max-w-xs mt-4 py-3.5 rounded-full font-medium text-white flex items-center justify-center gap-2 disabled:opacity-70"
                        style={{ 
                          background: `linear-gradient(135deg, ${masterColors.accent} 0%, ${masterColors.accentHover || masterColors.accent} 100%)`,
                          boxShadow: `0 4px 20px ${masterColors.accent}40`,
                        }}
                      >
                        {isLoading ? (
                          <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                          <>
                            <span>Sign in</span>
                            <ArrowRight className="w-4 h-4" />
                          </>
                        )}
                      </motion.button>

                      {/* Back Link */}
                      <button
                        onClick={() => {
                          setSelectedUser(null)
                          setPassword('')
                          setUsername('')
                        }}
                        className="mt-4 text-white/50 hover:text-white text-sm transition-colors"
                      >
                        ← Back
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </AnimatePresence>
  )
}
