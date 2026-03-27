'use client'

import { motion } from 'framer-motion'
import { useInstallStore } from '@/store/install-store'
import { Sun, Moon, Monitor, Check } from 'lucide-react'

const THEMES = [
  { id: 'light', label: 'Light', icon: Sun },
  { id: 'dark', label: 'Dark', icon: Moon },
  { id: 'auto', label: 'Auto', icon: Monitor },
] as const

const ACCENT_COLORS = [
  { id: 'orange', color: '#F97316' },
  { id: 'purple', color: '#8B5CF6' },
  { id: 'blue', color: '#3B82F6' },
  { id: 'cyan', color: '#06B6D4' },
  { id: 'green', color: '#10B981' },
  { id: 'pink', color: '#EC4899' },
  { id: 'red', color: '#EF4444' },
  { id: 'yellow', color: '#F59E0B' },
]

const STEP_ORDER = ['welcome', 'preferences', 'theme', 'account', 'profileImage', 'security', 'disk', 'installing', 'complete']

export function ThemeStep() {
  const { theme, setTheme, accentColor, setAccentColor, nextStep, prevStep, currentStep } = useInstallStore()
  const stepIndex = STEP_ORDER.indexOf(currentStep)

  return (
    <div className="bg-[#111118] rounded-3xl shadow-2xl overflow-hidden border border-white/10">
      <div className="flex min-h-[380px]">
        {/* Left Panel - Branding */}
        <div className="w-[25%] bg-[#0c0c12] p-5 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/10 rounded-full blur-2xl" />
          <div className="absolute bottom-0 left-0 w-28 h-28 bg-orange-500/10 rounded-full blur-2xl" />
          
          <div className="relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="flex items-center gap-2"
            >
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-lg">
                <span className="text-base">🎨</span>
              </div>
              <div>
                <h2 className="text-white font-semibold text-sm">LoyalOS</h2>
                <p className="text-gray-500 text-[10px]">Theme Setup</p>
              </div>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="relative z-10"
          >
            <p className="text-gray-600 text-xs">Personalize your experience</p>
          </motion.div>
        </div>

        {/* Right Panel - Content */}
        <div className="flex-1 p-6 flex flex-col">
          {/* Progress indicator */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-1.5 mb-5"
          >
            {[1, 2, 3, 4, 5, 6].map((num) => (
              <div key={num} className="flex items-center gap-1.5">
                <div
                  className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-medium transition-all duration-300 ${
                    stepIndex + 1 >= num
                      ? 'bg-gradient-to-r from-orange-500 to-pink-500 text-white'
                      : 'bg-white/5 text-gray-600'
                  }`}
                >
                  {num}
                </div>
                {num < 6 && (
                  <div
                    className={`w-4 h-0.5 rounded transition-all duration-300 ${
                      stepIndex + 1 > num ? 'bg-gradient-to-r from-orange-500 to-pink-500' : 'bg-white/5'
                    }`}
                  />
                )}
              </div>
            ))}
          </motion.div>

          {/* Content */}
          <div className="flex-1 flex flex-col justify-center">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="mb-4"
            >
              <h1 className="text-xl font-light text-white mb-0.5">
                Choose Your Theme
              </h1>
              <p className="text-gray-400 text-sm">
                Select how LoyalOS will look
              </p>
            </motion.div>

            {/* Theme Selection - Compact inline style */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="flex gap-3 mb-5"
            >
              {THEMES.map((t) => {
                const Icon = t.icon
                const isSelected = theme === t.id
                
                return (
                  <motion.button
                    key={t.id}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setTheme(t.id as 'light' | 'dark' | 'auto')}
                    className={`flex-1 flex items-center gap-2 px-3 py-2.5 rounded-lg transition-all duration-300 ${
                      isSelected 
                        ? 'bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500' 
                        : 'bg-white/5 border border-white/10 hover:bg-white/10'
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                      isSelected ? 'bg-gradient-to-br from-purple-500 to-pink-500' : 'bg-white/10'
                    }`}>
                      <Icon className={`w-4 h-4 ${isSelected ? 'text-white' : 'text-gray-400'}`} />
                    </div>
                    <span className="text-white font-medium text-sm">{t.label}</span>
                    {isSelected && (
                      <Check className="w-3.5 h-3.5 text-purple-400 ml-auto" />
                    )}
                  </motion.button>
                )
              })}
            </motion.div>

            {/* Accent Color Selection */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="flex items-center gap-4"
            >
              <h3 className="text-xs font-medium text-gray-400">Accent Color</h3>
              <div className="flex gap-2">
                {ACCENT_COLORS.map((c) => (
                  <motion.button
                    key={c.id}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setAccentColor(c.color)}
                    className={`w-7 h-7 rounded-full relative transition-all ${
                      accentColor === c.color ? 'ring-2 ring-white ring-offset-1 ring-offset-[#111118]' : ''
                    }`}
                    style={{ 
                      background: c.color,
                      boxShadow: accentColor === c.color ? `0 0 12px ${c.color}60` : `0 2px 8px ${c.color}30`
                    }}
                  >
                    {accentColor === c.color && (
                      <Check className="w-3 h-3 text-white absolute inset-0 m-auto" />
                    )}
                  </motion.button>
                ))}
              </div>
            </motion.div>

            {/* Preview - Inline compact */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="mt-4 flex items-center gap-2"
            >
              <span className="text-[10px] text-gray-500">Preview:</span>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5">
                <div 
                  className="w-5 h-5 rounded"
                  style={{ background: accentColor }}
                />
                <div className="h-1.5 rounded bg-white/20 w-12" />
                <button 
                  className="px-2 py-0.5 rounded text-white text-[10px] font-medium"
                  style={{ background: accentColor }}
                >
                  Button
                </button>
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
              className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 text-gray-400 rounded-lg hover:bg-white/10 hover:text-white transition-all duration-300 text-sm"
            >
              Back
            </button>
            <button
              onClick={nextStep}
              className="flex items-center gap-2 px-5 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg font-medium text-sm shadow-lg shadow-purple-500/20 hover:shadow-purple-500/30 transition-all duration-300 hover:scale-105"
            >
              Continue
            </button>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
