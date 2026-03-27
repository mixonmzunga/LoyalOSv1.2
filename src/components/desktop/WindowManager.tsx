'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useRef, useCallback } from 'react'
import { useDesktopStore, WindowState } from '@/store/desktop-store'
import { 
  X, 
  Minus, 
  Square,
  Copy
} from 'lucide-react'
import { FileManagerApp } from './apps/FileManagerApp'
import { BrowserApp } from './apps/BrowserApp'
import { MusicPlayerApp } from './apps/MusicPlayerApp'
import { SettingsApp } from './apps/SettingsApp'
import { ComputerApp } from './apps/ComputerApp'
import { TerminalApp } from './apps/TerminalApp'
import { CalculatorApp } from './apps/CalculatorApp'
import { ClockApp } from './apps/ClockApp'
import { NotesApp } from './apps/NotesApp'
import { CalendarApp } from './apps/CalendarApp'
import { PhotosApp } from './apps/PhotosApp'
import { CameraApp } from './apps/CameraApp'
import { VideoApp } from './apps/VideoApp'
import { MailApp } from './apps/MailApp'
import { MessagesApp } from './apps/MessagesApp'
import { DownloadsApp } from './apps/DownloadsApp'
import { CodeApp } from './apps/CodeApp'
import { DesignApp } from './apps/DesignApp'
import { GamesApp } from './apps/GamesApp'
import { TrashApp } from './apps/TrashApp'
import { DiskApp } from './apps/DiskApp'
import { HelpApp } from './apps/HelpApp'

// Taskbar height constant
const TASKBAR_HEIGHT = 48

interface WindowProps {
  window: WindowState
}

function Window({ window: win }: WindowProps) {
  const { 
    closeWindow, 
    minimizeWindow, 
    maximizeWindow, 
    focusWindow,
    updateWindowPosition,
    updateWindowSize,
    activeWindowId,
    theme
  } = useDesktopStore()
  
  const windowRef = useRef<HTMLDivElement>(null)
  const isDraggingRef = useRef(false)
  const isResizingRef = useRef(false)
  const dragOffsetRef = useRef({ x: 0, y: 0 })
  const resizeStartRef = useRef({ x: 0, y: 0, width: 0, height: 0 })

  const isActive = activeWindowId === win.id

  const handleWindowMouseDown = useCallback((e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('.window-controls')) return
    focusWindow(win.id)
  }, [focusWindow, win.id])

  const handleTitleBarMouseDown = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('.window-controls')) return
    if (win.isMaximized) return
    
    e.preventDefault()
    isDraggingRef.current = true
    dragOffsetRef.current = {
      x: e.clientX - win.x,
      y: e.clientY - win.y,
    }

    const handleMouseMove = (moveEvent: MouseEvent) => {
      if (!isDraggingRef.current) return
      
      const screenWidth = globalThis.innerWidth
      const screenHeight = globalThis.innerHeight
      const newX = Math.max(0, Math.min(moveEvent.clientX - dragOffsetRef.current.x, screenWidth - win.width))
      const newY = Math.max(0, Math.min(moveEvent.clientY - dragOffsetRef.current.y, screenHeight - TASKBAR_HEIGHT - win.height))
      updateWindowPosition(win.id, newX, newY)
    }

    const handleMouseUp = () => {
      isDraggingRef.current = false
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)
  }

  const handleResizeMouseDown = (e: React.MouseEvent) => {
    if (win.isMaximized) return
    e.preventDefault()
    e.stopPropagation()
    
    isResizingRef.current = true
    resizeStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      width: win.width,
      height: win.height,
    }

    const handleMouseMove = (moveEvent: MouseEvent) => {
      if (!isResizingRef.current) return
      
      const newWidth = Math.max(win.minWidth, resizeStartRef.current.width + (moveEvent.clientX - resizeStartRef.current.x))
      const newHeight = Math.max(win.minHeight, resizeStartRef.current.height + (moveEvent.clientY - resizeStartRef.current.y))
      updateWindowSize(win.id, newWidth, newHeight)
    }

    const handleMouseUp = () => {
      isResizingRef.current = false
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)
  }

  const renderAppContent = () => {
    switch (win.appId) {
      case 'file-manager':
        return <FileManagerApp />
      case 'browser':
        return <BrowserApp />
      case 'music-player':
        return <MusicPlayerApp />
      case 'settings':
        return <SettingsApp />
      case 'computer':
        return <ComputerApp />
      case 'terminal':
        return <TerminalApp />
      case 'calculator':
        return <CalculatorApp />
      case 'clock':
        return <ClockApp />
      case 'notes':
        return <NotesApp />
      case 'calendar':
        return <CalendarApp />
      case 'photos':
        return <PhotosApp />
      case 'camera':
        return <CameraApp />
      case 'video':
        return <VideoApp />
      case 'mail':
        return <MailApp />
      case 'messages':
        return <MessagesApp />
      case 'downloads':
        return <DownloadsApp />
      case 'code':
        return <CodeApp />
      case 'design':
        return <DesignApp />
      case 'games':
        return <GamesApp />
      case 'trash':
        return <TrashApp />
      case 'disk':
        return <DiskApp />
      case 'help':
        return <HelpApp />
      default:
        return <div className="p-4">App not found</div>
    }
  }

  return (
    <motion.div
      ref={windowRef}
      className="absolute overflow-hidden select-none"
      style={{
        left: win.x,
        top: win.y,
        width: win.width,
        height: win.height,
        zIndex: win.zIndex,
      }}
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ 
        scale: win.isMinimized ? 0.1 : 1, 
        opacity: win.isMinimized ? 0 : 1,
        y: win.isMinimized ? 300 : 0
      }}
      exit={{ scale: 0.8, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
      onMouseDown={handleWindowMouseDown}
    >
      {/* Window Container */}
      <div
        className={`w-full h-full flex flex-col rounded-xl overflow-hidden ${
          isActive ? 'ring-2 ring-white/30' : ''
        }`}
        style={{
          background: theme === 'dark' 
            ? 'rgba(30, 30, 40, 0.95)' 
            : 'rgba(255, 255, 255, 0.95)',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
          border: theme === 'dark' 
            ? '1px solid rgba(255, 255, 255, 0.1)' 
            : '1px solid rgba(0, 0, 0, 0.1)',
        }}
      >
        {/* Title Bar - Draggable Area */}
        <div
          className="flex items-center justify-between h-9 px-3 cursor-grab active:cursor-grabbing shrink-0"
          style={{
            background: theme === 'dark' 
              ? 'rgba(40, 40, 50, 0.9)' 
              : 'rgba(245, 245, 250, 0.9)',
            borderBottom: theme === 'dark' 
              ? '1px solid rgba(255, 255, 255, 0.05)' 
              : '1px solid rgba(0, 0, 0, 0.05)',
          }}
          onMouseDown={handleTitleBarMouseDown}
        >
          {/* Window Controls */}
          <div className="window-controls flex items-center gap-2 z-10">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => closeWindow(win.id)}
              className="w-3 h-3 rounded-full bg-red-500 hover:bg-red-600 flex items-center justify-center group"
            >
              <X className="w-2 h-2 text-red-900 opacity-0 group-hover:opacity-100" />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => minimizeWindow(win.id)}
              className="w-3 h-3 rounded-full bg-yellow-500 hover:bg-yellow-600 flex items-center justify-center group"
            >
              <Minus className="w-2 h-2 text-yellow-900 opacity-0 group-hover:opacity-100" />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => maximizeWindow(win.id)}
              className="w-3 h-3 rounded-full bg-green-500 hover:bg-green-600 flex items-center justify-center group"
            >
              {win.isMaximized ? (
                <Copy className="w-2 h-2 text-green-900 opacity-0 group-hover:opacity-100" />
              ) : (
                <Square className="w-1.5 h-1.5 text-green-900 opacity-0 group-hover:opacity-100" />
              )}
            </motion.button>
          </div>

          {/* Title */}
          <span 
            className="text-xs font-medium absolute left-1/2 -translate-x-1/2 pointer-events-none"
            style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.9)' : 'rgba(0, 0, 0, 0.8)' }}
          >
            {win.title}
          </span>

          {/* Spacer for centering */}
          <div className="w-12" />
        </div>

        {/* Window Content */}
        <div 
          className="flex-1 overflow-hidden relative"
          style={{ background: theme === 'dark' ? '#1a1a24' : '#ffffff' }}
        >
          {renderAppContent()}
        </div>

        {/* Resize Handle */}
        {!win.isMaximized && (
          <div
            className="absolute bottom-0 right-0 w-4 h-4 cursor-se-resize"
            onMouseDown={handleResizeMouseDown}
          >
            <svg 
              className="w-3 h-3 absolute bottom-1 right-1 opacity-30" 
              viewBox="0 0 24 24" 
              fill="currentColor"
              style={{ color: theme === 'dark' ? 'white' : 'black' }}
            >
              <path d="M22 22H20V20H22V22ZM22 18H20V16H22V18ZM18 22H16V20H18V22ZM22 14H20V12H22V14ZM18 18H16V16H18V18ZM14 22H12V20H14V22Z" />
            </svg>
          </div>
        )}
      </div>
    </motion.div>
  )
}

export function WindowManager() {
  const { windows } = useDesktopStore()

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" style={{ bottom: `${TASKBAR_HEIGHT}px` }}>
      <AnimatePresence>
        {windows.filter(w => !w.isMinimized).map((win) => (
          <div key={win.id} className="pointer-events-auto">
            <Window window={win} />
          </div>
        ))}
      </AnimatePresence>
    </div>
  )
}
