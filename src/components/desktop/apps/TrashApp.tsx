'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useDesktopStore, TrashItem } from '@/store/desktop-store'
import { useTheme } from '@/hooks/useTheme'
import { 
  Trash2, 
  RotateCcw, 
  File, 
  FileText, 
  FileCode,
  FileSpreadsheet,
  Image, 
  Music, 
  Video, 
  Archive, 
  Folder,
  AlertTriangle,
  X,
  Check,
  Search,
  Trash2Icon
} from 'lucide-react'

// Get icon based on file type
const getIcon = (item: TrashItem) => {
  if (item.type === 'folder') return Folder
  
  const ext = item.fileType?.toLowerCase() || ''
  
  // Images
  if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'bmp', 'ico'].includes(ext)) return Image
  // Videos
  if (['mp4', 'avi', 'mov', 'wmv', 'flv', 'mkv', 'webm'].includes(ext)) return Video
  // Audio
  if (['mp3', 'wav', 'flac', 'aac', 'ogg', 'wma', 'm4a'].includes(ext)) return Music
  // Documents
  if (['pdf', 'doc', 'docx', 'txt', 'rtf', 'odt'].includes(ext)) return FileText
  // Spreadsheets
  if (['xls', 'xlsx', 'csv', 'ods'].includes(ext)) return FileSpreadsheet
  // Code
  if (['js', 'ts', 'jsx', 'tsx', 'py', 'java', 'c', 'cpp', 'css', 'html', 'json', 'xml'].includes(ext)) return FileCode
  // Archives
  if (['zip', 'rar', '7z', 'tar', 'gz', 'bz2'].includes(ext)) return Archive
  
  return File
}

// Get color based on file type
const getColor = (item: TrashItem) => {
  if (item.type === 'folder') return '#F59E0B'
  
  const ext = item.fileType?.toLowerCase() || ''
  
  // Images
  if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'bmp', 'ico'].includes(ext)) return '#10B981'
  // Videos
  if (['mp4', 'avi', 'mov', 'wmv', 'flv', 'mkv', 'webm'].includes(ext)) return '#EF4444'
  // Audio
  if (['mp3', 'wav', 'flac', 'aac', 'ogg', 'wma', 'm4a'].includes(ext)) return '#8B5CF6'
  // Documents
  if (['pdf', 'doc', 'docx', 'txt', 'rtf', 'odt'].includes(ext)) return '#3B82F6'
  // Spreadsheets
  if (['xls', 'xlsx', 'csv', 'ods'].includes(ext)) return '#22C55E'
  // Code
  if (['js', 'ts', 'jsx', 'tsx', 'py', 'java', 'c', 'cpp', 'css', 'html', 'json', 'xml'].includes(ext)) return '#06B6D4'
  // Archives
  if (['zip', 'rar', '7z', 'tar', 'gz', 'bz2'].includes(ext)) return '#F97316'
  
  return '#6B7280'
}

// Format date
const formatDate = (timestamp: number): string => {
  const now = Date.now()
  const diff = now - timestamp
  
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)
  
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`
  if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`
  if (days < 7) return `${days} day${days > 1 ? 's' : ''} ago`
  
  return new Date(timestamp).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })
}

// Format size
const formatSize = (bytes: number): string => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
}

export function TrashApp() {
  const trashItems = useDesktopStore(state => state.trashItems)
  const restoreFromTrash = useDesktopStore(state => state.restoreFromTrash)
  const deletePermanently = useDesktopStore(state => state.deletePermanently)
  const emptyTrash = useDesktopStore(state => state.emptyTrash)
  
  const { masterColors, isDark, styles, css } = useTheme()
  
  const [selectedItems, setSelectedItems] = useState<string[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [showEmptyConfirm, setShowEmptyConfirm] = useState(false)

  // Filter items by search
  const filteredItems = searchQuery
    ? trashItems.filter(item => item.name.toLowerCase().includes(searchQuery.toLowerCase()))
    : trashItems

  const toggleSelect = (id: string) => {
    setSelectedItems(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    )
  }

  const selectAll = () => {
    if (selectedItems.length === filteredItems.length) {
      setSelectedItems([])
    } else {
      setSelectedItems(filteredItems.map(i => i.id))
    }
  }

  const restoreSelected = () => {
    selectedItems.forEach(id => restoreFromTrash(id))
    setSelectedItems([])
  }

  const deleteSelected = () => {
    selectedItems.forEach(id => deletePermanently(id))
    setSelectedItems([])
  }

  const handleEmptyTrash = () => {
    emptyTrash()
    setShowEmptyConfirm(false)
    setSelectedItems([])
  }

  const totalSize = trashItems.reduce((acc, item) => acc + (item.size || 0), 0)

  return (
    <div 
      className="flex flex-col h-full" 
      style={{ 
        background: masterColors.background,
        color: masterColors.text
      }}
    >
      {/* Header */}
      <div 
        className="flex items-center justify-between px-5 py-4 border-b shrink-0"
        style={{ borderColor: masterColors.border }}
      >
        <div className="flex items-center gap-4">
          <div 
            className="w-12 h-12 rounded-xl flex items-center justify-center"
            style={{ 
              background: trashItems.length > 0 
                ? `linear-gradient(135deg, ${masterColors.error} 0%, ${masterColors.error}DD 100%)`
                : `linear-gradient(135deg, ${masterColors.textMuted} 0%, ${masterColors.textFaint} 100%)`
            }}
          >
            <Trash2 className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: masterColors.text }}>
              Trash
            </h2>
            <p className="text-sm" style={{ color: masterColors.textSecondary }}>
              {trashItems.length} item{trashItems.length !== 1 ? 's' : ''} • {formatSize(totalSize)}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {selectedItems.length > 0 && (
            <>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={restoreSelected}
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white"
                style={{ background: `linear-gradient(135deg, ${masterColors.success} 0%, ${masterColors.success}DD 100%)` }}
              >
                <RotateCcw className="w-4 h-4" />
                Restore ({selectedItems.length})
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={deleteSelected}
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white"
                style={{ background: `linear-gradient(135deg, ${masterColors.error} 0%, ${masterColors.error}DD 100%)` }}
              >
                <Trash2 className="w-4 h-4" />
                Delete
              </motion.button>
            </>
          )}
          {trashItems.length > 0 && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setShowEmptyConfirm(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium"
              style={styles.buttonSecondary}
            >
              <Trash2Icon className="w-4 h-4" />
              Empty Trash
            </motion.button>
          )}
        </div>
      </div>

      {/* Warning banner */}
      {trashItems.length > 0 && (
        <div 
          className="flex items-center gap-3 px-5 py-2.5 border-b shrink-0"
          style={{ 
            background: isDark 
              ? `${masterColors.warning}15`
              : `${masterColors.warning}10`,
            borderColor: `${masterColors.warning}30`
          }}
        >
          <AlertTriangle className="w-4 h-4" style={{ color: masterColors.warning }} />
          <p className="text-sm" style={{ color: masterColors.warning }}>
            Items in trash will be permanently deleted after 30 days
          </p>
        </div>
      )}

      {/* Search bar */}
      {trashItems.length > 0 && (
        <div className="px-5 py-3 shrink-0">
          <div 
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl"
            style={{ background: masterColors.backgroundTertiary }}
          >
            <Search className="w-4 h-4" style={{ color: masterColors.textMuted }} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search in trash..."
              className="flex-1 bg-transparent outline-none text-sm"
              style={{ 
                color: masterColors.text,
                '::placeholder': { color: masterColors.textMuted }
              }}
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')}>
                <X className="w-4 h-4" style={{ color: masterColors.textMuted }} />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Items list */}
      <div className="flex-1 overflow-y-auto px-5 pb-5">
        <AnimatePresence mode="popLayout">
          {filteredItems.length > 0 ? (
            <div className="space-y-2">
              {/* Select all */}
              <div 
                className="flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer"
                onClick={selectAll}
                style={{ background: masterColors.backgroundTertiary }}
              >
                <div 
                  className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition-colors`}
                  style={{ 
                    borderColor: selectedItems.length === filteredItems.length ? masterColors.accent : masterColors.border,
                    background: selectedItems.length === filteredItems.length ? masterColors.accent : 'transparent'
                  }}
                >
                  {selectedItems.length === filteredItems.length && (
                    <Check className="w-3 h-3 text-white" />
                  )}
                </div>
                <span className="text-sm" style={{ color: masterColors.textSecondary }}>
                  Select all ({filteredItems.length})
                </span>
              </div>

              {/* Items */}
              {filteredItems.map((item) => {
                const Icon = getIcon(item)
                const color = getColor(item)
                const isSelected = selectedItems.includes(item.id)

                return (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -50 }}
                    whileHover={{ backgroundColor: masterColors.surfaceHover }}
                    onClick={() => toggleSelect(item.id)}
                    className="flex items-center gap-4 p-3 rounded-xl cursor-pointer transition-colors"
                    style={{ 
                      background: isSelected 
                        ? `${masterColors.accent}15`
                        : 'transparent',
                      border: isSelected ? `1px solid ${masterColors.accent}40` : '1px solid transparent'
                    }}
                  >
                    {/* Checkbox */}
                    <div 
                      className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition-colors`}
                      style={{ 
                        borderColor: isSelected ? masterColors.accent : masterColors.border,
                        background: isSelected ? masterColors.accent : 'transparent'
                      }}
                    >
                      {isSelected && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                        >
                          <Check className="w-3 h-3 text-white" />
                        </motion.div>
                      )}
                    </div>

                    {/* Icon */}
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                      style={{ backgroundColor: color + '20' }}
                    >
                      <Icon className="w-5 h-5" style={{ color }} />
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate" style={{ color: masterColors.text }}>
                        {item.name}
                      </p>
                      <p className="text-sm" style={{ color: masterColors.textMuted }}>
                        {item.type === 'folder' ? 'Folder' : item.fileType?.toUpperCase() || 'File'} • Desktop
                      </p>
                    </div>

                    {/* Meta */}
                    <div className="text-right shrink-0">
                      <p className="text-sm" style={{ color: masterColors.textSecondary }}>
                        {item.size ? formatSize(item.size) : '—'}
                      </p>
                      <p className="text-xs" style={{ color: masterColors.textMuted }}>
                        {formatDate(item.deletedAt)}
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1 shrink-0">
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={(e) => {
                          e.stopPropagation()
                          restoreFromTrash(item.id)
                        }}
                        className="p-2 rounded-lg transition-colors"
                        style={{ background: `${masterColors.success}15` }}
                        title="Restore"
                      >
                        <RotateCcw className="w-4 h-4" style={{ color: masterColors.success }} />
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={(e) => {
                          e.stopPropagation()
                          deletePermanently(item.id)
                        }}
                        className="p-2 rounded-lg transition-colors"
                        style={{ background: `${masterColors.error}15` }}
                        title="Delete permanently"
                      >
                        <Trash2 className="w-4 h-4" style={{ color: masterColors.error }} />
                      </motion.button>
                    </div>
                  </motion.div>
                )
              })}
            </div>
          ) : trashItems.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center justify-center h-full"
            >
              <div 
                className="w-24 h-24 rounded-3xl flex items-center justify-center mb-6"
                style={{ background: masterColors.backgroundTertiary }}
              >
                <Trash2 className="w-12 h-12" style={{ color: masterColors.textMuted }} />
              </div>
              <p className="text-lg font-medium" style={{ color: masterColors.textSecondary }}>
                Trash is empty
              </p>
              <p className="text-sm mt-2" style={{ color: masterColors.textMuted }}>
                Deleted items will appear here
              </p>
            </motion.div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full">
              <p style={{ color: masterColors.textSecondary }}>
                No items match your search
              </p>
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Empty Trash Confirmation Dialog */}
      <AnimatePresence>
        {showEmptyConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex items-center justify-center z-50"
            style={{ background: masterColors.overlay }}
            onClick={() => setShowEmptyConfirm(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="p-6 rounded-2xl shadow-2xl max-w-sm"
              style={{
                background: isDark 
                  ? 'rgba(30, 30, 45, 0.98)' 
                  : 'rgba(255, 255, 255, 0.98)',
                backdropFilter: 'blur(20px)',
                border: `1px solid ${masterColors.border}`,
              }}
            >
              <div className="flex items-center gap-4 mb-4">
                <div 
                  className="w-12 h-12 rounded-xl flex items-center justify-center"
                  style={{ background: `${masterColors.error}20` }}
                >
                  <AlertTriangle className="w-6 h-6" style={{ color: masterColors.error }} />
                </div>
                <div>
                  <h3 className="text-lg font-semibold" style={{ color: masterColors.text }}>
                    Empty Trash?
                  </h3>
                  <p className="text-sm" style={{ color: masterColors.textSecondary }}>
                    This cannot be undone
                  </p>
                </div>
              </div>
              
              <p className="mb-6 text-sm" style={{ color: masterColors.textSecondary }}>
                Are you sure you want to permanently delete all {trashItems.length} item{trashItems.length !== 1 ? 's' : ''}? This action cannot be undone.
              </p>
              
              <div className="flex justify-end gap-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setShowEmptyConfirm(false)}
                  className="px-4 py-2 rounded-lg text-sm font-medium"
                  style={styles.buttonSecondary}
                >
                  Cancel
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleEmptyTrash}
                  className="px-4 py-2 rounded-lg text-sm font-medium text-white"
                  style={{ background: `linear-gradient(135deg, ${masterColors.error} 0%, ${masterColors.error}DD 100%)` }}
                >
                  Empty Trash
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
