'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { HardDrive, Database, PieChart, Trash2, Folder, File, AlertCircle, CheckCircle, Activity } from 'lucide-react'

interface DiskInfo {
  id: string
  name: string
  total: number
  used: number
  type: 'SSD' | 'HDD'
}

interface StorageCategory {
  name: string
  size: string
  percentage: number
  color: string
  icon: React.ComponentType<{ className?: string }>
}

const DISKS: DiskInfo[] = [
  { id: '1', name: 'System Drive (C:)', total: 512, used: 342, type: 'SSD' },
  { id: '2', name: 'Data Drive (D:)', total: 1024, used: 456, type: 'HDD' },
]

const CATEGORIES: StorageCategory[] = [
  { name: 'Applications', size: '45.2 GB', percentage: 28, color: '#8B5CF6', icon: Database },
  { name: 'Documents', size: '12.8 GB', percentage: 8, color: '#3B82F6', icon: File },
  { name: 'Media', size: '89.4 GB', percentage: 55, color: '#EC4899', icon: Folder },
  { name: 'System', size: '15.6 GB', percentage: 9, color: '#6B7280', icon: Activity },
]

export function DiskApp() {
  const [selectedDisk, setSelectedDisk] = useState<DiskInfo>(DISKS[0])
  const [scanProgress, setScanProgress] = useState(0)
  const [isScanning, setIsScanning] = useState(false)

  const runScan = () => {
    setIsScanning(true)
    setScanProgress(0)
  }

  useEffect(() => {
    if (isScanning && scanProgress < 100) {
      const timer = setTimeout(() => {
        const newProgress = Math.min(scanProgress + 2, 100)
        setScanProgress(newProgress)
        if (newProgress >= 100) {
          setIsScanning(false)
        }
      }, 50)
      return () => clearTimeout(timer)
    }
  }, [isScanning, scanProgress])

  const usedPercentage = (selectedDisk.used / selectedDisk.total) * 100
  const freeSpace = selectedDisk.total - selectedDisk.used

  return (
    <div className="flex flex-col h-full bg-gradient-to-br from-gray-900 to-gray-800">
      {/* Header */}
      <div className="p-4 border-b border-gray-700 shrink-0">
        <h2 className="text-xl font-semibold text-white">Disk Storage</h2>
        <p className="text-gray-400 text-sm mt-1">Manage your storage space</p>
      </div>

      {/* Disk selector */}
      <div className="flex gap-2 px-4 py-3 border-b border-gray-800 shrink-0">
        {DISKS.map((disk) => (
          <motion.button
            key={disk.id}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setSelectedDisk(disk)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-colors ${
              selectedDisk.id === disk.id
                ? 'bg-orange-500 text-white'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            <HardDrive className="w-4 h-4" />
            <span className="text-sm font-medium">{disk.name}</span>
          </motion.button>
        ))}
      </div>

      {/* Main content */}
      <div className="flex-1 overflow-y-auto p-4">
        {/* Disk overview */}
        <div className="bg-gray-800/50 rounded-xl p-6 mb-6">
          <div className="flex items-start gap-6">
            {/* Disk visualization */}
            <div className="relative">
              <svg viewBox="0 0 100 100" className="w-32 h-32 transform -rotate-90">
                {/* Background circle */}
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="none"
                  stroke="rgba(255,255,255,0.1)"
                  strokeWidth="12"
                />
                {/* Used space */}
                <motion.circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="none"
                  stroke="#EF4444"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={`${usedPercentage * 2.51} 251`}
                  initial={{ strokeDasharray: '0 251' }}
                  animate={{ strokeDasharray: `${usedPercentage * 2.51} 251` }}
                  transition={{ duration: 1, ease: 'easeOut' }}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <p className="text-2xl font-bold text-white">{Math.round(usedPercentage)}%</p>
                  <p className="text-xs text-gray-400">Used</p>
                </div>
              </div>
            </div>

            {/* Disk info */}
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <HardDrive className="w-5 h-5 text-orange-500" />
                <h3 className="text-lg font-semibold text-white">{selectedDisk.name}</h3>
              </div>
              <p className="text-gray-400 text-sm mb-4">{selectedDisk.type} Drive</p>

              <div className="grid grid-cols-3 gap-4">
                <div className="bg-gray-900/50 rounded-lg p-3">
                  <p className="text-gray-400 text-xs mb-1">Total</p>
                  <p className="text-white font-semibold">{selectedDisk.total} GB</p>
                </div>
                <div className="bg-gray-900/50 rounded-lg p-3">
                  <p className="text-gray-400 text-xs mb-1">Used</p>
                  <p className="text-red-400 font-semibold">{selectedDisk.used} GB</p>
                </div>
                <div className="bg-gray-900/50 rounded-lg p-3">
                  <p className="text-gray-400 text-xs mb-1">Free</p>
                  <p className="text-green-400 font-semibold">{freeSpace} GB</p>
                </div>
              </div>

              {/* Status */}
              <div className="flex items-center gap-2 mt-4">
                {usedPercentage > 80 ? (
                  <>
                    <AlertCircle className="w-4 h-4 text-red-500" />
                    <span className="text-red-400 text-sm">Low disk space</span>
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-green-400 text-sm">Storage status good</span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Storage breakdown */}
        <div className="mb-6">
          <h3 className="text-sm font-medium text-gray-400 mb-3">Storage Breakdown</h3>
          <div className="space-y-3">
            {CATEGORIES.map((category) => (
              <div key={category.name} className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                  style={{ backgroundColor: category.color + '20' }}
                >
                  <category.icon className="w-5 h-5" style={{ color: category.color }} />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-white font-medium">{category.name}</p>
                    <p className="text-gray-400 text-sm">{category.size}</p>
                  </div>
                  <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full rounded-full"
                      style={{ backgroundColor: category.color }}
                      initial={{ width: 0 }}
                      animate={{ width: `${category.percentage}%` }}
                      transition={{ duration: 0.5, delay: 0.2 }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={runScan}
            disabled={isScanning}
            className="flex-1 flex items-center justify-center gap-2 py-3 bg-gray-800 hover:bg-gray-700 text-white rounded-xl disabled:opacity-50"
          >
            <Activity className="w-5 h-5" />
            {isScanning ? `Scanning... ${scanProgress}%` : 'Scan for Issues'}
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="flex-1 flex items-center justify-center gap-2 py-3 bg-gray-800 hover:bg-gray-700 text-white rounded-xl"
          >
            <Trash2 className="w-5 h-5" />
            Clean Up
          </motion.button>
        </div>
      </div>
    </div>
  )
}
