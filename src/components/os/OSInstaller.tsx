'use client'

import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useInstallStore, InstallStep } from '@/store/install-store'
import { BootScreen } from './steps/BootScreen'
import { WelcomeStep } from './steps/WelcomeStep'
import { PreferencesStep } from './steps/PreferencesStep'
import { ThemeStep } from './steps/ThemeStep'
import { AccountStep } from './steps/AccountStep'
import { ProfileImageStep } from './steps/ProfileImageStep'
import { SecurityStep } from './steps/SecurityStep'
import { DiskStep } from './steps/DiskStep'
import { InstallingStep } from './steps/InstallingStep'
import { CompleteStep } from './steps/CompleteStep'

const STEP_COMPONENTS: Record<InstallStep, React.FC> = {
  welcome: WelcomeStep,
  preferences: PreferencesStep,
  theme: ThemeStep,
  account: AccountStep,
  profileImage: ProfileImageStep,
  security: SecurityStep,
  disk: DiskStep,
  installing: InstallingStep,
  complete: CompleteStep,
}

export function OSInstaller() {
  const [showBoot, setShowBoot] = useState(true)
  const currentStep = useInstallStore((state) => state.currentStep)
  const CurrentComponent = STEP_COMPONENTS[currentStep]

  const handleBootComplete = useCallback(() => {
    setShowBoot(false)
  }, [])

  if (showBoot) {
    return <BootScreen onComplete={handleBootComplete} />
  }

  return (
    <div className="fixed inset-0 overflow-hidden bg-[#0a0a0f]">
      {/* Subtle grid pattern */}
      <div 
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
                           linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
          backgroundSize: '40px 40px'
        }}
      />
      
      {/* Subtle glow effects */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-orange-500/5 rounded-full blur-[100px]" />
      <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-pink-500/5 rounded-full blur-[100px]" />
      <div className="absolute top-1/2 right-1/3 w-[300px] h-[300px] bg-purple-500/5 rounded-full blur-[100px]" />

      {/* Main container */}
      <div className="relative h-full flex items-center justify-center p-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="w-full max-w-4xl"
          >
            <CurrentComponent />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
