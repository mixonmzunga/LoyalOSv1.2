'use client'

import { useEffect } from 'react'
import { useSyncExternalStore } from 'react'
import { useOSStore } from '@/store/os-store'
import { OSInstaller } from '@/components/os/OSInstaller'
import { LoyalOS } from '@/components/os/LoyalOS'

// Simple hook to check if mounted on client
function useMounted() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  )
}

export default function Home() {
  const { isInstalled, isLoading, fetchInstallationStatus } = useOSStore()
  const mounted = useMounted()

  // Fetch installation status from database on mount
  useEffect(() => {
    if (mounted) {
      fetchInstallationStatus()
    }
  }, [mounted, fetchInstallationStatus])

  // Loading state
  if (!mounted || isLoading) {
    return (
      <div className="fixed inset-0 bg-[#0a0a0f] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-pink-500 flex items-center justify-center shadow-lg animate-pulse">
            <span className="text-2xl">✨</span>
          </div>
          <div className="text-white text-lg font-light">Loading LoyalOS...</div>
        </div>
      </div>
    )
  }

  // Show installer if not installed
  if (!isInstalled) {
    return <OSInstaller />
  }

  // Show the actual OS
  return <LoyalOS />
}
