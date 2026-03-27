'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Clock, Globe, Plus, Trash2, Timer, AlarmClock } from 'lucide-react'

interface WorldClock {
  id: string
  city: string
  timezone: string
}

export function ClockApp() {
  const [currentTime, setCurrentTime] = useState(new Date())
  const [activeTab, setActiveTab] = useState<'clock' | 'alarm' | 'timer'>('clock')
  const [worldClocks, setWorldClocks] = useState<WorldClock[]>([
    { id: '1', city: 'New York', timezone: 'America/New_York' },
    { id: '2', city: 'London', timezone: 'Europe/London' },
    { id: '3', city: 'Tokyo', timezone: 'Asia/Tokyo' },
  ])
  const [timerSeconds, setTimerSeconds] = useState(0)
  const [timerRunning, setTimerRunning] = useState(false)

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    let interval: NodeJS.Timeout
    if (timerRunning && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds(prev => {
          if (prev <= 1) {
            setTimerRunning(false)
            return 0
          }
          return prev - 1
        })
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [timerRunning, timerSeconds])

  const getTimeInTimezone = (timezone: string) => {
    return new Date().toLocaleTimeString('en-US', {
      timeZone: timezone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    })
  }

  const formatTimer = (seconds: number) => {
    const h = Math.floor(seconds / 3600)
    const m = Math.floor((seconds % 3600) / 60)
    const s = seconds % 60
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
  }

  const addTimerMinutes = (minutes: number) => {
    setTimerSeconds(prev => prev + minutes * 60)
  }

  const tabs = [
    { id: 'clock' as const, label: 'Clock', icon: Globe },
    { id: 'alarm' as const, label: 'Alarm', icon: AlarmClock },
    { id: 'timer' as const, label: 'Timer', icon: Timer },
  ]

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-gray-900 to-black">
      {/* Tabs */}
      <div className="flex border-b border-gray-800">
        {tabs.map((tab) => (
          <motion.button
            key={tab.id}
            whileHover={{ backgroundColor: 'rgba(255,255,255,0.05)' }}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 flex items-center justify-center gap-2 py-4 text-sm font-medium transition-colors ${
              activeTab === tab.id ? 'text-orange-500 border-b-2 border-orange-500' : 'text-gray-400'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </motion.button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {activeTab === 'clock' && (
          <div className="space-y-6">
            {/* Main Clock */}
            <div className="text-center mb-8">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
                className="w-48 h-48 mx-auto relative"
              >
                {/* Clock face */}
                <div className="absolute inset-0 rounded-full border-4 border-gray-700" />
                {/* Hour markers */}
                {[...Array(12)].map((_, i) => (
                  <div
                    key={i}
                    className="absolute w-1 h-3 bg-gray-500"
                    style={{
                      left: '50%',
                      top: '8px',
                      transform: `translateX(-50%) rotate(${i * 30}deg)`,
                      transformOrigin: 'center 88px',
                    }}
                  />
                ))}
                {/* Hour hand */}
                <motion.div
                  className="absolute w-1 h-12 bg-white rounded-full"
                  style={{
                    left: '50%',
                    bottom: '50%',
                    transform: `translateX(-50%) rotate(${currentTime.getHours() % 12 * 30 + currentTime.getMinutes() * 0.5}deg)`,
                    transformOrigin: 'center bottom',
                  }}
                />
                {/* Minute hand */}
                <motion.div
                  className="absolute w-0.5 h-16 bg-gray-300 rounded-full"
                  style={{
                    left: '50%',
                    bottom: '50%',
                    transform: `translateX(-50%) rotate(${currentTime.getMinutes() * 6}deg)`,
                    transformOrigin: 'center bottom',
                  }}
                />
                {/* Second hand */}
                <motion.div
                  className="absolute w-0.5 h-20 bg-orange-500 rounded-full"
                  style={{
                    left: '50%',
                    bottom: '50%',
                    transform: `translateX(-50%) rotate(${currentTime.getSeconds() * 6}deg)`,
                    transformOrigin: 'center bottom',
                  }}
                />
                {/* Center dot */}
                <div className="absolute w-3 h-3 bg-orange-500 rounded-full left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" />
              </motion.div>
              <p className="text-4xl font-light text-white mt-6">
                {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </p>
              <p className="text-gray-400 mt-2">
                {currentTime.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}
              </p>
            </div>

            {/* World Clocks */}
            <div className="space-y-3">
              <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wider">World Clocks</h3>
              {worldClocks.map((clock) => (
                <motion.div
                  key={clock.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center justify-between p-4 bg-gray-800/50 rounded-xl"
                >
                  <div>
                    <p className="text-white font-medium">{clock.city}</p>
                    <p className="text-gray-400 text-sm">{clock.timezone.split('/')[1]}</p>
                  </div>
                  <p className="text-2xl font-light text-white">
                    {getTimeInTimezone(clock.timezone)}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'alarm' && (
          <div className="text-center py-12">
            <AlarmClock className="w-16 h-16 mx-auto text-gray-600 mb-4" />
            <p className="text-gray-400">No alarms set</p>
            <p className="text-gray-500 text-sm mt-2">Tap + to add an alarm</p>
          </div>
        )}

        {activeTab === 'timer' && (
          <div className="text-center space-y-8">
            <div className="py-8">
              <p className="text-6xl font-light text-white font-mono">
                {formatTimer(timerSeconds)}
              </p>
            </div>

            {/* Quick add buttons */}
            <div className="flex flex-wrap justify-center gap-2">
              {[1, 5, 10, 15, 30].map((min) => (
                <motion.button
                  key={min}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => addTimerMinutes(min)}
                  className="px-4 py-2 bg-gray-800 text-white rounded-full text-sm hover:bg-gray-700"
                >
                  +{min}m
                </motion.button>
              ))}
            </div>

            {/* Controls */}
            <div className="flex justify-center gap-4">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setTimerRunning(!timerRunning)}
                disabled={timerSeconds === 0}
                className="px-8 py-3 bg-orange-500 text-white rounded-full font-medium disabled:opacity-50"
              >
                {timerRunning ? 'Pause' : 'Start'}
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setTimerRunning(false)
                  setTimerSeconds(0)
                }}
                className="px-8 py-3 bg-gray-700 text-white rounded-full font-medium"
              >
                Reset
              </motion.button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
