'use client'

import { motion, useDragControls } from 'framer-motion'
import { useState, useRef, useEffect } from 'react'
import { useDesktopStore, AppId, ContextMenuItem, DesktopItem } from '@/store/desktop-store'
import { useTheme } from '@/hooks/useTheme'
import { 
  Monitor, 
  Globe, 
  FolderOpen, 
  Terminal,
  Folder,
  FileText,
  Image,
  Music,
  Video,
  FileCode,
  File,
  Trash2,
  Trash
} from 'lucide-react'

const DESKTOP_ICONS = [
  { id: 'computer', appId: 'computer' as AppId, title: 'Computer', icon: 'monitor' },
  { id: 'browser', appId: 'browser' as AppId, title: 'Browser', icon: 'globe' },
  { id: 'files', appId: 'file-manager' as AppId, title: 'Files', icon: 'folder' },
  { id: 'terminal', appId: 'terminal' as AppId, title: 'Terminal', icon: 'terminal' },
  { id: 'trash', appId: 'trash' as AppId, title: 'Trash', icon: 'trash' },
]

// Get file icon based on file type
const getFileIcon = (fileType?: string) => {
  switch (fileType) {
    case 'txt':
    case 'doc':
    case 'docx':
    case 'pdf':
      return 'file-text'
    case 'png':
    case 'jpg':
    case 'jpeg':
    case 'gif':
    case 'svg':
      return 'image'
    case 'mp3':
    case 'wav':
    case 'ogg':
      return 'music'
    case 'mp4':
    case 'avi':
    case 'mov':
      return 'video'
    case 'js':
    case 'ts':
    case 'jsx':
    case 'tsx':
    case 'html':
    case 'css':
    case 'py':
    case 'java':
      return 'file-code'
    default:
      return 'file'
  }
}

// Icon color configurations for vibrant, distinct icons
const getIconColors = (icon: string, isDark: boolean, hasTrashItems?: boolean) => {
  const colors: Record<string, { gradient: string; shadow: string }> = {
    monitor: {
      gradient: isDark 
        ? 'linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%)'
        : 'linear-gradient(135deg, #60A5FA 0%, #3B82F6 100%)',
      shadow: 'rgba(59, 130, 246, 0.4)'
    },
    globe: {
      gradient: isDark
        ? 'linear-gradient(135deg, #8B5CF6 0%, #6D28D9 100%)'
        : 'linear-gradient(135deg, #A78BFA 0%, #8B5CF6 100%)',
      shadow: 'rgba(139, 92, 246, 0.4)'
    },
    folder: {
      gradient: isDark
        ? 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)'
        : 'linear-gradient(135deg, #FBBF24 0%, #F59E0B 100%)',
      shadow: 'rgba(245, 158, 11, 0.4)'
    },
    'folder-item': {
      gradient: isDark
        ? 'linear-gradient(135deg, #F59E0B 0%, #B45309 100%)'
        : 'linear-gradient(135deg, #FCD34D 0%, #F59E0B 100%)',
      shadow: 'rgba(245, 158, 11, 0.4)'
    },
    terminal: {
      gradient: isDark
        ? 'linear-gradient(135deg, #10B981 0%, #059669 100%)'
        : 'linear-gradient(135deg, #34D399 0%, #10B981 100%)',
      shadow: 'rgba(16, 185, 129, 0.4)'
    },
    'file-text': {
      gradient: isDark
        ? 'linear-gradient(135deg, #6366F1 0%, #4F46E5 100%)'
        : 'linear-gradient(135deg, #818CF8 0%, #6366F1 100%)',
      shadow: 'rgba(99, 102, 241, 0.4)'
    },
    image: {
      gradient: isDark
        ? 'linear-gradient(135deg, #EC4899 0%, #DB2777 100%)'
        : 'linear-gradient(135deg, #F472B6 0%, #EC4899 100%)',
      shadow: 'rgba(236, 72, 153, 0.4)'
    },
    music: {
      gradient: isDark
        ? 'linear-gradient(135deg, #F97316 0%, #EA580C 100%)'
        : 'linear-gradient(135deg, #FB923C 0%, #F97316 100%)',
      shadow: 'rgba(249, 115, 22, 0.4)'
    },
    video: {
      gradient: isDark
        ? 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)'
        : 'linear-gradient(135deg, #F87171 0%, #EF4444 100%)',
      shadow: 'rgba(239, 68, 68, 0.4)'
    },
    'file-code': {
      gradient: isDark
        ? 'linear-gradient(135deg, #14B8A6 0%, #0D9488 100%)'
        : 'linear-gradient(135deg, #2DD4BF 0%, #14B8A6 100%)',
      shadow: 'rgba(20, 184, 166, 0.4)'
    },
    file: {
      gradient: isDark
        ? 'linear-gradient(135deg, #64748B 0%, #475569 100%)'
        : 'linear-gradient(135deg, #94A3B8 0%, #64748B 100%)',
      shadow: 'rgba(100, 116, 139, 0.4)'
    },
    trash: hasTrashItems ? {
      gradient: isDark
        ? 'linear-gradient(135deg, #EF4444 0%, #B91C1C 100%)'
        : 'linear-gradient(135deg, #F87171 0%, #EF4444 100%)',
      shadow: 'rgba(239, 68, 68, 0.5)'
    } : {
      gradient: isDark
        ? 'linear-gradient(135deg, #64748B 0%, #475569 100%)'
        : 'linear-gradient(135deg, #94A3B8 0%, #64748B 100%)',
      shadow: 'rgba(100, 116, 139, 0.3)'
    }
  }
  
  return colors[icon] || colors.file
}

const IconComponent = ({ icon, className, hasTrashItems }: { icon: string; className?: string; hasTrashItems?: boolean }) => {
  switch (icon) {
    case 'monitor':
      return <Monitor className={className} />
    case 'globe':
      return <Globe className={className} />
    case 'folder':
      return <FolderOpen className={className} />
    case 'terminal':
      return <Terminal className={className} />
    case 'folder-item':
      return <Folder className={className} />
    case 'file-text':
      return <FileText className={className} />
    case 'image':
      return <Image className={className} />
    case 'music':
      return <Music className={className} />
    case 'video':
      return <Video className={className} />
    case 'file-code':
      return <FileCode className={className} />
    case 'trash':
      return hasTrashItems ? <Trash2 className={className} /> : <Trash className={className} />
    case 'file':
    default:
      return <File className={className} />
  }
}

// Draggable Icon Component
interface DraggableIconProps {
  id: string
  icon: string
  title: string
  appId?: AppId
  isUserItem?: boolean
  fileType?: string
  initialPosition: { x: number; y: number }
  isSelected: boolean
  onSelect: (id: string) => void
  onDoubleClick: () => void
  onContextMenu: (e: React.MouseEvent) => void
  onPositionChange: (id: string, position: { x: number; y: number }) => void
  isTrash?: boolean
  hasTrashItems?: boolean
  badgeCount?: number
}

function DraggableIcon({
  id,
  icon,
  title,
  initialPosition,
  isSelected,
  onSelect,
  onDoubleClick,
  onContextMenu,
  onPositionChange,
  isTrash,
  hasTrashItems,
  badgeCount,
}: DraggableIconProps) {
  const { masterColors, isDark } = useTheme()
  const [isDragging, setIsDragging] = useState(false)
  const lastClickTime = useRef(0)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    const now = Date.now()
    if (now - lastClickTime.current < 300) {
      // Double click
      onDoubleClick()
    } else {
      // Single click
      onSelect(id)
    }
    lastClickTime.current = now
  }

  const handleDragEnd = (_: any, info: { point: { x: number; y: number }, offset: { x: number; y: number } }) => {
    setIsDragging(false)
    const newPosition = {
      x: initialPosition.x + info.offset.x,
      y: initialPosition.y + info.offset.y,
    }
    
    // Constrain to viewport bounds
    const taskbarHeight = 48
    const maxX = typeof window !== 'undefined' ? window.innerWidth - 80 : 1000
    const maxY = typeof window !== 'undefined' ? window.innerHeight - taskbarHeight - 100 : 800
    
    newPosition.x = Math.max(0, Math.min(maxX, newPosition.x))
    newPosition.y = Math.max(0, Math.min(maxY, newPosition.y))
    
    setDragOffset({ x: 0, y: 0 })
    onPositionChange(id, newPosition)
  }

  const iconBgStyle = () => {
    const iconColors = getIconColors(icon, isDark, isTrash ? hasTrashItems : undefined)
    return {
      background: iconColors.gradient,
      boxShadow: `0 4px 15px ${iconColors.shadow}`,
    }
  }

  return (
    <motion.div
      drag
      dragMomentum={false}
      dragElastic={0}
      onDragStart={() => setIsDragging(true)}
      onDragEnd={handleDragEnd}
      initial={{ x: initialPosition.x, y: initialPosition.y }}
      animate={{ x: initialPosition.x + dragOffset.x, y: initialPosition.y + dragOffset.y }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className="absolute z-10 pointer-events-auto"
      style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
      onClick={handleClick}
      onContextMenu={onContextMenu}
    >
      <div
        className={`
          flex flex-col items-center justify-center
          w-20 h-20 rounded-xl
          transition-all duration-200
          ${isSelected ? 'ring-2 ring-white/50' : ''}
        `}
        style={{
          background: isSelected ? 'rgba(255, 255, 255, 0.2)' : 'transparent',
        }}
      >
        <motion.div
          className="w-12 h-12 rounded-xl flex items-center justify-center shadow-lg mb-1 relative"
          style={iconBgStyle()}
        >
          <IconComponent 
            icon={icon} 
            className="w-6 h-6 text-white drop-shadow-md" 
            hasTrashItems={isTrash && hasTrashItems}
          />
          {/* Badge for trash items count - only show when there are items */}
          {isTrash && hasTrashItems && badgeCount !== undefined && badgeCount > 0 && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center"
              style={{ 
                background: masterColors.background,
                boxShadow: `0 2px 8px ${masterColors.shadow}`
              }}
            >
              <span className="text-xs font-bold" style={{ color: masterColors.error }}>
                {badgeCount > 9 ? '9+' : badgeCount}
              </span>
            </motion.div>
          )}
        </motion.div>
        <span 
          className="text-xs font-medium text-center px-1 truncate w-full"
          style={{
            color: 'white',
            textShadow: '0 1px 3px rgba(0, 0, 0, 0.5)',
          }}
        >
          {title}
        </span>
      </div>
    </motion.div>
  )
}

export function DesktopIcons() {
  const { 
    openApp, 
    showContextMenu, 
    desktopItems, 
    trashItems, 
    moveToTrash,
    systemIconPositions,
    updateSystemIconPosition,
    updateDesktopItemPosition,
  } = useDesktopStore()
  const { isDark, masterColors } = useTheme()
  const [selectedIcon, setSelectedIcon] = useState<string | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  
  // Safely check if trash has items (with client-side guard)
  const hasTrashItems = typeof window !== 'undefined' && Array.isArray(trashItems) && trashItems.length > 0

  // Deselect when clicking on empty space
  const handleContainerClick = (e: React.MouseEvent) => {
    if (e.target === containerRef.current) {
      setSelectedIcon(null)
    }
  }

  const handleContextMenu = (e: React.MouseEvent, iconId: string, appId: AppId) => {
    e.preventDefault()
    e.stopPropagation()
    setSelectedIcon(iconId)
    
    const items: ContextMenuItem[] = [
      { 
        id: 'open', 
        label: 'Open', 
        icon: 'folder',
        onClick: () => openApp(appId)
      },
      { id: 'divider1', label: '', divider: true },
      { 
        id: 'copy', 
        label: 'Copy',
        icon: 'copy',
        disabled: true
      },
      { 
        id: 'cut', 
        label: 'Cut',
        icon: 'scissors',
        disabled: true
      },
      { 
        id: 'rename', 
        label: 'Rename',
        icon: 'edit',
        disabled: true
      },
      { 
        id: 'trash', 
        label: 'Move to Trash',
        icon: 'trash',
        disabled: true
      },
      { id: 'divider2', label: '', divider: true },
      { 
        id: 'properties', 
        label: 'Properties',
        icon: 'info',
        onClick: () => openApp(appId)
      },
    ]
    
    showContextMenu(e.clientX, e.clientY, items)
  }

  const handleDesktopItemContextMenu = (e: React.MouseEvent, item: DesktopItem) => {
    e.preventDefault()
    e.stopPropagation()
    setSelectedIcon(item.id)
    
    const items: ContextMenuItem[] = [
      { 
        id: 'open', 
        label: 'Open', 
        icon: item.type === 'folder' ? 'folder' : 'file',
        onClick: () => openApp('file-manager')
      },
      { id: 'divider1', label: '', divider: true },
      { 
        id: 'copy', 
        label: 'Copy',
        icon: 'copy',
        disabled: true
      },
      { 
        id: 'cut', 
        label: 'Cut',
        icon: 'scissors',
        disabled: true
      },
      { 
        id: 'rename', 
        label: 'Rename',
        icon: 'edit',
        disabled: true
      },
      { 
        id: 'trash', 
        label: 'Move to Trash',
        icon: 'trash',
        onClick: () => moveToTrash(item.id)
      },
      { id: 'divider2', label: '', divider: true },
      { 
        id: 'properties', 
        label: 'Properties',
        icon: 'info',
        onClick: () => openApp('file-manager')
      },
    ]
    
    showContextMenu(e.clientX, e.clientY, items)
  }

  return (
    <div 
      ref={containerRef}
      className="absolute inset-0 overflow-hidden pointer-events-none"
      onClick={handleContainerClick}
    >
      {/* System Icons */}
      {DESKTOP_ICONS.map((icon, index) => {
        const position = systemIconPositions[icon.id] || { x: 16, y: 16 + index * 104 }
        
        return (
          <DraggableIcon
            key={icon.id}
            id={icon.id}
            icon={icon.icon}
            title={icon.title}
            appId={icon.appId}
            initialPosition={position}
            isSelected={selectedIcon === icon.id}
            onSelect={setSelectedIcon}
            onDoubleClick={() => openApp(icon.appId)}
            onContextMenu={(e) => handleContextMenu(e, icon.id, icon.appId)}
            onPositionChange={updateSystemIconPosition}
            isTrash={icon.id === 'trash'}
            hasTrashItems={hasTrashItems}
            badgeCount={icon.id === 'trash' ? (Array.isArray(trashItems) ? trashItems.length : 0) : 0}
          />
        )
      })}

      {/* User-created Items */}
      {desktopItems.map((item) => (
        <DraggableIcon
          key={item.id}
          id={item.id}
          icon={item.type === 'folder' ? 'folder-item' : getFileIcon(item.fileType)}
          title={item.name}
          initialPosition={item.position}
          isSelected={selectedIcon === item.id}
          onSelect={setSelectedIcon}
          onDoubleClick={() => openApp('file-manager')}
          onContextMenu={(e) => handleDesktopItemContextMenu(e, item)}
          onPositionChange={updateDesktopItemPosition}
        />
      ))}
    </div>
  )
}
