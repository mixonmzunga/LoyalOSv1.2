'use client'

import { motion } from 'framer-motion'
import { useDesktopStore, ContextMenuItem as ContextMenuItemType, ContextMenuState } from '@/store/desktop-store'
import { 
  FolderOpen, 
  RefreshCw, 
  Settings, 
  Monitor,
  Trash2,
  Copy,
  Clipboard,
  FilePlus,
  FolderPlus,
  Image,
  Terminal,
  Sun,
  Moon,
  Info,
  Edit,
  ExternalLink,
  Archive,
  Scissors,
  FileText,
  Lock,
  LogOut,
  Power,
  ChevronRight
} from 'lucide-react'

const IconMap: Record<string, React.ComponentType<{ className?: string; style?: React.CSSProperties }>> = {
  folder: FolderOpen,
  refresh: RefreshCw,
  settings: Settings,
  monitor: Monitor,
  trash: Trash2,
  copy: Copy,
  clipboard: Clipboard,
  'file-plus': FilePlus,
  'folder-plus': FolderPlus,
  image: Image,
  terminal: Terminal,
  sun: Sun,
  moon: Moon,
  info: Info,
  edit: Edit,
  'external-link': ExternalLink,
  archive: Archive,
  scissors: Scissors,
  'file-text': FileText,
  lock: Lock,
  logout: LogOut,
  power: Power,
  'chevron-right': ChevronRight,
}

interface ContextMenuProps {
  customContextMenu?: ContextMenuState
}

export function ContextMenu({ customContextMenu }: ContextMenuProps) {
  const { contextMenu, hideContextMenu, theme } = useDesktopStore()

  // Use custom context menu if provided, otherwise use store context menu
  const menu = customContextMenu || contextMenu

  if (!menu) return null

  const handleItemClick = (item: ContextMenuItemType, e: React.MouseEvent) => {
    if (item.disabled) return
    
    // Stop propagation for show-more to prevent menu from closing from window click
    if (item.id === 'show-more') {
      e.stopPropagation()
    }
    
    // Execute onClick handler
    if (item.onClick) {
      item.onClick()
    }
    
    // Don't close menu for "show-more" item
    if (item.id !== 'show-more') {
      hideContextMenu()
    }
  }

  // Adjust position to keep menu within viewport
  const adjustedX = Math.min(menu.x, (typeof window !== 'undefined' ? window.innerWidth : 1200) - 220)
  const adjustedY = Math.min(menu.y, (typeof window !== 'undefined' ? window.innerHeight : 800) - (menu.items.length * 40))

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: -5 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: -5 }}
      transition={{ duration: 0.1 }}
      className="fixed z-[10000] min-w-[200px] py-1.5 rounded-xl overflow-hidden"
      style={{
        left: adjustedX,
        top: adjustedY,
        background: theme === 'dark' 
          ? 'rgba(30, 30, 40, 0.95)' 
          : 'rgba(255, 255, 255, 0.98)',
        backdropFilter: 'blur(20px)',
        border: theme === 'dark' 
          ? '1px solid rgba(255, 255, 255, 0.1)' 
          : '1px solid rgba(0, 0, 0, 0.1)',
        boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)',
      }}
      onClick={(e) => e.stopPropagation()}
    >
      {menu.items.map((item) => {
        if (item.divider) {
          return (
            <div 
              key={item.id}
              className="my-1.5 h-px mx-2"
              style={{ 
                background: theme === 'dark' 
                  ? 'rgba(255, 255, 255, 0.1)' 
                  : 'rgba(0, 0, 0, 0.1)' 
              }}
            />
          )
        }

        const Icon = item.icon ? IconMap[item.icon] : null

        return (
          <motion.button
            key={item.id}
            whileHover={{ backgroundColor: theme === 'dark' 
              ? 'rgba(255, 255, 255, 0.1)' 
              : 'rgba(0, 0, 0, 0.05)' 
            }}
            whileTap={{ scale: 0.98 }}
            onClick={(e) => handleItemClick(item, e)}
            disabled={item.disabled}
            className={`
              w-full flex items-center justify-between px-3 py-2 text-sm
              ${item.disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
            `}
            style={{ 
              color: theme === 'dark' 
                ? 'rgba(255, 255, 255, 0.9)' 
                : 'rgba(0, 0, 0, 0.8)' 
            }}
          >
            <div className="flex items-center gap-3">
              {Icon && (
                <Icon 
                  className="w-4 h-4" 
                  style={{ 
                    opacity: 0.7,
                    color: item.id === 'trash' ? '#ef4444' : undefined
                  }} 
                />
              )}
              <span>{item.label}</span>
            </div>
            {item.shortcut && (
              <span 
                className="text-xs px-1.5 py-0.5 rounded"
                style={{ 
                  color: theme === 'dark' 
                    ? 'rgba(255, 255, 255, 0.5)' 
                    : 'rgba(0, 0, 0, 0.5)',
                  background: theme === 'dark'
                    ? 'rgba(255, 255, 255, 0.05)'
                    : 'rgba(0, 0, 0, 0.05)'
                }}
              >
                {item.shortcut}
              </span>
            )}
          </motion.button>
        )
      })}
    </motion.div>
  )
}
