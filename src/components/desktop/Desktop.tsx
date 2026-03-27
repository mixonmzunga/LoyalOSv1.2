'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useEffect, useCallback, useState } from 'react'
import { useDesktopStore, ContextMenuItem, DEFAULT_WALLPAPERS } from '@/store/desktop-store'
import { useTheme } from '@/hooks/useTheme'
import { Taskbar } from './Taskbar'
import { DesktopIcons } from './DesktopIcons'
import { WindowManager } from './WindowManager'
import { AppLauncher } from './AppLauncher'
import { ContextMenu } from './ContextMenu'
import { WallpaperPicker } from './WallpaperPicker'
import { NewItemModal } from './NewItemModal'

export function Desktop() {
  // Get theme-related values from useTheme hook
  const { 
    masterColors,
    isDark,
    mode,
    toggleTheme,
  } = useTheme()
  
  // Get other values directly from store
  const hideContextMenu = useDesktopStore(state => state.hideContextMenu)
  const contextMenu = useDesktopStore(state => state.contextMenu)
  const showContextMenu = useDesktopStore(state => state.showContextMenu)
  const openApp = useDesktopStore(state => state.openApp)
  const toggleLauncher = useDesktopStore(state => state.toggleLauncher)
  const wallpaper = useDesktopStore(state => state.currentWallpaper)
  const openWallpaperPicker = useDesktopStore(state => state.openWallpaperPicker)
  const openNewItemModal = useDesktopStore(state => state.openNewItemModal)
  
  // Ensure currentWallpaper has a default value
  const currentWallpaper = wallpaper || DEFAULT_WALLPAPERS[0]
  
  const [showMoreOptions, setShowMoreOptions] = useState(false)

  // Handle click to close context menu
  useEffect(() => {
    const handleClick = () => {
      if (contextMenu) {
        hideContextMenu()
        setShowMoreOptions(false)
      }
    }
    
    window.addEventListener('click', handleClick)
    return () => window.removeEventListener('click', handleClick)
  }, [contextMenu, hideContextMenu])

  // Handle escape key to close context menu
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && contextMenu) {
        hideContextMenu()
        setShowMoreOptions(false)
      }
    }
    
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [contextMenu, hideContextMenu])

  // Handle right-click on desktop
  const handleContextMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    setShowMoreOptions(false)
    
    // Check if clicking on an icon (handled by DesktopIcons component)
    const target = e.target as HTMLElement
    if (target.closest('.desktop-icon')) {
      return
    }

    // Store the click position for creating new items
    const clickX = e.clientX
    const clickY = e.clientY

    // Basic menu items (always visible)
    const basicItems: ContextMenuItem[] = [
      { 
        id: 'new-folder', 
        label: 'New Folder', 
        icon: 'folder-plus',
        onClick: () => {
          hideContextMenu()
          openNewItemModal('folder', { x: clickX, y: clickY })
        }
      },
      { 
        id: 'new-file', 
        label: 'New File', 
        icon: 'file-plus',
        onClick: () => {
          hideContextMenu()
          openNewItemModal('file', { x: clickX, y: clickY })
        }
      },
      { id: 'divider1', label: '', divider: true },
      { 
        id: 'refresh', 
        label: 'Refresh', 
        icon: 'refresh',
        shortcut: 'F5',
        onClick: () => window.location.reload()
      },
      { id: 'divider2', label: '', divider: true },
      { 
        id: 'change-wallpaper', 
        label: 'Change Wallpaper',
        icon: 'image',
        onClick: openWallpaperPicker
      },
      { 
        id: 'display-settings', 
        label: 'Display Settings',
        icon: 'monitor',
        onClick: () => openApp('settings')
      },
      { id: 'divider3', label: '', divider: true },
      { 
        id: 'toggle-theme', 
        label: isDark ? 'Light Mode' : 'Dark Mode',
        icon: isDark ? 'sun' : 'moon',
        onClick: toggleTheme
      },
    ]
    
    showContextMenu(e.clientX, e.clientY, basicItems)
  }, [showContextMenu, hideContextMenu, openNewItemModal, openWallpaperPicker, openApp, isDark, toggleTheme])

  // Show more options
  const handleShowMoreOptions = useCallback(() => {
    if (!contextMenu) return
    
    // Get original items (without any show-more additions)
    const originalItems = contextMenu.items.filter(
      item => !item.id.startsWith('divider-show-more') && item.id !== 'show-more'
    )
    
    // Extended menu items
    const extendedItems: ContextMenuItem[] = [
      ...originalItems,
      { id: 'divider-more', label: '', divider: true },
      { 
        id: 'open-terminal', 
        label: 'Open Terminal',
        icon: 'terminal',
        onClick: () => openApp('terminal')
      },
      { 
        id: 'about', 
        label: 'About This System',
        icon: 'info',
        onClick: () => openApp('computer')
      },
    ]
    
    showContextMenu(contextMenu.x, contextMenu.y, extendedItems)
    setShowMoreOptions(true)
  }, [contextMenu, showContextMenu, openApp])

  // Get context menu with "Show more options" button
  const getContextMenuWithMore = useCallback(() => {
    if (!contextMenu || showMoreOptions) return contextMenu
    
    // Check if already has show-more button
    if (contextMenu.items.some(item => item.id === 'show-more')) return contextMenu
    
    return {
      ...contextMenu,
      items: [
        ...contextMenu.items,
        { id: 'divider-show-more', label: '', divider: true } as ContextMenuItem,
        { 
          id: 'show-more', 
          label: 'Show more options',
          icon: 'chevron-right',
          onClick: handleShowMoreOptions
        } as ContextMenuItem,
      ]
    }
  }, [contextMenu, showMoreOptions, handleShowMoreOptions])

  // Get the modified context menu
  const modifiedContextMenu = getContextMenuWithMore()

  return (
    <div 
      className={`fixed inset-0 overflow-hidden select-none ${isDark ? 'dark' : 'light'}`}
    >
      {/* Wallpaper Background */}
      <div 
        className="absolute inset-0"
        style={{
          backgroundImage: currentWallpaper.type === 'image' 
            ? `url(${currentWallpaper.value})` 
            : currentWallpaper.value,
          backgroundSize: currentWallpaper.type === 'image' ? 'cover' : 'cover',
          backgroundPosition: currentWallpaper.type === 'image' ? 'center' : 'center',
          backgroundRepeat: 'no-repeat',
        }}
        onContextMenu={handleContextMenu}
      >
        {/* Animated gradient overlay - only for non-solid wallpapers */}
        {currentWallpaper.type !== 'solid' && currentWallpaper.type !== 'image' && (
          <motion.div
            className="absolute inset-0 opacity-20"
            animate={{
              background: [
                'radial-gradient(circle at 20% 30%, rgba(255, 255, 255, 0.3) 0%, transparent 50%)',
                'radial-gradient(circle at 80% 70%, rgba(255, 255, 255, 0.3) 0%, transparent 50%)',
                'radial-gradient(circle at 40% 80%, rgba(255, 255, 255, 0.3) 0%, transparent 50%)',
                'radial-gradient(circle at 20% 30%, rgba(255, 255, 255, 0.3) 0%, transparent 50%)',
              ],
            }}
            transition={{
              duration: 10,
              repeat: Infinity,
              ease: 'linear',
            }}
          />
        )}
        
        {/* Subtle pattern overlay */}
        {currentWallpaper.type !== 'image' && (
          <svg className="absolute inset-0 w-full h-full opacity-10" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="wave" x="0" y="0" width="100" height="100" patternUnits="userSpaceOnUse">
                <path d="M0 50 Q 25 30, 50 50 T 100 50" fill="none" stroke="white" strokeWidth="0.5" opacity="0.3"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#wave)" />
          </svg>
        )}
      </div>

      {/* Desktop Icons */}
      <DesktopIcons />

      {/* Windows */}
      <WindowManager />

      {/* App Launcher */}
      <AnimatePresence>
        <AppLauncher />
      </AnimatePresence>

      {/* Context Menu */}
      <AnimatePresence>
        {modifiedContextMenu && <ContextMenu customContextMenu={modifiedContextMenu} />}
      </AnimatePresence>

      {/* Wallpaper Picker */}
      <AnimatePresence>
        <WallpaperPicker />
      </AnimatePresence>

      {/* New Item Modal */}
      <NewItemModal />

      {/* Taskbar (Bottom) */}
      <Taskbar />
    </div>
  )
}
