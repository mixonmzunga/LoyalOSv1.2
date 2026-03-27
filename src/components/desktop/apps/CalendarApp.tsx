'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Plus, Clock, MapPin } from 'lucide-react'

interface Event {
  id: string
  title: string
  date: Date
  time: string
  location?: string
  color: string
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export function CalendarApp() {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date())
  const [events] = useState<Event[]>([
    { id: '1', title: 'Team Meeting', date: new Date(), time: '10:00 AM', location: 'Conference Room', color: '#8B5CF6' },
    { id: '2', title: 'Lunch with Client', date: new Date(Date.now() + 86400000), time: '12:30 PM', location: 'Downtown Cafe', color: '#EC4899' },
    { id: '3', title: 'Project Deadline', date: new Date(Date.now() + 172800000), time: '5:00 PM', color: '#EF4444' },
    { id: '4', title: 'Gym Session', date: new Date(Date.now() + 259200000), time: '6:00 PM', location: 'Fitness Center', color: '#10B981' },
  ])

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startingDayOfWeek = firstDay.getDay()

    const days: (number | null)[] = []
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null)
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i)
    }
    return days
  }

  const navigateMonth = (direction: -1 | 1) => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + direction, 1))
  }

  const isToday = (day: number) => {
    const today = new Date()
    return day === today.getDate() &&
      currentDate.getMonth() === today.getMonth() &&
      currentDate.getFullYear() === today.getFullYear()
  }

  const isSelected = (day: number) => {
    if (!selectedDate) return false
    return day === selectedDate.getDate() &&
      currentDate.getMonth() === selectedDate.getMonth() &&
      currentDate.getFullYear() === selectedDate.getFullYear()
  }

  const hasEvent = (day: number) => {
    return events.some(event => {
      const eventDate = new Date(event.date)
      return day === eventDate.getDate() &&
        currentDate.getMonth() === eventDate.getMonth() &&
        currentDate.getFullYear() === eventDate.getFullYear()
    })
  }

  const getEventsForDate = (date: Date) => {
    return events.filter(event => {
      const eventDate = new Date(event.date)
      return date.getDate() === eventDate.getDate() &&
        date.getMonth() === eventDate.getMonth() &&
        date.getFullYear() === eventDate.getFullYear()
    })
  }

  const days = getDaysInMonth(currentDate)
  const selectedEvents = selectedDate ? getEventsForDate(selectedDate) : []

  return (
    <div className="flex h-full bg-gradient-to-br from-gray-900 to-gray-800">
      {/* Calendar Grid */}
      <div className="flex-1 p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">
            {MONTHS[currentDate.getMonth()]} {currentDate.getFullYear()}
          </h2>
          <div className="flex items-center gap-2">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => navigateMonth(-1)}
              className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg"
            >
              <ChevronLeft className="w-5 h-5" />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setCurrentDate(new Date())}
              className="px-3 py-1 text-sm text-orange-500 hover:bg-gray-700 rounded-lg"
            >
              Today
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => navigateMonth(1)}
              className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg"
            >
              <ChevronRight className="w-5 h-5" />
            </motion.button>
          </div>
        </div>

        {/* Days of week */}
        <div className="grid grid-cols-7 gap-1 mb-2">
          {DAYS.map(day => (
            <div key={day} className="text-center text-xs font-medium text-gray-400 py-2">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar days */}
        <div className="grid grid-cols-7 gap-1">
          {days.map((day, index) => (
            <motion.button
              key={index}
              whileHover={{ backgroundColor: 'rgba(255,255,255,0.1)' }}
              onClick={() => day && setSelectedDate(new Date(currentDate.getFullYear(), currentDate.getMonth(), day))}
              disabled={!day}
              className={`aspect-square p-2 rounded-lg text-sm relative transition-colors ${
                day
                  ? isSelected(day)
                    ? 'bg-orange-500 text-white'
                    : isToday(day)
                    ? 'bg-gray-700 text-white'
                    : 'text-gray-300 hover:bg-gray-700/50'
                  : ''
              }`}
            >
              {day}
              {day && hasEvent(day) && (
                <div
                  className={`absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full ${
                    isSelected(day) ? 'bg-white' : 'bg-orange-500'
                  }`}
                />
              )}
            </motion.button>
          ))}
        </div>
      </div>

      {/* Events sidebar */}
      <div className="w-72 border-l border-gray-700 p-4 flex flex-col">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">
            {selectedDate?.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
          </h3>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            className="p-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg"
          >
            <Plus className="w-4 h-4" />
          </motion.button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-3">
          {selectedEvents.length > 0 ? (
            selectedEvents.map(event => (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3 bg-gray-800 rounded-xl"
                style={{ borderLeft: `4px solid ${event.color}` }}
              >
                <h4 className="font-medium text-white">{event.title}</h4>
                <div className="flex items-center gap-2 mt-2 text-gray-400 text-sm">
                  <Clock className="w-3 h-3" />
                  <span>{event.time}</span>
                </div>
                {event.location && (
                  <div className="flex items-center gap-2 mt-1 text-gray-400 text-sm">
                    <MapPin className="w-3 h-3" />
                    <span>{event.location}</span>
                  </div>
                )}
              </motion.div>
            ))
          ) : (
            <div className="text-center py-8 text-gray-500">
              <p>No events for this day</p>
              <p className="text-sm mt-2">Click + to add one</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
