'use client'

import { useEffect } from 'react'
import { AnimatePresence } from 'framer-motion'
import { useOSStore } from '@/store/os-store'
import { LoginScreen } from './LoginScreen'
import { ShutdownScreen } from './ShutdownScreen'
import { LockScreen } from '@/components/desktop/LockScreen'
import { Desktop } from '@/components/desktop/Desktop'

export function LoyalOS() {
  const { phase, currentUser } = useOSStore()

  // Prevent context menu on production
  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault()
    }
    
    // Uncomment for production
    // window.addEventListener('contextmenu', handleContextMenu)
    
    return () => {
      window.removeEventListener('contextmenu', handleContextMenu)
    }
  }, [])

  return (
    <div className="fixed inset-0 overflow-hidden bg-black">
      {/* Login Screen */}
      <AnimatePresence>
        {phase === 'login' && <LoginScreen />}
      </AnimatePresence>

      {/* Lock Screen */}
      <AnimatePresence>
        {phase === 'lock' && <LockScreen />}
      </AnimatePresence>

      {/* Desktop */}
      <AnimatePresence>
        {phase === 'desktop' && currentUser && <Desktop />}
      </AnimatePresence>

      {/* Shutdown Screen */}
      <AnimatePresence>
        {phase === 'shutdown' && <ShutdownScreen />}
      </AnimatePresence>
    </div>
  )
}
