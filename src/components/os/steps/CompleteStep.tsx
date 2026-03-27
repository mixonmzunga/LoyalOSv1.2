'use client'

import { motion } from 'framer-motion'
import { useInstallStore } from '@/store/install-store'
import { useOSStore } from '@/store/os-store'
import { Check, Sparkles, ArrowRight, User, Globe, HardDrive, Shield, Palette, Loader2 } from 'lucide-react'
import { useState } from 'react'

export function CompleteStep() {
  const { 
    language, 
    selectedDisk, 
    disks, 
    theme,
    accentColor,
    username,
    displayName,
    deviceName,
    hasPassword,
    patternLock,
    biometricsEnabled,
    profileImage,
  } = useInstallStore()
  
  const { completeInstallation } = useOSStore()
  const [isStarting, setIsStarting] = useState(false)
  
  const selectedDiskInfo = disks.find(d => d.id === selectedDisk)
  
  const getLanguageName = (code: string) => {
    const languages: Record<string, string> = {
      'en-GB': 'English (UK)',
      'en-US': 'English (US)',
      'es-ES': 'Español',
      'fr-FR': 'Français',
      'de-DE': 'Deutsch',
      'zh-CN': '中文 (简体)',
      'ja-JP': '日本語',
    }
    return languages[code] || code
  }

  const handleStart = async () => {
    setIsStarting(true)
    window.location.reload()
  }

  const getInitials = () => {
    return `${displayName?.charAt(0) || username?.charAt(0) || 'U'}`.toUpperCase()
  }

  const getProfileImageStyle = () => {
    if (!profileImage) {
      return {
        background: `linear-gradient(135deg, ${accentColor} 0%, #8B5CF6 100%)`,
        boxShadow: `0 8px 30px ${accentColor}40`
      }
    }
    
    if (profileImage.startsWith('gradient-')) {
      const gradients: Record<string, string> = {
        'gradient-blue': 'linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%)',
        'gradient-purple': 'linear-gradient(135deg, #8B5CF6 0%, #6D28D9 100%)',
        'gradient-green': 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
        'gradient-orange': 'linear-gradient(135deg, #F97316 0%, #EA580C 100%)',
        'gradient-pink': 'linear-gradient(135deg, #EC4899 0%, #DB2777 100%)',
        'gradient-teal': 'linear-gradient(135deg, #14B8A6 0%, #0D9488 100%)',
        'gradient-red': 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)',
        'gradient-indigo': 'linear-gradient(135deg, #6366F1 0%, #4F46E5 100%)',
      }
      return {
        background: gradients[profileImage] || gradients['gradient-blue'],
        boxShadow: '0 8px 30px rgba(0,0,0,0.2)'
      }
    }
    
    return {
      background: 'transparent',
      boxShadow: '0 8px 30px rgba(0,0,0,0.2)'
    }
  }

  return (
    <div className="bg-[#111118] rounded-3xl shadow-2xl overflow-hidden border border-white/10">
      <div className="flex min-h-[500px]">
        {/* Left Panel */}
        <div className="w-[30%] bg-[#0c0c12] p-8 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl" />
          <div className="absolute bottom-0 left-0 w-40 h-40 bg-cyan-500/10 rounded-full blur-2xl" />

          <div className="relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-3 mb-8"
            >
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center shadow-lg">
                <Check className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-white font-semibold text-lg">LoyalOS</h2>
                <p className="text-gray-500 text-xs">Installation Complete</p>
              </div>
            </motion.div>
          </div>

          <div className="relative z-10">
            <p className="text-gray-600 text-sm">Ready to go!</p>
            <p className="text-gray-500 text-xs mt-2">Your system is now set up</p>
          </div>
        </div>

        {/* Right Panel */}
        <div className="flex-1 p-10 flex flex-col">
          <div className="flex-1 flex flex-col items-center justify-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', duration: 0.8 }}
              className="mb-6"
            >
              <div className="relative">
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="absolute inset-0 w-24 h-24 bg-emerald-500/20 rounded-full blur-xl"
                />
                <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-emerald-500/20">
                  <Check className="w-12 h-12 text-white" />
                </div>
              </div>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-3xl font-light text-white mb-2 flex items-center gap-2"
            >
              All Done!
              <Sparkles className="w-6 h-6 text-yellow-500" />
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-gray-400 mb-6 text-center"
            >
              LoyalOS has been installed successfully
            </motion.p>

            {/* User Profile Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="w-full max-w-sm bg-white/5 rounded-xl p-5 mb-4"
            >
              <div className="flex items-center gap-4 mb-4">
                <div 
                  className="w-14 h-14 rounded-full flex items-center justify-center text-white text-xl font-medium overflow-hidden"
                  style={getProfileImageStyle()}
                >
                  {profileImage?.startsWith('data:') ? (
                    <img src={profileImage} alt="Profile" className="w-full h-full object-cover rounded-full" />
                  ) : (
                    getInitials()
                  )}
                </div>
                <div>
                  <h3 className="text-white font-medium">{displayName || 'User'}</h3>
                  <p className="text-gray-500 text-sm">@{username || 'user'}</p>
                </div>
              </div>
            </motion.div>

            {/* Summary */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="w-full max-w-sm bg-white/5 rounded-xl p-4 mb-6"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center">
                    <Globe className="w-4 h-4 text-blue-400" />
                  </div>
                  <div className="flex-1">
                    <p className="text-gray-500 text-xs">Language</p>
                    <p className="text-white text-sm">{getLanguageName(language)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center">
                    <Palette className="w-4 h-4 text-purple-400" />
                  </div>
                  <div className="flex-1">
                    <p className="text-gray-500 text-xs">Theme</p>
                    <p className="text-white text-sm capitalize">{theme} Mode</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-orange-500/20 flex items-center justify-center">
                    <HardDrive className="w-4 h-4 text-orange-400" />
                  </div>
                  <div className="flex-1">
                    <p className="text-gray-500 text-xs">Installed on</p>
                    <p className="text-white text-sm">{selectedDiskInfo?.name || 'Primary Disk'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-cyan-500/20 flex items-center justify-center">
                    <Shield className="w-4 h-4 text-cyan-400" />
                  </div>
                  <div className="flex-1">
                    <p className="text-gray-500 text-xs">Security</p>
                    <div className="flex gap-1 flex-wrap">
                      {hasPassword && (
                        <span className="px-1.5 py-0.5 bg-cyan-500/20 text-cyan-400 text-xs rounded">Password</span>
                      )}
                      {patternLock && (
                        <span className="px-1.5 py-0.5 bg-purple-500/20 text-purple-400 text-xs rounded">Pattern</span>
                      )}
                      {biometricsEnabled && (
                        <span className="px-1.5 py-0.5 bg-emerald-500/20 text-emerald-400 text-xs rounded">Biometrics</span>
                      )}
                      {!hasPassword && !patternLock && !biometricsEnabled && (
                        <span className="text-gray-500 text-xs">None</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Footer */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="flex justify-center pt-6"
          >
            <button
              onClick={handleStart}
              disabled={isStarting}
              className="flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-emerald-500 to-cyan-500 text-white rounded-xl font-medium shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30 transition-all duration-300 hover:scale-105 disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:scale-100"
            >
              {isStarting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Starting...
                </>
              ) : (
                <>
                  Start LoyalOS
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
