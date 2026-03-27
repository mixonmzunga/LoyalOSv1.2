'use client'

import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { useInstallStore } from '@/store/install-store'
import { useOSStore } from '@/store/os-store'
import { Loader2, Check, HardDrive, Package, Settings, User, Palette, Shield } from 'lucide-react'

const INSTALL_PHASES = [
  { progress: 5, phase: 'Preparing installation...', icon: Settings },
  { progress: 12, phase: 'Formatting disk...', icon: HardDrive },
  { progress: 20, phase: 'Copying system files...', icon: Package },
  { progress: 35, phase: 'Installing themes...', icon: Palette },
  { progress: 50, phase: 'Installing applications...', icon: Package },
  { progress: 65, phase: 'Configuring user profile...', icon: User },
  { progress: 75, phase: 'Setting up security...', icon: Shield },
  { progress: 85, phase: 'Configuring settings...', icon: Settings },
  { progress: 95, phase: 'Finalizing...', icon: Check },
  { progress: 100, phase: 'Installation complete!', icon: Check },
]

export function InstallingStep() {
  const { 
    installProgress, 
    installPhase, 
    startInstall, 
    setInstallProgress,
    // All the data to save
    username,
    displayName,
    password,
    hasPassword,
    patternLock,
    hasPatternLock,
    biometricsEnabled,
    language,
    deviceName,
    theme,
    accentColor,
    profileImage,
    userRole,
    selectedDisk,
  } = useInstallStore()
  
  const { completeInstallation } = useOSStore()
  const hasStarted = useRef(false)

  useEffect(() => {
    if (hasStarted.current) return
    hasStarted.current = true

    startInstall()

    let currentPhaseIndex = 0

    const simulateProgress = () => {
      if (currentPhaseIndex >= INSTALL_PHASES.length) {
        // Save installation to database
        const saveInstallation = async () => {
          try {
            await fetch('/api/install', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                username,
                displayName,
                password,
                hasPassword,
                patternLock,
                hasPatternLock,
                biometricsEnabled,
                language,
                region: language?.split('-')[1] || 'US',
                keyboardLayout: 'en-US',
                timezone: 'America/New_York',
                deviceName,
                computerName: deviceName,
                theme,
                accentColor,
                profileImage,
                userRole,
              })
            })
          } catch (error) {
            console.error('Failed to save installation:', error)
          }
        }
        
        saveInstallation()
        
        // Move to complete step
        setTimeout(() => {
          useInstallStore.getState().setStep('complete')
        }, 500)
        return
      }

      const currentPhase = INSTALL_PHASES[currentPhaseIndex]
      const targetProgress = currentPhase.progress

      const animateProgress = (current: number) => {
        if (current >= targetProgress) {
          currentPhaseIndex++
          setTimeout(simulateProgress, 200 + Math.random() * 300)
          return
        }

        setInstallProgress(
          Math.min(current + 1, targetProgress),
          currentPhase.phase
        )

        setTimeout(() => animateProgress(current + 1), 80 + Math.random() * 120)
      }

      animateProgress(installProgress)
    }

    setTimeout(simulateProgress, 500)
  }, [])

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
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center shadow-lg animate-pulse">
                <Loader2 className="w-6 h-6 text-white animate-spin" />
              </div>
              <div>
                <h2 className="text-white font-semibold text-lg">LoyalOS</h2>
                <p className="text-gray-500 text-xs">Installing</p>
              </div>
            </motion.div>
          </div>

          <div className="relative z-10">
            <p className="text-gray-600 text-sm">Please wait...</p>
            <p className="text-gray-500 text-xs mt-2">Do not turn off your computer</p>
          </div>
        </div>

        {/* Right Panel */}
        <div className="flex-1 p-10 flex flex-col items-center justify-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center"
          >
            {/* Progress circle */}
            <div className="relative w-48 h-48 mx-auto mb-8">
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="96"
                  cy="96"
                  r="88"
                  fill="none"
                  stroke="rgba(255,255,255,0.05)"
                  strokeWidth="8"
                />
                <motion.circle
                  cx="96"
                  cy="96"
                  r="88"
                  fill="none"
                  stroke="url(#installGradient)"
                  strokeWidth="8"
                  strokeLinecap="round"
                  initial={{ strokeDasharray: '0 553' }}
                  animate={{ strokeDasharray: `${(installProgress / 100) * 553} 553` }}
                  transition={{ duration: 0.3 }}
                />
                <defs>
                  <linearGradient id="installGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#10B981" />
                    <stop offset="100%" stopColor="#06B6D4" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <motion.span
                  key={installProgress}
                  initial={{ scale: 1.1 }}
                  animate={{ scale: 1 }}
                  className="text-4xl font-light text-white"
                >
                  {installProgress}%
                </motion.span>
              </div>
            </div>

            <motion.p
              key={installPhase}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-gray-400 text-sm mb-6"
            >
              {installPhase}
            </motion.p>

            {/* Progress details */}
            <div className="w-full max-w-sm bg-white/5 rounded-xl p-4">
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {INSTALL_PHASES.slice(0, 6).map((phase, index) => {
                  const isComplete = installProgress >= phase.progress
                  const isCurrent = installPhase === phase.phase
                  const ItemIcon = phase.icon

                  return (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className={`flex items-center gap-2 text-xs ${
                        isComplete ? 'text-gray-400' : isCurrent ? 'text-emerald-500' : 'text-gray-600'
                      }`}
                    >
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center ${
                        isComplete ? 'bg-emerald-500/20' : isCurrent ? 'bg-emerald-500/20' : 'bg-white/5'
                      }`}>
                        {isComplete ? (
                          <Check className="w-3 h-3 text-emerald-500" />
                        ) : isCurrent ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <ItemIcon className="w-3 h-3" />
                        )}
                      </div>
                      <span>{phase.phase}</span>
                    </motion.div>
                  )
                })}
              </div>
            </div>

            {/* Installation info */}
            <div className="mt-6 text-center">
              <p className="text-gray-600 text-xs">
                Installing on: <span className="text-gray-400">{selectedDisk || 'Primary Disk'}</span>
              </p>
              <p className="text-gray-600 text-xs mt-1">
                Device: <span className="text-gray-400">{deviceName || 'LoyalOS-PC'}</span>
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
