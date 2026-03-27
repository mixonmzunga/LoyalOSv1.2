'use client'

import { motion } from 'framer-motion'
import { useInstallStore } from '@/store/install-store'
import { ArrowRight, ArrowLeft, HardDrive, Usb, Zap, Check } from 'lucide-react'

const STEP_ORDER = ['welcome', 'preferences', 'disk', 'installing', 'complete']

export function DiskStep() {
  const { disks, selectedDisk, setSelectedDisk, nextStep, prevStep, currentStep } = useInstallStore()

  const stepIndex = STEP_ORDER.indexOf(currentStep)

  const getDiskIcon = (type: string) => {
    switch (type) {
      case 'SSD':
        return <Zap className="w-6 h-6" />
      case 'Removable':
        return <Usb className="w-6 h-6" />
      default:
        return <HardDrive className="w-6 h-6" />
    }
  }

  return (
    <div className="bg-[#111118] rounded-3xl shadow-2xl overflow-hidden border border-white/10">
      <div className="flex min-h-[380px]">
        {/* Left Panel - Branding */}
        <div className="w-[30%] bg-[#0c0c12] p-6 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full blur-2xl" />
          <div className="absolute bottom-0 left-0 w-40 h-40 bg-pink-500/10 rounded-full blur-2xl" />
          
          <div className="relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="flex items-center gap-3 mb-6"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-pink-500 flex items-center justify-center shadow-lg">
                <span className="text-lg">✨</span>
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
            <p className="text-gray-500 text-xs mt-1">A modern operating system experience</p>
          </motion.div>
        </div>

        {/* Right Panel - Content */}
        <div className="flex-1 p-6 flex flex-col">
          {/* Progress indicator */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-2 mb-6"
          >
            {[1, 2, 3].map((num) => (
              <div key={num} className="flex items-center gap-2">
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium transition-all duration-300 ${
                    stepIndex + 1 >= num
                      ? 'bg-gradient-to-r from-orange-500 to-pink-500 text-white'
                      : 'bg-white/5 text-gray-600'
                  }`}
                >
                  {num}
                </div>
                {num < 3 && (
                  <div
                    className={`w-6 h-0.5 rounded transition-all duration-300 ${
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
              <h1 className="text-2xl font-light text-white mb-1">
                Choose a Disk
              </h1>
              <p className="text-gray-400 mb-5">
                Select where to install LoyalOS
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="grid grid-cols-2 gap-3"
            >
              {disks.map((disk, index) => (
                <motion.button
                  key={disk.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + index * 0.1 }}
                  onClick={() => setSelectedDisk(disk.id)}
                  className={`relative p-4 rounded-xl text-left transition-all duration-300 ${
                    selectedDisk === disk.id
                      ? 'bg-gradient-to-br from-orange-500/20 to-pink-500/20 border-2 border-orange-500'
                      : 'bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20'
                  }`}
                >
                  {selectedDisk === disk.id && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute top-2 right-2 w-5 h-5 bg-gradient-to-r from-orange-500 to-pink-500 rounded-full flex items-center justify-center"
                    >
                      <Check className="w-3 h-3 text-white" />
                    </motion.div>
                  )}
                  
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${
                    selectedDisk === disk.id
                      ? 'bg-gradient-to-br from-orange-500 to-pink-500'
                      : 'bg-white/10'
                  }`}>
                    <span className={selectedDisk === disk.id ? 'text-white' : 'text-gray-500'}>
                      {getDiskIcon(disk.type)}
                    </span>
                  </div>
                  
                  <h3 className="text-white font-medium text-sm mb-0.5">{disk.name}</h3>
                  <p className="text-gray-500 text-sm">{disk.type}</p>
                  <p className="text-gray-600 text-xs">{disk.size}</p>
                </motion.button>
              ))}
            </motion.div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="text-gray-600 text-xs mt-3 flex items-center gap-2"
            >
              <span className="text-yellow-500">⚠️</span>
              All data on the selected disk will be erased
            </motion.p>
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
              className="flex items-center gap-2 px-4 py-2.5 bg-white/5 border border-white/10 text-gray-400 rounded-lg hover:bg-white/10 hover:text-white transition-all duration-300 text-sm"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>
            <button
              onClick={nextStep}
              disabled={!selectedDisk}
              className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-orange-500 to-pink-500 text-white rounded-lg font-medium shadow-lg shadow-orange-500/20 hover:shadow-orange-500/30 transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 text-sm"
            >
              Install
              <ArrowRight className="w-4 h-4" />
            </button>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
