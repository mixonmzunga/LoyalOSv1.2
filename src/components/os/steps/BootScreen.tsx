'use client'

import { useEffect, useState, useCallback } from 'react'

interface BootLine {
  text: string
  delay: number
  type?: 'normal' | 'success' | 'warning' | 'info'
}

const BOOT_SEQUENCE: BootLine[] = [
  { text: 'LoyalOS BIOS v3.0.0', delay: 0, type: 'info' },
  { text: 'Copyright (c) 2024 LoyalOS Systems Inc.', delay: 100, type: 'normal' },
  { text: '', delay: 200, type: 'normal' },
  { text: 'Initializing system...', delay: 400, type: 'normal' },
  { text: 'CPU: Virtual Processor @ 3.2GHz', delay: 600, type: 'normal' },
  { text: 'Memory: 16384 MB RAM detected', delay: 800, type: 'normal' },
  { text: '', delay: 900, type: 'normal' },
  { text: 'Checking boot devices...', delay: 1100, type: 'normal' },
  { text: '  SATA-0: SSD 256GB - OK', delay: 1300, type: 'success' },
  { text: '  SATA-1: HDD 1TB - OK', delay: 1500, type: 'success' },
  { text: '  USB: Removable Drive - OK', delay: 1700, type: 'success' },
  { text: '', delay: 1800, type: 'normal' },
  { text: 'Loading boot manager...', delay: 2000, type: 'normal' },
  { text: 'Verifying system integrity...', delay: 2300, type: 'normal' },
  { text: 'System integrity verified.', delay: 2800, type: 'success' },
  { text: '', delay: 3000, type: 'normal' },
  { text: 'Starting LoyalOS Installer...', delay: 3300, type: 'info' },
]

interface BootScreenProps {
  onComplete?: () => void
}

export function BootScreen({ onComplete }: BootScreenProps) {
  const [lines, setLines] = useState<BootLine[]>([])
  const [showCursor, setShowCursor] = useState(true)

  const getTextColor = (type?: string) => {
    switch (type) {
      case 'success':
        return 'text-emerald-400'
      case 'warning':
        return 'text-yellow-400'
      case 'info':
        return 'text-cyan-400'
      default:
        return 'text-gray-300'
    }
  }

  useEffect(() => {
    const timeouts: ReturnType<typeof setTimeout>[] = []

    BOOT_SEQUENCE.forEach((line) => {
      const timeout = setTimeout(() => {
        setLines(prev => [...prev, line])
      }, line.delay)
      timeouts.push(timeout)
    })

    // Complete boot sequence
    const completeTimeout = setTimeout(() => {
      onComplete?.()
    }, 4000)
    timeouts.push(completeTimeout)

    // Cursor blink
    const cursorInterval = setInterval(() => {
      setShowCursor(prev => !prev)
    }, 530)

    return () => {
      timeouts.forEach(clearTimeout)
      clearInterval(cursorInterval)
    }
  }, [onComplete])

  return (
    <div className="fixed inset-0 bg-[#0a0a0f] overflow-hidden">
      {/* Scanline effect */}
      <div 
        className="absolute inset-0 pointer-events-none z-50"
        style={{
          background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.1) 0px, rgba(0,0,0,0.1) 1px, transparent 1px, transparent 2px)'
        }}
      />
      
      {/* Subtle vignette */}
      <div 
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at center, transparent 0%, rgba(0,0,0,0.3) 100%)'
        }}
      />

      {/* Boot content */}
      <div className="relative h-full p-8 font-mono text-sm leading-relaxed">
        {/* BIOS Header */}
        <div className="mb-6 pb-4 border-b border-gray-800">
          <div className="flex justify-between items-start">
            <div>
              <div className="text-cyan-400 text-lg font-bold">LoyalOS</div>
              <div className="text-gray-600 text-xs mt-1">System Initialization</div>
            </div>
            <div className="text-right text-gray-600 text-xs">
              <div>Press DEL for Setup</div>
              <div>Press F12 for Boot Menu</div>
            </div>
          </div>
        </div>

        {/* Boot log */}
        <div className="space-y-1 overflow-hidden">
          {lines.map((line, index) => (
            <div
              key={index}
              className={`${getTextColor(line.type)} whitespace-pre`}
            >
              {line.text || '\u00A0'}
            </div>
          ))}
          
          {/* Cursor */}
          <span className={`inline-block w-2 h-4 bg-gray-300 ml-1 ${showCursor ? 'opacity-100' : 'opacity-0'}`} />
        </div>

        {/* Bottom bar */}
        <div className="absolute bottom-4 left-8 right-8 flex justify-between text-gray-700 text-xs">
          <span>LoyalOS Installer v3.0.0</span>
          <span>Memory Test: 16384MB OK</span>
        </div>
      </div>
    </div>
  )
}
