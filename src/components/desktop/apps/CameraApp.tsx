'use client'

import { useState, useRef, useCallback } from 'react'
import { motion } from 'framer-motion'
import { Camera, SwitchCamera, Zap, ZapOff, Circle, Square } from 'lucide-react'

export function CameraApp() {
  const [mode, setMode] = useState<'photo' | 'video'>('photo')
  const [flash, setFlash] = useState(false)
  const [facing, setFacing] = useState<'front' | 'back'>('back')
  const [capturing, setCapturing] = useState(false)
  const [lastCapture, setLastCapture] = useState<string | null>(null)
  const videoRef = useRef<HTMLVideoElement>(null)

  const capturePhoto = useCallback(() => {
    setCapturing(true)
    setTimeout(() => {
      setLastCapture(`Captured at ${new Date().toLocaleTimeString()}`)
      setCapturing(false)
    }, 200)
  }, [])

  const startRecording = useCallback(() => {
    // Recording simulation
  }, [])

  return (
    <div className="flex flex-col h-full bg-black relative">
      {/* Camera View */}
      <div className="flex-1 relative overflow-hidden">
        {/* Simulated camera viewfinder */}
        <div 
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)'
          }}
        >
          {/* Grid overlay */}
          <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 pointer-events-none">
            {[...Array(9)].map((_, i) => (
              <div key={i} className="border border-white/10" />
            ))}
          </div>

          {/* Center focus indicator */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20">
            <div className="absolute top-0 left-0 w-6 h-0.5 bg-white/50" />
            <div className="absolute top-0 left-0 w-0.5 h-6 bg-white/50" />
            <div className="absolute top-0 right-0 w-6 h-0.5 bg-white/50" />
            <div className="absolute top-0 right-0 w-0.5 h-6 bg-white/50" />
            <div className="absolute bottom-0 left-0 w-6 h-0.5 bg-white/50" />
            <div className="absolute bottom-0 left-0 w-0.5 h-6 bg-white/50" />
            <div className="absolute bottom-0 right-0 w-6 h-0.5 bg-white/50" />
            <div className="absolute bottom-0 right-0 w-0.5 h-6 bg-white/50" />
          </div>

          {/* Camera info overlay */}
          <div className="absolute top-4 left-4 text-white/60 text-xs space-y-1">
            <p>ISO 400</p>
            <p>1/125s</p>
            <p>f/2.8</p>
          </div>

          {/* Flash indicator */}
          {flash && (
            <div className="absolute top-4 right-4">
              <Zap className="w-5 h-5 text-yellow-400" />
            </div>
          )}
        </div>

        {/* Capture flash effect */}
        {capturing && (
          <motion.div
            initial={{ opacity: 1 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0 bg-white z-10"
          />
        )}
      </div>

      {/* Controls */}
      <div className="bg-black/80 py-6 px-4 shrink-0">
        {/* Mode selector */}
        <div className="flex justify-center gap-8 mb-6">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setMode('photo')}
            className={`text-sm font-medium ${mode === 'photo' ? 'text-yellow-400' : 'text-white/60'}`}
          >
            PHOTO
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setMode('video')}
            className={`text-sm font-medium ${mode === 'video' ? 'text-red-500' : 'text-white/60'}`}
          >
            VIDEO
          </motion.button>
        </div>

        {/* Main controls */}
        <div className="flex items-center justify-around">
          {/* Last capture thumbnail */}
          <div className="w-12 h-12 rounded-lg bg-gray-800 overflow-hidden">
            {lastCapture ? (
              <div className="w-full h-full bg-gradient-to-br from-purple-500 to-pink-500" />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Camera className="w-6 h-6 text-gray-600" />
              </div>
            )}
          </div>

          {/* Capture button */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={capturePhoto}
            className={`w-20 h-20 rounded-full border-4 border-white flex items-center justify-center ${
              mode === 'video' ? 'bg-red-500' : 'bg-white'
            }`}
          >
            {mode === 'video' ? (
              <Square className="w-6 h-6 text-white fill-white" />
            ) : (
              <Circle className="w-16 h-16 text-white fill-white" />
            )}
          </motion.button>

          {/* Camera switch */}
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setFacing(f => f === 'front' ? 'back' : 'front')}
            className="w-12 h-12 rounded-full bg-gray-800 flex items-center justify-center"
          >
            <SwitchCamera className="w-6 h-6 text-white" />
          </motion.button>
        </div>

        {/* Bottom controls */}
        <div className="flex justify-center gap-6 mt-6">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setFlash(!flash)}
            className={`p-2 rounded-full ${flash ? 'bg-yellow-500/20 text-yellow-400' : 'text-white/60'}`}
          >
            {flash ? <Zap className="w-5 h-5" /> : <ZapOff className="w-5 h-5" />}
          </motion.button>
        </div>
      </div>
    </div>
  )
}
