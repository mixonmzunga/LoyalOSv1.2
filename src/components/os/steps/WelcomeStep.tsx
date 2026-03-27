'use client'

import { motion } from 'framer-motion'
import { useInstallStore } from '@/store/install-store'
import { ArrowRight } from 'lucide-react'

const STEP_ORDER = ['welcome', 'preferences', 'disk', 'installing', 'complete']

export function WelcomeStep() {
  const nextStep = useInstallStore((state) => state.nextStep)
  const currentStep = useInstallStore((state) => state.currentStep)

  const stepIndex = STEP_ORDER.indexOf(currentStep)

  return (
    <div className="bg-[#111118] rounded-3xl shadow-2xl overflow-hidden border border-white/10">
      <div className="flex min-h-[500px]">
        {/* Left Panel - Branding */}
        <div className="w-[30%] bg-[#0c0c12] p-8 flex flex-col justify-between relative overflow-hidden">
          {/* Decorative elements */}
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
            <p className="text-gray-600 text-sm leading-relaxed">
              Set up LoyalOS
            </p>
            <p className="text-gray-500 text-xs mt-2">
              A modern operating system experience
            </p>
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
              <h1 className="text-3xl font-light text-white mb-4">
                Welcome to LoyalOS
              </h1>
              <p className="text-gray-400 leading-relaxed max-w-md">
                We'll guide you through setting up your new operating system. 
                This process will take just a few minutes to complete.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="mt-8 space-y-3"
            >
              <div className="flex items-center gap-3 text-gray-500">
                <div className="w-2 h-2 rounded-full bg-emerald-500" />
                <span className="text-sm">Configure your preferences</span>
              </div>
              <div className="flex items-center gap-3 text-gray-500">
                <div className="w-2 h-2 rounded-full bg-emerald-500" />
                <span className="text-sm">Select installation disk</span>
              </div>
              <div className="flex items-center gap-3 text-gray-500">
                <div className="w-2 h-2 rounded-full bg-emerald-500" />
                <span className="text-sm">Complete setup</span>
              </div>
            </motion.div>
          </div>

          {/* Footer */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="flex justify-end pt-6"
          >
            <button
              onClick={nextStep}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-orange-500 to-pink-500 text-white rounded-xl font-medium shadow-lg shadow-orange-500/20 hover:shadow-orange-500/30 transition-all duration-300 hover:scale-105"
            >
              Start Now
              <ArrowRight className="w-4 h-4" />
            </button>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
