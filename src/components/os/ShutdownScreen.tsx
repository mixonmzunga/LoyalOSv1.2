'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useOSStore } from '@/store/os-store'

export function ShutdownScreen() {
  const { phase } = useOSStore()

  if (phase !== 'shutdown') return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[99999] bg-black flex flex-col items-center justify-center"
      >
        <motion.div
          initial={{ scale: 1, opacity: 1 }}
          animate={{ scale: 0.8, opacity: 0 }}
          transition={{ duration: 1 }}
          className="flex flex-col items-center"
        >
          {/* Logo */}
          <div 
            className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
            style={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            }}
          >
            <svg viewBox="0 0 48 48" className="w-10 h-10" fill="none">
              <path
                d="M24 4L42 14V34L24 44L6 34V14L24 4Z"
                stroke="white"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M24 14L33 19.5V30.5L24 36L15 30.5V19.5L24 14Z"
                fill="rgba(255,255,255,0.3)"
                stroke="white"
                strokeWidth="2"
              />
              <circle cx="24" cy="24" r="4" fill="white" />
            </svg>
          </div>

          <p className="text-white/50 text-sm">Shutting down...</p>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
