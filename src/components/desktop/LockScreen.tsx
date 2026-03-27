'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useDesktopStore, DEFAULT_WALLPAPERS } from '@/store/desktop-store'
import { useOSStore } from '@/store/os-store'
import { useTheme } from '@/hooks/useTheme'
import { 
  Lock, 
  User, 
  Eye, 
  EyeOff,
  ArrowRight
} from 'lucide-react'

export function LockScreen() {
  const phase = useOSStore(state => state.phase)
  const currentUser = useOSStore(state => state.currentUser)
  const unlock = useOSStore(state => state.unlock)
  const lockScreenWallpaper = useDesktopStore(state => state.lockScreenWallpaper)
  
  const { masterColors } = useTheme()
  
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [shake, setShake] = useState(false)
  const [currentTime, setCurrentTime] = useState<Date | null>(null)
  const [showSignIn, setShowSignIn] = useState(false)
  const [showPasswordInput, setShowPasswordInput] = useState(false)

  // Ensure wallpaper has a default - use fallback if undefined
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

  // Handle unlock
  const handleUnlock = useCallback(() => {
    // For demo purposes, any password works (or empty)
    if (password.length >= 0) {
      unlock()
      setPassword('')
      setShowSignIn(false)
      setShowPasswordInput(false)
    } else {
      setShake(true)
      setTimeout(() => setShake(false), 500)
    }
  }, [password, unlock])

  // Handle key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (phase !== 'lock') return
      
      if (e.key === 'Enter') {
        if (showPasswordInput) {
          handleUnlock()
        } else if (showSignIn) {
          setShowPasswordInput(true)
        }
      } else if (e.key === 'Escape') {
        if (showPasswordInput) {
          setShowPasswordInput(false)
        } else if (showSignIn) {
          setShowSignIn(false)
        }
      }
    }
    
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [phase, handleUnlock, showSignIn, showPasswordInput])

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

  if (phase !== 'lock') return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[10000]"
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
                  Click anywhere to continue
                </motion.div>
              </motion.div>
            ) : (
              // Sign In View - Clean Centered Design
              <motion.div
                key="signin"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="w-full max-w-sm"
                onClick={(e) => e.stopPropagation()}
              >
                <AnimatePresence mode="wait">
                  {!showPasswordInput ? (
                    // User Selection View - Minimalist Design
                    <motion.div
                      key="user-select"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="flex flex-col items-center"
                    >
                      {/* User Avatar - Circular with light background */}
                      <motion.div 
                        className="w-32 h-32 rounded-full flex items-center justify-center mb-6 cursor-pointer overflow-hidden"
                        style={{ 
                          background: currentUser?.avatar?.startsWith('gradient-') 
                            ? getAvatarGradient(currentUser.avatar)
                            : currentUser?.avatar?.startsWith('data:') 
                              ? 'transparent'
                              : 'rgba(255, 255, 255, 0.15)',
                          border: currentUser?.avatar?.startsWith('data:') 
                            ? 'none' 
                            : '2px solid rgba(255, 255, 255, 0.25)',
                          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
                        }}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setShowPasswordInput(true)}
                      >
                        {currentUser?.avatar?.startsWith('data:') ? (
                          <img 
                            src={currentUser.avatar} 
                            alt="Avatar" 
                            className="w-full h-full object-cover"
                          />
                        ) : currentUser?.avatar?.startsWith('gradient-') ? (
                          <span className="text-4xl font-bold text-white">
                            {currentUser.displayName?.charAt(0) || 'U'}
                          </span>
                        ) : (
                          <User className="w-16 h-16 text-white/90" strokeWidth={1.5} />
                        )}
                      </motion.div>
                      
                      {/* Username */}
                      <div 
                        className="text-2xl font-light text-white mb-8 tracking-wide"
                        style={{ textShadow: '0 2px 10px rgba(0, 0, 0, 0.5)' }}
                      >
                        {currentUser?.displayName || 'User'}
                      </div>

                      {/* Sign In Button - Clean rounded button */}
                      <motion.button
                        whileHover={{ scale: 1.02, backgroundColor: 'rgba(255, 255, 255, 0.2)' }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setShowPasswordInput(true)}
                        className="flex items-center gap-2 px-8 py-3 rounded-full font-medium transition-all"
                        style={{ 
                          background: 'rgba(255, 255, 255, 0.1)',
                          border: '1.5px solid rgba(255, 255, 255, 0.3)',
                          color: 'white',
                        }}
                      >
                        <span>Sign in</span>
                        <ArrowRight className="w-4 h-4" />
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
                      {/* Small Avatar */}
                      <div 
                        className="w-24 h-24 rounded-full flex items-center justify-center mb-4 overflow-hidden"
                        style={{ 
                          background: currentUser?.avatar?.startsWith('gradient-') 
                            ? getAvatarGradient(currentUser.avatar)
                            : currentUser?.avatar?.startsWith('data:') 
                              ? 'transparent'
                              : 'rgba(255, 255, 255, 0.15)',
                          border: currentUser?.avatar?.startsWith('data:') 
                            ? 'none' 
                            : '2px solid rgba(255, 255, 255, 0.25)',
                          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
                        }}
                      >
                        {currentUser?.avatar?.startsWith('data:') ? (
                          <img 
                            src={currentUser.avatar} 
                            alt="Avatar" 
                            className="w-full h-full object-cover"
                          />
                        ) : currentUser?.avatar?.startsWith('gradient-') ? (
                          <span className="text-3xl font-bold text-white">
                            {currentUser.displayName?.charAt(0) || 'U'}
                          </span>
                        ) : (
                          <User className="w-12 h-12 text-white/90" strokeWidth={1.5} />
                        )}
                      </div>

                      {/* Username */}
                      <div 
                        className="text-xl font-light text-white mb-6"
                        style={{ textShadow: '0 2px 10px rgba(0, 0, 0, 0.5)' }}
                      >
                        {currentUser?.displayName || 'User'}
                      </div>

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
                            autoFocus
                          />
                          <button
                            onClick={() => setShowPassword(!showPassword)}
                            className="p-1 text-white/60 hover:text-white transition-colors"
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </motion.div>

                      {/* Sign In Button */}
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleUnlock}
                        className="w-full max-w-xs mt-4 py-3.5 rounded-full font-medium text-white flex items-center justify-center gap-2"
                        style={{ 
                          background: `linear-gradient(135deg, ${masterColors.accent} 0%, ${masterColors.accentHover || masterColors.accent} 100%)`,
                          boxShadow: `0 4px 20px ${masterColors.accent}40`,
                        }}
                      >
                        <span>Sign in</span>
                        <ArrowRight className="w-4 h-4" />
                      </motion.button>

                      {/* Hint */}
                      <p className="text-center mt-4 text-white/40 text-xs">
                        Press Enter to sign in
                      </p>

                      {/* Back Link */}
                      <button
                        onClick={() => setShowPasswordInput(false)}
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
