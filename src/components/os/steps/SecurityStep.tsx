'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useInstallStore } from '@/store/install-store'
import { Shield, Lock, Fingerprint, Smartphone, Check, AlertCircle, Info } from 'lucide-react'
import { useState, useCallback } from 'react'

const STEP_ORDER = ['welcome', 'preferences', 'theme', 'account', 'profileImage', 'security', 'disk', 'installing', 'complete']

// 3x3 pattern grid
const PATTERN_SIZE = 3

export function SecurityStep() {
  const { 
    hasPassword,
    setHasPassword,
    patternLock,
    setPatternLock,
    biometricsEnabled,
    setBiometricsEnabled,
    password,
    nextStep, 
    prevStep, 
    currentStep 
  } = useInstallStore()
  
  const [selectedPattern, setSelectedPattern] = useState<number[]>([])
  const [isDrawingPattern, setIsDrawingPattern] = useState(false)
  const [patternError, setPatternError] = useState<string | null>(null)
  const [showPatternHelp, setShowPatternHelp] = useState(false)
  
  const stepIndex = STEP_ORDER.indexOf(currentStep)

  // Pattern drawing handlers
  const handlePatternStart = useCallback((index: number) => {
    setIsDrawingPattern(true)
    setSelectedPattern([index])
    setPatternError(null)
  }, [])

  const handlePatternMove = useCallback((index: number) => {
    if (!isDrawingPattern) return
    if (!selectedPattern.includes(index)) {
      setSelectedPattern(prev => [...prev, index])
    }
  }, [isDrawingPattern, selectedPattern])

  const handlePatternEnd = useCallback(() => {
    setIsDrawingPattern(false)
    if (selectedPattern.length >= 4) {
      setPatternLock(selectedPattern)
    } else if (selectedPattern.length > 0) {
      setPatternError('Pattern must have at least 4 points')
      setSelectedPattern([])
    }
  }, [selectedPattern, setPatternLock])

  const clearPattern = () => {
    setSelectedPattern([])
    setPatternLock(null)
    setPatternError(null)
  }

  // Render pattern grid
  const renderPatternGrid = () => {
    const points = []
    for (let i = 0; i < PATTERN_SIZE * PATTERN_SIZE; i++) {
      const isSelected = selectedPattern.includes(i)
      const isLocked = patternLock?.includes(i)
      
      points.push(
        <motion.button
          key={i}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onMouseDown={() => handlePatternStart(i)}
          onMouseEnter={() => handlePatternMove(i)}
          onMouseUp={handlePatternEnd}
          onMouseLeave={handlePatternEnd}
          onTouchStart={() => handlePatternStart(i)}
          onTouchMove={(e) => {
            const touch = e.touches[0]
            const element = document.elementFromPoint(touch.clientX, touch.clientY)
            const pointIndex = element?.getAttribute('data-point')
            if (pointIndex) handlePatternMove(parseInt(pointIndex))
          }}
          onTouchEnd={handlePatternEnd}
          data-point={i}
          className={`w-10 h-10 rounded-full transition-all duration-200 ${
            isSelected || isLocked
              ? 'bg-gradient-to-br from-cyan-500 to-blue-500 shadow-lg shadow-cyan-500/30'
              : 'bg-white/10 hover:bg-white/20'
          }`}
        />
      )
    }
    return points
  }

  return (
    <div className="bg-[#111118] rounded-3xl shadow-2xl overflow-hidden border border-white/10">
      <div className="flex min-h-[550px]">
        {/* Left Panel - Branding */}
        <div className="w-[30%] bg-[#0c0c12] p-8 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 rounded-full blur-2xl" />
          <div className="absolute bottom-0 left-0 w-40 h-40 bg-emerald-500/10 rounded-full blur-2xl" />
          
          <div className="relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="flex items-center gap-3 mb-8"
            >
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500 to-emerald-500 flex items-center justify-center shadow-lg">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-white font-semibold text-lg">LoyalOS</h2>
                <p className="text-gray-500 text-xs">Security Setup</p>
              </div>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="relative z-10"
          >
            <p className="text-gray-600 text-sm">Protect your device</p>
            <p className="text-gray-500 text-xs mt-2">Choose how you want to unlock</p>
          </motion.div>
        </div>

        {/* Right Panel - Content */}
        <div className="flex-1 p-10 flex flex-col overflow-y-auto">
          {/* Progress */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-2 mb-6"
          >
            {[1, 2, 3, 4, 5, 6].map((num) => (
              <div key={num} className="flex items-center gap-2">
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium transition-all duration-300 ${
                    stepIndex + 1 >= num
                      ? 'bg-gradient-to-r from-cyan-500 to-emerald-500 text-white'
                      : 'bg-white/5 text-gray-600'
                  }`}
                >
                  {num}
                </div>
                {num < 6 && (
                  <div
                    className={`w-6 h-0.5 rounded transition-all duration-300 ${
                      stepIndex + 1 > num ? 'bg-gradient-to-r from-cyan-500 to-emerald-500' : 'bg-white/5'
                    }`}
                  />
                )}
              </div>
            ))}
          </motion.div>

          {/* Content */}
          <div className="flex-1 flex flex-col justify-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <h1 className="text-2xl font-light text-white mb-1">
                Security Options
              </h1>
              <p className="text-gray-400 mb-6">
                Set up additional security layers for your device
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="space-y-4"
            >
              {/* Password Authentication */}
              <div className="p-5 rounded-xl bg-white/5 border border-white/10">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                      hasPassword ? 'bg-gradient-to-br from-cyan-500/20 to-blue-500/20' : 'bg-white/5'
                    }`}>
                      <Lock className={`w-6 h-6 ${hasPassword ? 'text-cyan-400' : 'text-gray-500'}`} />
                    </div>
                    <div>
                      <h3 className="text-white font-medium">Password Authentication</h3>
                      <p className="text-gray-500 text-sm">
                        {hasPassword ? 'Password will be required at login' : 'Use password to unlock'}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setHasPassword(!hasPassword)}
                    className={`w-14 h-7 rounded-full relative transition-all duration-300 ${
                      hasPassword 
                        ? 'bg-gradient-to-r from-cyan-500 to-emerald-500' 
                        : 'bg-white/10'
                    }`}
                  >
                    <motion.div
                      animate={{ x: hasPassword ? 28 : 2 }}
                      className="w-6 h-6 rounded-full bg-white shadow-md absolute top-0.5"
                    />
                  </button>
                </div>
                {hasPassword && password && (
                  <div className="mt-3 pt-3 border-t border-white/10 flex items-center gap-2">
                    <Check className="w-4 h-4 text-green-400" />
                    <span className="text-green-400 text-sm">Password set from previous step</span>
                  </div>
                )}
              </div>

              {/* Pattern Lock */}
              <div className="p-5 rounded-xl bg-white/5 border border-white/10">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                      patternLock ? 'bg-gradient-to-br from-purple-500/20 to-pink-500/20' : 'bg-white/5'
                    }`}>
                      <Smartphone className={`w-6 h-6 ${patternLock ? 'text-purple-400' : 'text-gray-500'}`} />
                    </div>
                    <div>
                      <h3 className="text-white font-medium">Pattern Lock</h3>
                      <p className="text-gray-500 text-sm">
                        {patternLock ? 'Pattern configured' : 'Draw a pattern to unlock quickly'}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowPatternHelp(!showPatternHelp)}
                    className="p-2 rounded-lg hover:bg-white/10 text-gray-500 transition-all"
                  >
                    <Info className="w-4 h-4" />
                  </button>
                </div>

                {/* Pattern Grid */}
                <div className="flex flex-col items-center">
                  <div 
                    className="grid gap-6 p-4 select-none touch-none"
                    style={{ gridTemplateColumns: `repeat(${PATTERN_SIZE}, 1fr)` }}
                  >
                    {renderPatternGrid()}
                  </div>
                  
                  {patternError && (
                    <p className="text-red-400 text-xs flex items-center gap-1 mt-2">
                      <AlertCircle className="w-3 h-3" />
                      {patternError}
                    </p>
                  )}
                  
                  {patternLock && (
                    <div className="flex items-center gap-2 mt-2">
                      <Check className="w-4 h-4 text-green-400" />
                      <span className="text-green-400 text-sm">Pattern saved</span>
                      <button
                        onClick={clearPattern}
                        className="text-gray-500 text-xs hover:text-white transition-colors"
                      >
                        Clear
                      </button>
                    </div>
                  )}
                </div>

                <AnimatePresence>
                  {showPatternHelp && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="mt-4 pt-4 border-t border-white/10 overflow-hidden"
                    >
                      <p className="text-gray-400 text-xs">
                        Draw a pattern by connecting at least 4 dots. This pattern will be used as an alternative unlock method.
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Biometrics */}
              <div className="p-5 rounded-xl bg-white/5 border border-white/10">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                      biometricsEnabled ? 'bg-gradient-to-br from-emerald-500/20 to-teal-500/20' : 'bg-white/5'
                    }`}>
                      <Fingerprint className={`w-6 h-6 ${biometricsEnabled ? 'text-emerald-400' : 'text-gray-500'}`} />
                    </div>
                    <div>
                      <h3 className="text-white font-medium">Biometrics</h3>
                      <p className="text-gray-500 text-sm">
                        {biometricsEnabled ? 'Fingerprint/Face unlock enabled' : 'Use fingerprint or face to unlock'}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setBiometricsEnabled(!biometricsEnabled)}
                    className={`w-14 h-7 rounded-full relative transition-all duration-300 ${
                      biometricsEnabled 
                        ? 'bg-gradient-to-r from-emerald-500 to-teal-500' 
                        : 'bg-white/10'
                    }`}
                  >
                    <motion.div
                      animate={{ x: biometricsEnabled ? 28 : 2 }}
                      className="w-6 h-6 rounded-full bg-white shadow-md absolute top-0.5"
                    />
                  </button>
                </div>
                
                <div className="mt-3 pt-3 border-t border-white/10">
                  <p className="text-gray-500 text-xs flex items-center gap-1">
                    <Info className="w-3 h-3" />
                    Requires device with fingerprint sensor or camera
                  </p>
                </div>
              </div>

              {/* Security Summary */}
              <div className="p-4 rounded-xl bg-gradient-to-r from-cyan-500/10 to-emerald-500/10 border border-cyan-500/20">
                <h4 className="text-white text-sm font-medium mb-2 flex items-center gap-2">
                  <Shield className="w-4 h-4 text-cyan-400" />
                  Security Summary
                </h4>
                <div className="flex flex-wrap gap-2">
                  {hasPassword && (
                    <span className="px-2 py-1 bg-cyan-500/20 text-cyan-400 text-xs rounded-full">
                      Password
                    </span>
                  )}
                  {patternLock && (
                    <span className="px-2 py-1 bg-purple-500/20 text-purple-400 text-xs rounded-full">
                      Pattern
                    </span>
                  )}
                  {biometricsEnabled && (
                    <span className="px-2 py-1 bg-emerald-500/20 text-emerald-400 text-xs rounded-full">
                      Biometrics
                    </span>
                  )}
                  {!hasPassword && !patternLock && !biometricsEnabled && (
                    <span className="px-2 py-1 bg-yellow-500/20 text-yellow-400 text-xs rounded-full">
                      No security enabled
                    </span>
                  )}
                </div>
              </div>
            </motion.div>
          </div>

          {/* Footer */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="flex justify-between pt-4"
          >
            <button
              onClick={prevStep}
              className="flex items-center gap-2 px-5 py-3 bg-white/5 border border-white/10 text-gray-400 rounded-xl hover:bg-white/10 hover:text-white transition-all duration-300"
            >
              Back
            </button>
            <button
              onClick={nextStep}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-cyan-500 to-emerald-500 text-white rounded-xl font-medium shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/30 transition-all duration-300 hover:scale-105"
            >
              Continue
            </button>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
