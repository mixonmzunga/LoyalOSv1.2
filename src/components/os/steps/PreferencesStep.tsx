'use client'

import { motion } from 'framer-motion'
import { useInstallStore } from '@/store/install-store'
import { ArrowRight, ArrowLeft, Globe, DollarSign, Keyboard } from 'lucide-react'

const LANGUAGES = [
  { code: 'en-GB', name: 'English (UK)' },
  { code: 'en-US', name: 'English (US)' },
  { code: 'es-ES', name: 'Español (España)' },
  { code: 'fr-FR', name: 'Français' },
  { code: 'de-DE', name: 'Deutsch' },
  { code: 'zh-CN', name: '中文 (简体)' },
  { code: 'ja-JP', name: '日本語' },
  { code: 'ko-KR', name: '한국어' },
]

const CURRENCIES = [
  { code: 'USD', name: 'US Dollars ($)' },
  { code: 'EUR', name: 'Euro (€)' },
  { code: 'GBP', name: 'British Pound (£)' },
  { code: 'JPY', name: 'Japanese Yen (¥)' },
  { code: 'CNY', name: 'Chinese Yuan (¥)' },
  { code: 'KRW', name: 'Korean Won (₩)' },
]

const KEYBOARDS = [
  { code: 'en-US', name: 'English US' },
  { code: 'en-GB', name: 'English UK' },
  { code: 'es-ES', name: 'Spanish' },
  { code: 'fr-FR', name: 'French' },
  { code: 'de-DE', name: 'German' },
  { code: 'zh-CN', name: 'Chinese (Simplified)' },
  { code: 'ja-JP', name: 'Japanese' },
]

const STEP_ORDER = ['welcome', 'preferences', 'disk', 'installing', 'complete']

export function PreferencesStep() {
  const { 
    language, 
    currency, 
    keyboard, 
    setLanguage, 
    setCurrency, 
    setKeyboard,
    nextStep, 
    prevStep,
    currentStep 
  } = useInstallStore()

  const stepIndex = STEP_ORDER.indexOf(currentStep)

  return (
    <div className="bg-[#111118] rounded-3xl shadow-2xl overflow-hidden border border-white/10">
      <div className="flex min-h-[500px]">
        {/* Left Panel - Branding */}
        <div className="w-[30%] bg-[#0c0c12] p-8 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full blur-2xl" />
          <div className="absolute bottom-0 left-0 w-40 h-40 bg-pink-500/10 rounded-full blur-2xl" />
          
          <div className="relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="flex items-center gap-3 mb-8"
            >
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-pink-500 flex items-center justify-center shadow-lg">
                <span className="text-xl">✨</span>
              </div>
              <div>
                <h2 className="text-white font-semibold text-lg">LoyalOS</h2>
                <p className="text-gray-500 text-xs">Installer</p>
              </div>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="relative z-10"
          >
            <p className="text-gray-600 text-sm">Set up LoyalOS</p>
            <p className="text-gray-500 text-xs mt-2">A modern operating system</p>
          </motion.div>
        </div>

        {/* Right Panel - Content */}
        <div className="flex-1 p-10 flex flex-col">
          {/* Progress indicator */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-2 mb-8"
          >
            {[1, 2, 3].map((num) => (
              <div key={num} className="flex items-center gap-2">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all duration-300 ${
                    stepIndex + 1 >= num
                      ? 'bg-gradient-to-r from-orange-500 to-pink-500 text-white'
                      : 'bg-white/5 text-gray-600'
                  }`}
                >
                  {num}
                </div>
                {num < 3 && (
                  <div
                    className={`w-8 h-0.5 rounded transition-all duration-300 ${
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
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <h1 className="text-3xl font-light text-white mb-2">
                Setup Preferences
              </h1>
              <p className="text-gray-400 mb-8">
                Configure your regional settings
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="space-y-5"
            >
              {/* Language Dropdown */}
              <div>
                <label className="flex items-center gap-2 text-gray-400 text-sm mb-2">
                  <Globe className="w-4 h-4" />
                  Language
                </label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full px-4 py-3 bg-[#0c0c12] border border-white/10 rounded-xl text-white outline-none focus:border-orange-500/50 transition-all duration-300 appearance-none cursor-pointer"
                  style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='white' opacity='0.5'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center', backgroundSize: '20px' }}
                >
                  {LANGUAGES.map((lang) => (
                    <option key={lang.code} value={lang.code} className="bg-[#111118] text-white">
                      {lang.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Currency Dropdown */}
              <div>
                <label className="flex items-center gap-2 text-gray-400 text-sm mb-2">
                  <DollarSign className="w-4 h-4" />
                  Currency
                </label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-full px-4 py-3 bg-[#0c0c12] border border-white/10 rounded-xl text-white outline-none focus:border-orange-500/50 transition-all duration-300 appearance-none cursor-pointer"
                  style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='white' opacity='0.5'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center', backgroundSize: '20px' }}
                >
                  {CURRENCIES.map((curr) => (
                    <option key={curr.code} value={curr.code} className="bg-[#111118] text-white">
                      {curr.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Keyboard Dropdown */}
              <div>
                <label className="flex items-center gap-2 text-gray-400 text-sm mb-2">
                  <Keyboard className="w-4 h-4" />
                  Keyboard Layout
                </label>
                <select
                  value={keyboard}
                  onChange={(e) => setKeyboard(e.target.value)}
                  className="w-full px-4 py-3 bg-[#0c0c12] border border-white/10 rounded-xl text-white outline-none focus:border-orange-500/50 transition-all duration-300 appearance-none cursor-pointer"
                  style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='white' opacity='0.5'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center', backgroundSize: '20px' }}
                >
                  {KEYBOARDS.map((kb) => (
                    <option key={kb.code} value={kb.code} className="bg-[#111118] text-white">
                      {kb.name}
                    </option>
                  ))}
                </select>
              </div>
            </motion.div>
          </div>

          {/* Footer */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="flex justify-between pt-6"
          >
            <button
              onClick={prevStep}
              className="flex items-center gap-2 px-5 py-3 bg-white/5 border border-white/10 text-gray-400 rounded-xl hover:bg-white/10 hover:text-white transition-all duration-300"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>
            <button
              onClick={nextStep}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-orange-500 to-pink-500 text-white rounded-xl font-medium shadow-lg shadow-orange-500/20 hover:shadow-orange-500/30 transition-all duration-300 hover:scale-105"
            >
              Next
              <ArrowRight className="w-4 h-4" />
            </button>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
