'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useDesktopStore, DesktopItem } from '@/store/desktop-store'
import { useTheme } from '@/hooks/useTheme'
import { 
  FolderPlus, 
  FilePlus, 
  X, 
  Check,
  FileText,
  FileCode,
  File,
  Image,
  Music,
  Video,
  FileSpreadsheet,
  Presentation,
  Archive,
  BookOpen,
  Coffee,
  PenTool,
  Layout,
  Palette,
  ChevronRight,
  Search
} from 'lucide-react'

// File template categories and templates
interface FileTemplate {
  id: string
  name: string
  extension: string
  icon: string
  category: string
}

interface FileCategory {
  id: string
  name: string
  icon: React.ComponentType<{ className?: string }>
  templates: FileTemplate[]
}

const FILE_CATEGORIES: FileCategory[] = [
  {
    id: 'documents',
    name: 'Documents',
    icon: FileText,
    templates: [
      { id: 'txt', name: 'Text File', extension: 'txt', icon: 'file-text', category: 'documents' },
      { id: 'doc', name: 'Word Document', extension: 'docx', icon: 'file-text', category: 'documents' },
      { id: 'pdf', name: 'PDF Document', extension: 'pdf', icon: 'file-text', category: 'documents' },
      { id: 'rtf', name: 'Rich Text', extension: 'rtf', icon: 'file-text', category: 'documents' },
      { id: 'md', name: 'Markdown', extension: 'md', icon: 'book-open', category: 'documents' },
      { id: 'odt', name: 'OpenDocument Text', extension: 'odt', icon: 'file-text', category: 'documents' },
    ]
  },
  {
    id: 'code',
    name: 'Code',
    icon: FileCode,
    templates: [
      { id: 'html', name: 'HTML', extension: 'html', icon: 'file-code', category: 'code' },
      { id: 'css', name: 'CSS', extension: 'css', icon: 'file-code', category: 'code' },
      { id: 'js', name: 'JavaScript', extension: 'js', icon: 'file-code', category: 'code' },
      { id: 'ts', name: 'TypeScript', extension: 'ts', icon: 'file-code', category: 'code' },
      { id: 'jsx', name: 'React JSX', extension: 'jsx', icon: 'file-code', category: 'code' },
      { id: 'tsx', name: 'React TSX', extension: 'tsx', icon: 'file-code', category: 'code' },
      { id: 'vue', name: 'Vue Component', extension: 'vue', icon: 'file-code', category: 'code' },
      { id: 'py', name: 'Python', extension: 'py', icon: 'file-code', category: 'code' },
      { id: 'java', name: 'Java', extension: 'java', icon: 'file-code', category: 'code' },
      { id: 'cpp', name: 'C++', extension: 'cpp', icon: 'file-code', category: 'code' },
      { id: 'c', name: 'C', extension: 'c', icon: 'file-code', category: 'code' },
      { id: 'cs', name: 'C#', extension: 'cs', icon: 'file-code', category: 'code' },
      { id: 'go', name: 'Go', extension: 'go', icon: 'file-code', category: 'code' },
      { id: 'rs', name: 'Rust', extension: 'rs', icon: 'file-code', category: 'code' },
      { id: 'rb', name: 'Ruby', extension: 'rb', icon: 'file-code', category: 'code' },
      { id: 'php', name: 'PHP', extension: 'php', icon: 'file-code', category: 'code' },
      { id: 'swift', name: 'Swift', extension: 'swift', icon: 'file-code', category: 'code' },
      { id: 'kt', name: 'Kotlin', extension: 'kt', icon: 'file-code', category: 'code' },
      { id: 'json', name: 'JSON', extension: 'json', icon: 'file-code', category: 'code' },
      { id: 'xml', name: 'XML', extension: 'xml', icon: 'file-code', category: 'code' },
      { id: 'yaml', name: 'YAML', extension: 'yaml', icon: 'file-code', category: 'code' },
      { id: 'sql', name: 'SQL', extension: 'sql', icon: 'file-code', category: 'code' },
    ]
  },
  {
    id: 'data',
    name: 'Data',
    icon: FileSpreadsheet,
    templates: [
      { id: 'csv', name: 'CSV Spreadsheet', extension: 'csv', icon: 'file-spreadsheet', category: 'data' },
      { id: 'xlsx', name: 'Excel Spreadsheet', extension: 'xlsx', icon: 'file-spreadsheet', category: 'data' },
      { id: 'xls', name: 'Excel 97-2003', extension: 'xls', icon: 'file-spreadsheet', category: 'data' },
      { id: 'ods', name: 'OpenDocument Spreadsheet', extension: 'ods', icon: 'file-spreadsheet', category: 'data' },
      { id: 'db', name: 'Database', extension: 'db', icon: 'file', category: 'data' },
      { id: 'sqlite', name: 'SQLite Database', extension: 'sqlite', icon: 'file', category: 'data' },
    ]
  },
  {
    id: 'presentations',
    name: 'Presentations',
    icon: Presentation,
    templates: [
      { id: 'pptx', name: 'PowerPoint', extension: 'pptx', icon: 'presentation', category: 'presentations' },
      { id: 'ppt', name: 'PowerPoint 97-2003', extension: 'ppt', icon: 'presentation', category: 'presentations' },
      { id: 'odp', name: 'OpenDocument Presentation', extension: 'odp', icon: 'presentation', category: 'presentations' },
      { id: 'key', name: 'Keynote', extension: 'key', icon: 'presentation', category: 'presentations' },
    ]
  },
  {
    id: 'images',
    name: 'Images',
    icon: Image,
    templates: [
      { id: 'png', name: 'PNG Image', extension: 'png', icon: 'image', category: 'images' },
      { id: 'jpg', name: 'JPEG Image', extension: 'jpg', icon: 'image', category: 'images' },
      { id: 'gif', name: 'GIF Animation', extension: 'gif', icon: 'image', category: 'images' },
      { id: 'svg', name: 'SVG Vector', extension: 'svg', icon: 'image', category: 'images' },
      { id: 'ico', name: 'Icon', extension: 'ico', icon: 'image', category: 'images' },
      { id: 'bmp', name: 'Bitmap', extension: 'bmp', icon: 'image', category: 'images' },
      { id: 'webp', name: 'WebP Image', extension: 'webp', icon: 'image', category: 'images' },
      { id: 'psd', name: 'Photoshop', extension: 'psd', icon: 'palette', category: 'images' },
      { id: 'ai', name: 'Illustrator', extension: 'ai', icon: 'pen-tool', category: 'images' },
    ]
  },
  {
    id: 'audio',
    name: 'Audio',
    icon: Music,
    templates: [
      { id: 'mp3', name: 'MP3 Audio', extension: 'mp3', icon: 'music', category: 'audio' },
      { id: 'wav', name: 'WAV Audio', extension: 'wav', icon: 'music', category: 'audio' },
      { id: 'ogg', name: 'OGG Audio', extension: 'ogg', icon: 'music', category: 'audio' },
      { id: 'flac', name: 'FLAC Audio', extension: 'flac', icon: 'music', category: 'audio' },
      { id: 'aac', name: 'AAC Audio', extension: 'aac', icon: 'music', category: 'audio' },
      { id: 'm4a', name: 'M4A Audio', extension: 'm4a', icon: 'music', category: 'audio' },
    ]
  },
  {
    id: 'video',
    name: 'Video',
    icon: Video,
    templates: [
      { id: 'mp4', name: 'MP4 Video', extension: 'mp4', icon: 'video', category: 'video' },
      { id: 'avi', name: 'AVI Video', extension: 'avi', icon: 'video', category: 'video' },
      { id: 'mov', name: 'QuickTime', extension: 'mov', icon: 'video', category: 'video' },
      { id: 'wmv', name: 'Windows Media', extension: 'wmv', icon: 'video', category: 'video' },
      { id: 'mkv', name: 'Matroska', extension: 'mkv', icon: 'video', category: 'video' },
      { id: 'webm', name: 'WebM Video', extension: 'webm', icon: 'video', category: 'video' },
    ]
  },
  {
    id: 'archives',
    name: 'Archives',
    icon: Archive,
    templates: [
      { id: 'zip', name: 'ZIP Archive', extension: 'zip', icon: 'archive', category: 'archives' },
      { id: 'rar', name: 'RAR Archive', extension: 'rar', icon: 'archive', category: 'archives' },
      { id: '7z', name: '7-Zip Archive', extension: '7z', icon: 'archive', category: 'archives' },
      { id: 'tar', name: 'TAR Archive', extension: 'tar', icon: 'archive', category: 'archives' },
      { id: 'gz', name: 'GZIP Archive', extension: 'gz', icon: 'archive', category: 'archives' },
    ]
  },
  {
    id: 'design',
    name: 'Design',
    icon: Palette,
    templates: [
      { id: 'fig', name: 'Figma', extension: 'fig', icon: 'layout', category: 'design' },
      { id: 'sketch', name: 'Sketch', extension: 'sketch', icon: 'pen-tool', category: 'design' },
      { id: 'xd', name: 'Adobe XD', extension: 'xd', icon: 'pen-tool', category: 'design' },
      { id: 'indd', name: 'InDesign', extension: 'indd', icon: 'layout', category: 'design' },
    ]
  },
  {
    id: 'other',
    name: 'Other',
    icon: File,
    templates: [
      { id: 'log', name: 'Log File', extension: 'log', icon: 'file', category: 'other' },
      { id: 'cfg', name: 'Config File', extension: 'cfg', icon: 'file', category: 'other' },
      { id: 'ini', name: 'INI Config', extension: 'ini', icon: 'file', category: 'other' },
      { id: 'env', name: 'Environment', extension: 'env', icon: 'file', category: 'other' },
      { id: 'gitignore', name: 'Git Ignore', extension: 'gitignore', icon: 'file', category: 'other' },
    ]
  },
]

// Icon component for templates
const TemplateIcon = ({ icon, className }: { icon: string; className?: string }) => {
  switch (icon) {
    case 'file-text': return <FileText className={className} />
    case 'file-code': return <FileCode className={className} />
    case 'file-spreadsheet': return <FileSpreadsheet className={className} />
    case 'presentation': return <Presentation className={className} />
    case 'image': return <Image className={className} />
    case 'music': return <Music className={className} />
    case 'video': return <Video className={className} />
    case 'archive': return <Archive className={className} />
    case 'book-open': return <BookOpen className={className} />
    case 'palette': return <Palette className={className} />
    case 'pen-tool': return <PenTool className={className} />
    case 'layout': return <Layout className={className} />
    default: return <File className={className} />
  }
}

// Category colors
const CATEGORY_COLORS: Record<string, string> = {
  documents: '#3B82F6',
  code: '#10B981',
  data: '#8B5CF6',
  presentations: '#F59E0B',
  images: '#EC4899',
  audio: '#EF4444',
  video: '#F97316',
  archives: '#6B7280',
  design: '#14B8A6',
  other: '#9CA3AF',
}

export function NewItemModal() {
  const newItemModal = useDesktopStore(state => state.newItemModal)
  const addDesktopItem = useDesktopStore(state => state.addDesktopItem)
  const closeNewItemModal = useDesktopStore(state => state.closeNewItemModal)
  const hideContextMenu = useDesktopStore(state => state.hideContextMenu)
  
  const { masterColors, isDark } = useTheme()
  
  const [name, setName] = useState('')
  const [mode, setMode] = useState<'main' | 'folder' | 'file'>('main')
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [selectedTemplate, setSelectedTemplate] = useState<FileTemplate | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [prevModal, setPrevModal] = useState(newItemModal)
  const inputRef = useRef<HTMLInputElement>(null)
  
  // Reset state when modal opens (using state comparison instead of effect)
  if (newItemModal !== prevModal) {
    setPrevModal(newItemModal)
    if (newItemModal) {
      setName('')
      setMode('main')
      setSelectedCategory(null)
      setSelectedTemplate(null)
      setSearchQuery('')
    }
  }
  
  // Focus input when entering name mode
  useEffect(() => {
    if ((mode === 'folder' || (mode === 'file' && selectedTemplate)) && inputRef.current) {
      setTimeout(() => {
        inputRef.current?.focus()
      }, 50)
    }
  }, [mode, selectedTemplate])
  
  // Filter templates by search
  const filteredTemplates = searchQuery
    ? FILE_CATEGORIES.flatMap(cat => cat.templates).filter(t => 
        t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.extension.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : []
  
  // Handle create
  const handleCreate = () => {
    if (!newItemModal || !name.trim()) return
    
    const item: Omit<DesktopItem, 'id' | 'createdAt'> = {
      name: name.trim(),
      type: mode === 'folder' ? 'folder' : 'file',
      fileType: mode === 'file' && selectedTemplate ? selectedTemplate.extension : undefined,
      position: newItemModal.position,
    }
    
    addDesktopItem(item)
    handleClose()
  }
  
  // Handle close
  const handleClose = () => {
    closeNewItemModal()
    hideContextMenu()
  }
  
  // Handle key press
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && name.trim()) {
      handleCreate()
    } else if (e.key === 'Escape') {
      if (mode !== 'main') {
        if (mode === 'file' && selectedTemplate) {
          setSelectedTemplate(null)
        } else if (selectedCategory) {
          setSelectedCategory(null)
        } else {
          setMode('main')
        }
      } else {
        handleClose()
      }
    }
  }
  
  if (!newItemModal) return null
  
  // Render main selection
  const renderMainSelection = () => (
    <div className="flex gap-4 p-6">
      {/* New Folder Button */}
      <motion.button
        whileHover={{ scale: 1.02, y: -4 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => {
          setMode('folder')
          setName('New Folder')
        }}
        className="flex-1 flex flex-col items-center gap-4 p-8 rounded-2xl transition-all"
        style={{
          background: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.02)',
          border: `2px solid ${isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.06)'}`,
        }}
      >
        <div 
          className="w-20 h-20 rounded-2xl flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)' }}
        >
          <FolderPlus className="w-10 h-10 text-white" />
        </div>
        <div className="text-center">
          <p className="text-lg font-semibold" style={{ color: isDark ? '#FFFFFF' : '#1A1A1A' }}>
            New Folder
          </p>
          <p className="text-sm mt-1" style={{ color: isDark ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)' }}>
            Create a new folder
          </p>
        </div>
      </motion.button>
      
      {/* New File Button */}
      <motion.button
        whileHover={{ scale: 1.02, y: -4 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => setMode('file')}
        className="flex-1 flex flex-col items-center gap-4 p-8 rounded-2xl transition-all"
        style={{
          background: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.02)',
          border: `2px solid ${isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.06)'}`,
        }}
      >
        <div 
          className="w-20 h-20 rounded-2xl flex items-center justify-center"
          style={{ background: `linear-gradient(135deg, ${masterColors.accent} 0%, ${masterColors.accentHover || masterColors.accent} 100%)` }}
        >
          <FilePlus className="w-10 h-10 text-white" />
        </div>
        <div className="text-center">
          <p className="text-lg font-semibold" style={{ color: isDark ? '#FFFFFF' : '#1A1A1A' }}>
            New File
          </p>
          <p className="text-sm mt-1" style={{ color: isDark ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)' }}>
            Choose from 40+ templates
          </p>
        </div>
      </motion.button>
    </div>
  )
  
  // Render folder naming
  const renderFolderNaming = () => (
    <div className="p-6">
      <div className="flex items-center gap-3 mb-6">
        <div 
          className="w-12 h-12 rounded-xl flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)' }}
        >
          <FolderPlus className="w-6 h-6 text-white" />
        </div>
        <div>
          <p className="text-lg font-semibold" style={{ color: isDark ? '#FFFFFF' : '#1A1A1A' }}>
            Create New Folder
          </p>
          <p className="text-sm" style={{ color: isDark ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)' }}>
            Enter a name for your folder
          </p>
        </div>
      </div>
      
      <input
        ref={inputRef}
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Folder name"
        className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all mb-4"
        style={{
          background: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
          color: isDark ? '#FFFFFF' : '#1A1A1A',
          border: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'}`,
        }}
      />
      
      <div className="flex justify-end gap-3">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setMode('main')}
          className="px-4 py-2 rounded-lg text-sm flex items-center gap-2"
          style={{
            background: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
            color: isDark ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.7)',
          }}
        >
          <X className="w-4 h-4" />
          Cancel
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleCreate}
          disabled={!name.trim()}
          className="px-4 py-2 rounded-lg text-sm flex items-center gap-2 text-white disabled:opacity-50"
          style={{ background: masterColors.accent }}
        >
          <Check className="w-4 h-4" />
          Create Folder
        </motion.button>
      </div>
    </div>
  )
  
  // Render file templates
  const renderFileTemplates = () => (
    <div className="flex flex-col h-[500px]">
      {/* Header */}
      <div 
        className="flex items-center justify-between px-6 py-4 border-b"
        style={{ borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)' }}
      >
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              if (selectedTemplate) {
                setSelectedTemplate(null)
                setSearchQuery('')
              } else if (selectedCategory) {
                setSelectedCategory(null)
                setSearchQuery('')
              } else {
                setMode('main')
              }
            }}
            className="p-2 rounded-lg hover:bg-white/10"
          >
            <ChevronRight className="w-5 h-5 rotate-180" style={{ color: isDark ? '#FFFFFF' : '#1A1A1A' }} />
          </button>
          <p className="text-lg font-semibold" style={{ color: isDark ? '#FFFFFF' : '#1A1A1A' }}>
            {selectedTemplate ? 'Name Your File' : selectedCategory ? FILE_CATEGORIES.find(c => c.id === selectedCategory)?.name : 'Choose File Type'}
          </p>
        </div>
        <button onClick={handleClose} className="p-2 rounded-lg hover:bg-white/10">
          <X className="w-5 h-5" style={{ color: isDark ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.5)' }} />
        </button>
      </div>
      
      {/* Search */}
      {!selectedTemplate && (
        <div className="px-6 py-3">
          <div 
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl"
            style={{ background: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.03)' }}
          >
            <Search className="w-4 h-4" style={{ color: isDark ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.4)' }} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search templates..."
              className="flex-1 bg-transparent outline-none text-sm"
              style={{ color: isDark ? '#FFFFFF' : '#1A1A1A' }}
            />
          </div>
        </div>
      )}
      
      {/* Content */}
      <div className="flex-1 overflow-y-auto px-6 pb-6">
        {selectedTemplate ? (
          // Name input
          <div className="pt-4">
            <div 
              className="flex items-center gap-4 p-4 rounded-xl mb-6"
              style={{ 
                background: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.03)',
                borderColor: CATEGORY_COLORS[selectedTemplate.category],
                borderLeftWidth: '4px',
              }}
            >
              <div 
                className="w-12 h-12 rounded-xl flex items-center justify-center"
                style={{ background: CATEGORY_COLORS[selectedTemplate.category] + '20' }}
              >
                <TemplateIcon 
                  icon={selectedTemplate.icon} 
                  className="w-6 h-6"
                  style={{ color: CATEGORY_COLORS[selectedTemplate.category] }}
                />
              </div>
              <div>
                <p className="font-medium" style={{ color: isDark ? '#FFFFFF' : '#1A1A1A' }}>
                  {selectedTemplate.name}
                </p>
                <p className="text-sm" style={{ color: isDark ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)' }}>
                  .{selectedTemplate.extension}
                </p>
              </div>
            </div>
            
            <input
              ref={inputRef}
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="File name"
              className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all mb-4"
              style={{
                background: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
                color: isDark ? '#FFFFFF' : '#1A1A1A',
                border: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'}`,
              }}
            />
            
            <div className="flex justify-end gap-3">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  setSelectedTemplate(null)
                  setName('')
                }}
                className="px-4 py-2 rounded-lg text-sm flex items-center gap-2"
                style={{
                  background: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
                  color: isDark ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.7)',
                }}
              >
                <X className="w-4 h-4" />
                Cancel
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleCreate}
                disabled={!name.trim()}
                className="px-4 py-2 rounded-lg text-sm flex items-center gap-2 text-white disabled:opacity-50"
                style={{ background: masterColors.accent }}
              >
                <Check className="w-4 h-4" />
                Create File
              </motion.button>
            </div>
          </div>
        ) : searchQuery ? (
          // Search results
          <div className="grid grid-cols-3 gap-2 pt-2">
            {filteredTemplates.map(template => (
              <motion.button
                key={template.id}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  setSelectedTemplate(template)
                  setName(`New ${template.name}`)
                }}
                className="flex items-center gap-3 p-3 rounded-xl text-left transition-all"
                style={{
                  background: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.03)',
                  border: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)'}`,
                }}
              >
                <div 
                  className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                  style={{ background: CATEGORY_COLORS[template.category] + '20' }}
                >
                  <TemplateIcon 
                    icon={template.icon} 
                    className="w-4 h-4"
                    style={{ color: CATEGORY_COLORS[template.category] }}
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate" style={{ color: isDark ? '#FFFFFF' : '#1A1A1A' }}>
                    {template.name}
                  </p>
                  <p className="text-xs" style={{ color: isDark ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.4)' }}>
                    .{template.extension}
                  </p>
                </div>
              </motion.button>
            ))}
          </div>
        ) : selectedCategory ? (
          // Category templates
          <div className="grid grid-cols-3 gap-2 pt-2">
            {FILE_CATEGORIES.find(c => c.id === selectedCategory)?.templates.map(template => (
              <motion.button
                key={template.id}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  setSelectedTemplate(template)
                  setName(`New ${template.name}`)
                }}
                className="flex items-center gap-3 p-3 rounded-xl text-left transition-all"
                style={{
                  background: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.03)',
                  border: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)'}`,
                }}
              >
                <div 
                  className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                  style={{ background: CATEGORY_COLORS[selectedCategory] + '20' }}
                >
                  <TemplateIcon 
                    icon={template.icon} 
                    className="w-4 h-4"
                    style={{ color: CATEGORY_COLORS[selectedCategory] }}
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate" style={{ color: isDark ? '#FFFFFF' : '#1A1A1A' }}>
                    {template.name}
                  </p>
                  <p className="text-xs" style={{ color: isDark ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.4)' }}>
                    .{template.extension}
                  </p>
                </div>
              </motion.button>
            ))}
          </div>
        ) : (
          // Categories grid
          <div className="grid grid-cols-2 gap-3 pt-2">
            {FILE_CATEGORIES.map(category => (
              <motion.button
                key={category.id}
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setSelectedCategory(category.id)}
                className="flex items-center gap-4 p-4 rounded-xl text-left transition-all"
                style={{
                  background: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.03)',
                  border: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)'}`,
                }}
              >
                <div 
                  className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: CATEGORY_COLORS[category.id] + '20' }}
                >
                  <category.icon 
                    className="w-6 h-6"
                    style={{ color: CATEGORY_COLORS[category.id] }}
                  />
                </div>
                <div className="min-w-0">
                  <p className="font-medium" style={{ color: isDark ? '#FFFFFF' : '#1A1A1A' }}>
                    {category.name}
                  </p>
                  <p className="text-sm" style={{ color: isDark ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.4)' }}>
                    {category.templates.length} templates
                  </p>
                </div>
                <ChevronRight className="w-5 h-5 ml-auto shrink-0" style={{ color: isDark ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.3)' }} />
              </motion.button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
  
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[9998] bg-black/50 backdrop-blur-sm"
        onClick={handleClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="fixed z-[9999] rounded-2xl shadow-2xl overflow-hidden"
          style={{
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
            width: mode === 'main' ? '500px' : '600px',
            maxWidth: '90vw',
            background: isDark ? 'rgba(20, 20, 30, 0.98)' : 'rgba(255, 255, 255, 0.98)',
            backdropFilter: 'blur(20px)',
            border: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'}`,
          }}
          onClick={e => e.stopPropagation()}
        >
          {mode === 'main' && (
            <>
              {/* Header */}
              <div 
                className="flex items-center justify-between px-6 py-4 border-b"
                style={{ borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)' }}
              >
                <p className="text-xl font-semibold" style={{ color: isDark ? '#FFFFFF' : '#1A1A1A' }}>
                  Create New
                </p>
                <button onClick={handleClose} className="p-2 rounded-lg hover:bg-white/10">
                  <X className="w-5 h-5" style={{ color: isDark ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.5)' }} />
                </button>
              </div>
              {renderMainSelection()}
            </>
          )}
          
          {mode === 'folder' && renderFolderNaming()}
          {mode === 'file' && renderFileTemplates()}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
