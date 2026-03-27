'use client'

import { useState, useMemo, useCallback, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useDesktopStore } from '@/store/desktop-store'
import { CreateFileDialog, FILE_TEMPLATES, FileTemplate } from './CreateFileDialog'
import { 
  saveFolder, 
  loadFolders, 
  removeFolder as removeStoredFolder, 
  checkPermission, 
  requestPermission,
  StoredFolder 
} from '@/lib/folder-storage'
import { 
  Folder, 
  FolderOpen, 
  File, 
  Image, 
  Film, 
  Music, 
  FileText,
  FileSpreadsheet,
  FileArchive,
  FileCode,
  ChevronRight,
  ChevronDown,
  Home,
  HardDrive,
  Download,
  Trash2,
  Search,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Grid3X3,
  List,
  Plus,
  FolderPlus,
  FilePlus,
  MoreHorizontal,
  Star,
  Clock,
  Users,
  Settings,
  Info,
  Copy,
  Scissors,
  ClipboardPaste,
  Edit3,
  Share2,
  ExternalLink,
  X,
  Check,
  RefreshCw,
  Monitor,
  Globe,
  Terminal,
  Cpu,
  Wifi,
  Cloud
} from 'lucide-react'

// File System Types
interface FileNode {
  id: string
  name: string
  type: 'folder' | 'file'
  extension?: string
  size?: number
  modified: number
  children?: FileNode[]
  starred?: boolean
}

// Drive/Device Types
interface DriveDevice {
  id: string
  name: string
  type: 'local' | 'removable' | 'network' | 'cloud'
  icon: React.ElementType
  totalSpace: number
  usedSpace: number
  color: string
  isEjectable?: boolean
}

// Real Folder (File System Access API)
interface RealFolder {
  id: string
  name: string
  handle: FileSystemDirectoryHandle
  type: 'real-folder'
  color: string
  addedAt: number
}

// Real File Node (from File System Access API)
interface RealFileNode {
  id: string
  name: string
  type: 'folder' | 'file'
  extension?: string
  size?: number
  modified: number
  handle: FileSystemFileHandle | FileSystemDirectoryHandle
  isReal: true
}

// Convert bytes to human readable
const formatSize = (bytes: number): string => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
}

// Format date
const formatDate = (timestamp: number): string => {
  return new Date(timestamp).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// Get file type and icon
const getFileTypeInfo = (file: FileNode): { icon: React.ElementType; color: string; category: string } => {
  if (file.type === 'folder') {
    // Check for system desktop icons
    if (file.id === 'computer') {
      return { icon: Monitor, color: '#3B82F6', category: 'System' }
    }
    if (file.id === 'browser') {
      return { icon: Globe, color: '#8B5CF6', category: 'Application' }
    }
    if (file.id === 'files') {
      return { icon: Folder, color: '#F59E0B', category: 'Application' }
    }
    if (file.id === 'terminal') {
      return { icon: Terminal, color: '#10B981', category: 'Application' }
    }
    if (file.id === 'trash') {
      return { icon: Trash2, color: '#EF4444', category: 'System' }
    }
    return { icon: Folder, color: '#F59E0B', category: 'Folder' }
  }
  
  const ext = file.extension?.toLowerCase() || ''
  
  // Images
  if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'bmp', 'ico'].includes(ext)) {
    return { icon: Image, color: '#EC4899', category: 'Image' }
  }
  // Videos
  if (['mp4', 'avi', 'mov', 'wmv', 'flv', 'mkv', 'webm'].includes(ext)) {
    return { icon: Film, color: '#EF4444', category: 'Video' }
  }
  // Audio
  if (['mp3', 'wav', 'flac', 'aac', 'ogg', 'wma', 'm4a'].includes(ext)) {
    return { icon: Music, color: '#F97316', category: 'Audio' }
  }
  // Documents
  if (['pdf', 'doc', 'docx', 'txt', 'rtf', 'odt'].includes(ext)) {
    return { icon: FileText, color: '#3B82F6', category: 'Document' }
  }
  // Spreadsheets
  if (['xls', 'xlsx', 'csv', 'ods'].includes(ext)) {
    return { icon: FileSpreadsheet, color: '#22C55E', category: 'Spreadsheet' }
  }
  // Archives
  if (['zip', 'rar', '7z', 'tar', 'gz', 'bz2'].includes(ext)) {
    return { icon: FileArchive, color: '#F97316', category: 'Archive' }
  }
  // Code
  if (['js', 'ts', 'jsx', 'tsx', 'py', 'java', 'c', 'cpp', 'css', 'html', 'json', 'xml'].includes(ext)) {
    return { icon: FileCode, color: '#14B8A6', category: 'Code' }
  }
  
  return { icon: File, color: '#6B7280', category: 'File' }
}

// Mock File System
const createMockFileSystem = (): FileNode[] => {
  const now = Date.now()
  const day = 86400000
  
  return [
    {
      id: 'documents',
      name: 'Documents',
      type: 'folder',
      modified: now - 2 * day,
      children: [
        { id: 'd1', name: 'Work', type: 'folder', modified: now - 5 * day, children: [
          { id: 'd1f1', name: 'Project Proposal.pdf', type: 'file', extension: 'pdf', size: 2456000, modified: now - 3 * day },
          { id: 'd1f2', name: 'Meeting Notes.docx', type: 'file', extension: 'docx', size: 45000, modified: now - 1 * day },
          { id: 'd1f3', name: 'Budget 2024.xlsx', type: 'file', extension: 'xlsx', size: 128000, modified: now - 7 * day },
        ]},
        { id: 'd2', name: 'Personal', type: 'folder', modified: now - 10 * day, children: [
          { id: 'd2f1', name: 'Resume.pdf', type: 'file', extension: 'pdf', size: 520000, modified: now - 15 * day, starred: true },
          { id: 'd2f2', name: 'Tax Returns 2023.pdf', type: 'file', extension: 'pdf', size: 890000, modified: now - 30 * day },
        ]},
        { id: 'd3', name: 'Notes.txt', type: 'file', extension: 'txt', size: 2048, modified: now - 1 * day },
        { id: 'd4', name: 'Report Q4.pdf', type: 'file', extension: 'pdf', size: 3200000, modified: now - 20 * day, starred: true },
      ]
    },
    {
      id: 'downloads',
      name: 'Downloads',
      type: 'folder',
      modified: now - 1 * day,
      children: [
        { id: 'dl1', name: 'ubuntu-22.04.iso', type: 'file', extension: 'iso', size: 4700000000, modified: now - 1 * day },
        { id: 'dl2', name: 'setup.exe', type: 'file', extension: 'exe', size: 125000000, modified: now - 2 * day },
        { id: 'dl3', name: 'photo-backup.zip', type: 'file', extension: 'zip', size: 850000000, modified: now - 5 * day },
        { id: 'dl4', name: 'song.mp3', type: 'file', extension: 'mp3', size: 4500000, modified: now - 3 * day },
      ]
    },
    {
      id: 'music',
      name: 'Music',
      type: 'folder',
      modified: now - 15 * day,
      children: [
        { id: 'm1', name: 'Favorites', type: 'folder', modified: now - 10 * day, children: [
          { id: 'm1f1', name: 'Summer Vibes.mp3', type: 'file', extension: 'mp3', size: 5200000, modified: now - 10 * day, starred: true },
          { id: 'm1f2', name: 'Night Drive.flac', type: 'file', extension: 'flac', size: 35000000, modified: now - 12 * day },
        ]},
        { id: 'm2', name: 'Playlists', type: 'folder', modified: now - 20 * day, children: [] },
        { id: 'm3', name: 'Podcast_Episode_45.mp3', type: 'file', extension: 'mp3', size: 85000000, modified: now - 5 * day },
      ]
    },
    {
      id: 'pictures',
      name: 'Pictures',
      type: 'folder',
      modified: now - 3 * day,
      children: [
        { id: 'p1', name: 'Screenshots', type: 'folder', modified: now - 2 * day, children: [
          { id: 'p1f1', name: 'screenshot-1.png', type: 'file', extension: 'png', size: 1250000, modified: now - 2 * day },
          { id: 'p1f2', name: 'screenshot-2.png', type: 'file', extension: 'png', size: 980000, modified: now - 3 * day },
        ]},
        { id: 'p2', name: 'Wallpapers', type: 'folder', modified: now - 30 * day, children: [
          { id: 'p2f1', name: 'mountain-sunset.jpg', type: 'file', extension: 'jpg', size: 3500000, modified: now - 30 * day },
          { id: 'p2f2', name: 'city-night.jpg', type: 'file', extension: 'jpg', size: 2800000, modified: now - 45 * day, starred: true },
        ]},
        { id: 'p3', name: 'Camera', type: 'folder', modified: now - 7 * day, children: [
          { id: 'p3f1', name: 'IMG_2024_001.jpg', type: 'file', extension: 'jpg', size: 4200000, modified: now - 7 * day },
          { id: 'p3f2', name: 'IMG_2024_002.jpg', type: 'file', extension: 'jpg', size: 3800000, modified: now - 8 * day },
          { id: 'p3f3', name: 'IMG_2024_003.jpg', type: 'file', extension: 'jpg', size: 4500000, modified: now - 9 * day },
        ]},
        { id: 'p4', name: 'vacation-photo.png', type: 'file', extension: 'png', size: 5200000, modified: now - 5 * day, starred: true },
      ]
    },
    {
      id: 'videos',
      name: 'Videos',
      type: 'folder',
      modified: now - 7 * day,
      children: [
        { id: 'v1', name: 'Movies', type: 'folder', modified: now - 14 * day, children: [] },
        { id: 'v2', name: 'Tutorials', type: 'folder', modified: now - 10 * day, children: [
          { id: 'v2f1', name: 'React Tutorial.mp4', type: 'file', extension: 'mp4', size: 580000000, modified: now - 10 * day },
          { id: 'v2f2', name: 'CSS Masterclass.mp4', type: 'file', extension: 'mp4', size: 720000000, modified: now - 15 * day },
        ]},
        { id: 'v3', name: 'screen-recording.mkv', type: 'file', extension: 'mkv', size: 150000000, modified: now - 2 * day },
      ]
    },
    {
      id: 'desktop-folder',
      name: 'Desktop',
      type: 'folder',
      modified: now - 1 * day,
      children: [
        { id: 'df1', name: 'Shortcuts', type: 'folder', modified: now - 5 * day, children: [] },
        { id: 'df2', name: 'Quick Note.txt', type: 'file', extension: 'txt', size: 512, modified: now - 1 * day },
      ]
    },
  ]
}

// Mock Devices/Drives for "This PC"
const MOCK_DEVICES: DriveDevice[] = [
  {
    id: 'drive-c',
    name: 'Local Disk (C:)',
    type: 'local',
    icon: HardDrive,
    totalSpace: 256 * 1024 * 1024 * 1024, // 256 GB
    usedSpace: 142 * 1024 * 1024 * 1024, // 142 GB
    color: '#3B82F6',
  },
  {
    id: 'cloud-storage',
    name: 'Cloud Storage',
    type: 'cloud',
    icon: Cloud,
    totalSpace: 100 * 1024 * 1024 * 1024, // 100 GB
    usedSpace: 42 * 1024 * 1024 * 1024, // 42 GB
    color: '#06B6D4',
  },
]

// Sidebar Items
const sidebarSections = [
  {
    title: 'Quick Access',
    items: [
      { id: 'home', icon: Home, label: 'Home', path: '/' },
      { id: 'starred', icon: Star, label: 'Starred', path: '/starred' },
      { id: 'recent', icon: Clock, label: 'Recent', path: '/recent' },
    ]
  },
  {
    title: 'Folders',
    items: [
      { id: 'desktop-folder', icon: Monitor, label: 'Desktop', path: '/desktop' },
      { id: 'documents', icon: FileText, label: 'Documents', path: '/documents' },
      { id: 'downloads', icon: Download, label: 'Downloads', path: '/downloads' },
      { id: 'music', icon: Music, label: 'Music', path: '/music' },
      { id: 'pictures', icon: Image, label: 'Pictures', path: '/pictures' },
      { id: 'videos', icon: Film, label: 'Videos', path: '/videos' },
    ]
  },
  {
    title: 'Devices',
    items: [
      { id: 'this-pc', icon: HardDrive, label: 'This PC', path: '/this-pc' },
      { id: 'network', icon: Users, label: 'Network', path: '/network' },
    ]
  },
]

let fileIdCounter = 0

// Generate unique ID
const generateId = () => `real-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

// Colors for real folders
const FOLDER_COLORS = ['#3B82F6', '#8B5CF6', '#10B981', '#F59E0B', '#EC4899', '#06B6D4', '#F97316']

export function FileManagerApp() {
  const { theme, desktopItems, systemIconPositions, openApp } = useDesktopStore()
  const [fileSystem, setFileSystem] = useState<FileNode[]>(createMockFileSystem)
  const [currentPath, setCurrentPath] = useState<string[]>([])
  const [history, setHistory] = useState<string[][]>([[]])
  const [historyIndex, setHistoryIndex] = useState(0)
  const [selectedItems, setSelectedItems] = useState<string[]>([])
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [sortBy, setSortBy] = useState<'name' | 'modified' | 'size'>('name')
  const [searchQuery, setSearchQuery] = useState('')
  const [showNewMenu, setShowNewMenu] = useState(false)
  const [renamingItem, setRenamingItem] = useState<string | null>(null)
  const [newName, setNewName] = useState('')
  const [showDetails, setShowDetails] = useState(true)
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  
  // Real folders from File System Access API
  const [realFolders, setRealFolders] = useState<RealFolder[]>([])
  const [currentRealFolder, setCurrentRealFolder] = useState<RealFolder | null>(null)
  const [realFolderContents, setRealFolderContents] = useState<RealFileNode[]>([])
  const [isInRealFolder, setIsInRealFolder] = useState(false)
  const [realFolderPath, setRealFolderPath] = useState<string[]>([])
  const [directoryHandles, setDirectoryHandles] = useState<Map<string, FileSystemDirectoryHandle>>(new Map())
  
  // Check if File System Access API is supported
  const isFileSystemAccessSupported = typeof window !== 'undefined' && 'showDirectoryPicker' in window
  
  // Load persisted folders on mount
  useEffect(() => {
    const loadPersistedFolders = async () => {
      try {
        const storedFolders = await loadFolders()
        if (storedFolders.length > 0) {
          const loadedFolders: RealFolder[] = storedFolders.map((sf, index) => ({
            id: sf.id,
            name: sf.name,
            handle: sf.handle,
            type: 'real-folder' as const,
            color: FOLDER_COLORS[index % FOLDER_COLORS.length],
            addedAt: sf.addedAt
          }))
          setRealFolders(loadedFolders)
        }
      } catch (err) {
        console.error('Error loading persisted folders:', err)
      }
    }
    
    if (isFileSystemAccessSupported) {
      loadPersistedFolders()
    }
  }, [isFileSystemAccessSupported])
  
  // Pick a real folder from the computer
  const pickRealFolder = async () => {
    if (!isFileSystemAccessSupported) {
      alert('File System Access API is not supported in your browser. Please use Chrome or Edge.')
      return
    }
    
    try {
      // @ts-ignore - TypeScript doesn't know about showDirectoryPicker
      const handle = await window.showDirectoryPicker({
        mode: 'read'
      })
      
      const storedFolder = await saveFolder(handle)
      
      const newFolder: RealFolder = {
        id: storedFolder.id,
        name: handle.name,
        handle,
        type: 'real-folder',
        color: FOLDER_COLORS[realFolders.length % FOLDER_COLORS.length],
        addedAt: storedFolder.addedAt
      }
      
      setRealFolders(prev => [...prev, newFolder])
    } catch (err) {
      // User cancelled or error
      console.log('Folder picker cancelled or error:', err)
    }
  }
  
  // Remove a real folder
  const removeRealFolder = async (folderId: string) => {
    try {
      await removeStoredFolder(folderId)
      setRealFolders(prev => prev.filter(f => f.id !== folderId))
      if (currentRealFolder?.id === folderId) {
        setCurrentRealFolder(null)
        setIsInRealFolder(false)
        setRealFolderContents([])
        setRealFolderPath([])
      }
    } catch (err) {
      console.error('Error removing folder:', err)
    }
  }
  
  // Read contents of a real folder
  const readRealFolderContents = async (folder: RealFolder) => {
    try {
      const contents: RealFileNode[] = []
      
      for await (const entry of folder.handle.values()) {
        const isFile = entry.kind === 'file'
        let size = 0
        let modified = Date.now()
        
        if (isFile) {
          try {
            const file = await (entry as FileSystemFileHandle).getFile()
            size = file.size
            modified = file.lastModified
          } catch (e) {
            // Can't read file, use defaults
          }
        }
        
        const extension = isFile ? entry.name.split('.').pop()?.toLowerCase() : undefined
        
        contents.push({
          id: generateId(),
          name: entry.name,
          type: isFile ? 'file' : 'folder',
          extension,
          size,
          modified,
          handle: entry,
          isReal: true
        })
      }
      
      // Sort: folders first, then by name
      contents.sort((a, b) => {
        if (a.type !== b.type) return a.type === 'folder' ? -1 : 1
        return a.name.localeCompare(b.name)
      })
      
      return contents
    } catch (err) {
      console.error('Error reading folder:', err)
      return []
    }
  }
  
  // Navigate into a real folder
  const openRealFolder = async (folder: RealFolder) => {
    // Check and request permission if needed
    const hasPermission = await checkPermission(folder.handle)
    if (!hasPermission) {
      const granted = await requestPermission(folder.handle)
      if (!granted) {
        // Permission denied, remove the folder from the list
        alert('Permission denied. The folder will be removed from your saved folders.')
        await removeRealFolder(folder.id)
        return
      }
    }
    
    const contents = await readRealFolderContents(folder)
    setCurrentRealFolder(folder)
    setRealFolderContents(contents)
    setIsInRealFolder(true)
    setRealFolderPath([folder.name])
    setCurrentPath(['This PC', folder.name])
    setSelectedItems([])
  }
  
  // Navigate into a subfolder within a real folder
  const openRealSubfolder = async (item: RealFileNode) => {
    if (item.type !== 'folder') return
    
    try {
      const dirHandle = item.handle as FileSystemDirectoryHandle
      const contents: RealFileNode[] = []
      
      for await (const entry of dirHandle.values()) {
        const isFile = entry.kind === 'file'
        let size = 0
        let modified = Date.now()
        
        if (isFile) {
          try {
            const file = await (entry as FileSystemFileHandle).getFile()
            size = file.size
            modified = file.lastModified
          } catch (e) {}
        }
        
        const extension = isFile ? entry.name.split('.').pop()?.toLowerCase() : undefined
        
        contents.push({
          id: generateId(),
          name: entry.name,
          type: isFile ? 'file' : 'folder',
          extension,
          size,
          modified,
          handle: entry,
          isReal: true
        })
      }
      
      contents.sort((a, b) => {
        if (a.type !== b.type) return a.type === 'folder' ? -1 : 1
        return a.name.localeCompare(b.name)
      })
      
      setRealFolderContents(contents)
      setRealFolderPath(prev => [...prev, item.name])
      setCurrentPath(prev => [...prev, item.name])
      setSelectedItems([])
      
      // Store handle for navigation
      setDirectoryHandles(prev => new Map(prev).set([...realFolderPath, item.name].join('/'), dirHandle))
    } catch (err) {
      console.error('Error opening subfolder:', err)
    }
  }
  
  // Go back in real folder navigation
  const goBackRealFolder = async () => {
    if (realFolderPath.length <= 1) {
      // Back to This PC
      setIsInRealFolder(false)
      setCurrentRealFolder(null)
      setRealFolderContents([])
      setRealFolderPath([])
      setCurrentPath(['This PC'])
      return
    }
    
    // Navigate to parent folder
    const parentPath = realFolderPath.slice(0, -1)
    setRealFolderPath(parentPath)
    setCurrentPath(['This PC', ...parentPath.slice(1)])
    
    // Re-read parent contents
    if (currentRealFolder) {
      let targetHandle = currentRealFolder.handle
      
      // Navigate through the path
      for (let i = 1; i < parentPath.length; i++) {
        try {
          targetHandle = await targetHandle.getDirectoryHandle(parentPath[i])
        } catch (e) {
          break
        }
      }
      
      const contents: RealFileNode[] = []
      for await (const entry of targetHandle.values()) {
        const isFile = entry.kind === 'file'
        let size = 0
        let modified = Date.now()
        
        if (isFile) {
          try {
            const file = await (entry as FileSystemFileHandle).getFile()
            size = file.size
            modified = file.lastModified
          } catch (e) {}
        }
        
        const extension = isFile ? entry.name.split('.').pop()?.toLowerCase() : undefined
        
        contents.push({
          id: generateId(),
          name: entry.name,
          type: isFile ? 'file' : 'folder',
          extension,
          size,
          modified,
          handle: entry,
          isReal: true
        })
      }
      
      contents.sort((a, b) => {
        if (a.type !== b.type) return a.type === 'folder' ? -1 : 1
        return a.name.localeCompare(b.name)
      })
      
      setRealFolderContents(contents)
    }
    
    setSelectedItems([])
  }
  
  // Open a real file
  const openRealFile = async (item: RealFileNode) => {
    if (item.type !== 'file') return
    
    try {
      const fileHandle = item.handle as FileSystemFileHandle
      const file = await fileHandle.getFile()
      
      // Create a blob URL and open it
      const url = URL.createObjectURL(file)
      window.open(url, '_blank')
    } catch (err) {
      console.error('Error opening file:', err)
    }
  }

  // System desktop icons definitions
  const SYSTEM_DESKTOP_ICONS: FileNode[] = [
    { id: 'computer', name: 'Computer', type: 'folder', modified: Date.now() },
    { id: 'browser', name: 'Browser', type: 'folder', modified: Date.now() },
    { id: 'files', name: 'Files', type: 'folder', modified: Date.now() },
    { id: 'terminal', name: 'Terminal', type: 'folder', modified: Date.now() },
    { id: 'trash', name: 'Trash', type: 'folder', modified: Date.now() },
  ]

  // Convert desktop items to FileNode format
  const getDesktopItems = (): FileNode[] => {
    const userItems: FileNode[] = desktopItems.map(item => ({
      id: item.id,
      name: item.name,
      type: item.type,
      extension: item.fileType,
      modified: item.createdAt,
      size: 0,
    }))
    
    return [...SYSTEM_DESKTOP_ICONS, ...userItems]
  }

  // Get current folder contents
  const getCurrentFolder = (): FileNode[] => {
    // Special case for Desktop folder
    if (currentPath.length === 1 && currentPath[0] === 'Desktop') {
      return getDesktopItems()
    }
    
    if (currentPath.length === 0) return fileSystem
    
    let current = fileSystem
    for (const segment of currentPath) {
      const folder = current.find(f => f.name === segment && f.type === 'folder')
      if (folder?.children) {
        current = folder.children
      }
    }
    return current
  }

  // Navigate to folder
  const navigateTo = (path: string[]) => {
    const newHistory = history.slice(0, historyIndex + 1)
    newHistory.push(path)
    setHistory(newHistory)
    setHistoryIndex(newHistory.length - 1)
    setCurrentPath(path)
    setSelectedItems([])
  }

  // Go back
  const goBack = () => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1)
      setCurrentPath(history[historyIndex - 1])
      setSelectedItems([])
    }
  }

  // Go forward
  const goForward = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1)
      setCurrentPath(history[historyIndex + 1])
      setSelectedItems([])
    }
  }

  // Go up
  const goUp = () => {
    if (currentPath.length > 0) {
      navigateTo(currentPath.slice(0, -1))
    }
  }

  // Open folder
  const openFolder = (folder: FileNode) => {
    // Handle system desktop icons - open their apps
    const systemAppMap: Record<string, string> = {
      'computer': 'computer',
      'browser': 'browser',
      'files': 'file-manager',
      'terminal': 'terminal',
      'trash': 'trash',
    }
    
    if (systemAppMap[folder.id]) {
      openApp(systemAppMap[folder.id] as any)
      return
    }
    
    // For regular folders, navigate into them
    if (folder.type === 'folder' && currentPath[0] !== 'Desktop') {
      navigateTo([...currentPath, folder.name])
    }
  }

  // Get all starred files
  const getStarredFiles = (): FileNode[] => {
    const starred: FileNode[] = []
    const traverse = (nodes: FileNode[], path: string) => {
      for (const node of nodes) {
        if (node.starred) {
          starred.push({ ...node, name: node.name })
        }
        if (node.children) {
          traverse(node.children, `${path}/${node.name}`)
        }
      }
    }
    traverse(fileSystem, '')
    return starred
  }

  // Get recent files
  const getRecentFiles = (): FileNode[] => {
    const files: FileNode[] = []
    const traverse = (nodes: FileNode[]) => {
      for (const node of nodes) {
        if (node.type === 'file') {
          files.push(node)
        }
        if (node.children) {
          traverse(node.children)
        }
      }
    }
    traverse(fileSystem)
    return files.sort((a, b) => b.modified - a.modified).slice(0, 20)
  }

  // Check if viewing special folder
  const isSpecialView = currentPath.length === 1 && ['starred', 'recent', 'This PC', 'Network'].includes(currentPath[0])
  
  // Check if viewing This PC
  const isThisPCView = currentPath.length === 1 && currentPath[0] === 'This PC'
  const isNetworkView = currentPath.length === 1 && currentPath[0] === 'Network'

  // Get display files
  const getDisplayFiles = () => {
    if (currentPath[0] === 'starred') return getStarredFiles()
    if (currentPath[0] === 'recent') return getRecentFiles()
    
    let files = getCurrentFolder()
    
    // Filter by search
    if (searchQuery) {
      files = files.filter(f => f.name.toLowerCase().includes(searchQuery.toLowerCase()))
    }
    
    // Sort
    files = [...files].sort((a, b) => {
      // Folders first
      if (a.type !== b.type) return a.type === 'folder' ? -1 : 1
      
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name)
        case 'modified':
          return b.modified - a.modified
        case 'size':
          return (b.size || 0) - (a.size || 0)
        default:
          return 0
      }
    })
    
    return files
  }
  
  const displayFiles = getDisplayFiles()

  // Handle sidebar click
  const handleSidebarClick = (itemId: string) => {
    if (itemId === 'home') {
      navigateTo([])
    } else if (itemId === 'starred') {
      navigateTo(['starred'])
    } else if (itemId === 'recent') {
      navigateTo(['recent'])
    } else if (itemId === 'desktop-folder') {
      // Navigate to Desktop folder (shows actual desktop items)
      navigateTo(['Desktop'])
    } else if (itemId === 'this-pc') {
      navigateTo(['This PC'])
    } else if (itemId === 'network') {
      navigateTo(['Network'])
    } else {
      // Navigate to folder
      const folder = fileSystem.find(f => f.id === itemId)
      if (folder) {
        navigateTo([folder.name])
      }
    }
  }

  // Toggle star
  const toggleStar = (item: FileNode, e: React.MouseEvent) => {
    e.stopPropagation()
    // In a real app, this would update the file system
    console.log('Toggle star:', item.name)
  }

  // Start rename
  const startRename = (item: FileNode) => {
    setRenamingItem(item.id)
    setNewName(item.name)
  }

  // Finish rename
  const finishRename = () => {
    // In a real app, this would update the file system
    setRenamingItem(null)
    setNewName('')
  }

  // Calculate total size
  const calculateFolderSize = (folder: FileNode): number => {
    if (!folder.children) return 0
    return folder.children.reduce((acc, child) => {
      if (child.type === 'file') return acc + (child.size || 0)
      return acc + calculateFolderSize(child)
    }, 0)
  }

  // Create new file
  const handleCreateFile = useCallback((name: string, template: FileTemplate) => {
    const now = Date.now()
    const extension = name.split('.').pop()?.toLowerCase() || template.extension
    
    const newFile: FileNode = {
      id: `file-${++fileIdCounter}`,
      name,
      type: 'file',
      extension,
      size: 0,
      modified: now,
    }

    // Add file to current folder
    if (currentPath.length === 0) {
      setFileSystem(prev => [...prev, newFile])
    } else {
      setFileSystem(prev => {
        const addToFolder = (nodes: FileNode[], pathIndex: number): FileNode[] => {
          return nodes.map(node => {
            if (node.type === 'folder' && node.name === currentPath[pathIndex]) {
              if (pathIndex === currentPath.length - 1) {
                return { ...node, children: [...(node.children || []), newFile], modified: now }
              }
              return { ...node, children: addToFolder(node.children || [], pathIndex + 1) }
            }
            return node
          })
        }
        return addToFolder(prev, 0)
      })
    }

    setSelectedItems([newFile.id])
  }, [currentPath])

  // Create new folder
  const handleCreateFolder = useCallback((name: string) => {
    const now = Date.now()
    
    const newFolder: FileNode = {
      id: `folder-${++fileIdCounter}`,
      name,
      type: 'folder',
      modified: now,
      children: [],
    }

    // Add folder to current location
    if (currentPath.length === 0) {
      setFileSystem(prev => [...prev, newFolder])
    } else {
      setFileSystem(prev => {
        const addToFolder = (nodes: FileNode[], pathIndex: number): FileNode[] => {
          return nodes.map(node => {
            if (node.type === 'folder' && node.name === currentPath[pathIndex]) {
              if (pathIndex === currentPath.length - 1) {
                return { ...node, children: [...(node.children || []), newFolder], modified: now }
              }
              return { ...node, children: addToFolder(node.children || [], pathIndex + 1) }
            }
            return node
          })
        }
        return addToFolder(prev, 0)
      })
    }

    setSelectedItems([newFolder.id])
  }, [currentPath])

  return (
    <div className="flex h-full" style={{ background: theme === 'dark' ? '#1E1E2E' : '#F8FAFC' }}>
      {/* Sidebar */}
      <div 
        className="w-52 shrink-0 flex flex-col border-r"
        style={{ 
          borderColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)',
          background: theme === 'dark' ? 'rgba(0, 0, 0, 0.2)' : '#FFFFFF',
        }}
      >
        {/* New Button */}
        <div className="p-3">
          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            onClick={() => setShowCreateDialog(true)}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-white font-medium text-sm"
            style={{ 
              background: 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)',
              boxShadow: '0 2px 8px rgba(99, 102, 241, 0.3)',
            }}
          >
            <Plus className="w-4 h-4" />
            New
          </motion.button>
        </div>

        {/* Sidebar Sections */}
        <div className="flex-1 overflow-y-auto">
          {sidebarSections.map((section) => (
            <div key={section.title} className="py-2">
              <div 
                className="px-4 py-1.5 text-xs font-medium uppercase tracking-wider"
                style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.4)' : 'rgba(0, 0, 0, 0.4)' }}
              >
                {section.title}
              </div>
              {section.items.map((item) => {
                const isActive = 
                  (item.id === 'home' && currentPath.length === 0) ||
                  (item.id === 'desktop-folder' && currentPath[0] === 'Desktop') ||
                  (item.id === 'this-pc' && currentPath[0] === 'This PC') ||
                  (item.id === 'network' && currentPath[0] === 'Network') ||
                  (item.id === currentPath[0]) ||
                  (['documents', 'downloads', 'music', 'pictures', 'videos'].includes(item.id) && currentPath[0] === item.id)
                
                return (
                  <motion.button
                    key={item.id}
                    whileHover={{ backgroundColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.03)' }}
                    className={`w-full flex items-center gap-2 px-4 py-2 text-sm ${
                      isActive ? (theme === 'dark' ? 'bg-white/10' : 'bg-black/5') : ''
                    }`}
                    style={{ 
                      color: isActive 
                        ? (theme === 'dark' ? '#FFFFFF' : '#000000')
                        : (theme === 'dark' ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.6)'),
                      borderLeft: isActive ? '3px solid #6366F1' : '3px solid transparent',
                    }}
                    onClick={() => handleSidebarClick(item.id)}
                  >
                    <item.icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </motion.button>
                )
              })}
            </div>
          ))}
        </div>

        {/* Storage Info */}
        <div className="p-4 border-t" style={{ borderColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)' }}>
          <div className="text-xs mb-2" style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.6)' : 'rgba(0, 0, 0, 0.5)' }}>
            Storage
          </div>
          <div 
            className="h-2 rounded-full overflow-hidden"
            style={{ background: theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.08)' }}
          >
            <div className="h-full w-2/5 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500" />
          </div>
          <div className="text-xs mt-1.5" style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.4)' : 'rgba(0, 0, 0, 0.4)' }}>
            42.3 GB of 100 GB used
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Toolbar */}
        <div 
          className="flex items-center gap-2 px-4 py-2 border-b shrink-0"
          style={{ 
            borderColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)',
            background: theme === 'dark' ? 'rgba(0, 0, 0, 0.2)' : '#FFFFFF',
          }}
        >
          {/* Navigation Buttons */}
          <div className="flex items-center gap-1">
            <button
              onClick={goBack}
              disabled={historyIndex === 0}
              className="p-1.5 rounded-lg hover:bg-white/10 disabled:opacity-30"
              style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.6)' }}
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              onClick={goForward}
              disabled={historyIndex === history.length - 1}
              className="p-1.5 rounded-lg hover:bg-white/10 disabled:opacity-30"
              style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.6)' }}
            >
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={goUp}
              disabled={currentPath.length === 0 || isSpecialView}
              className="p-1.5 rounded-lg hover:bg-white/10 disabled:opacity-30"
              style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.6)' }}
            >
              <ArrowUp className="w-4 h-4" />
            </button>
            <button
              onClick={() => {}}
              className="p-1.5 rounded-lg hover:bg-white/10"
              style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.6)' }}
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>

          {/* Breadcrumb */}
          <div 
            className="flex-1 flex items-center gap-1 px-3 py-1.5 rounded-lg min-w-0"
            style={{ background: theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.03)' }}
          >
            <button
              onClick={() => navigateTo([])}
              className="flex items-center gap-1 hover:underline shrink-0"
              style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.8)' : 'rgba(0, 0, 0, 0.7)' }}
            >
              <Home className="w-4 h-4" />
            </button>
            {currentPath.map((segment, index) => (
              <div key={index} className="flex items-center gap-1 min-w-0">
                <ChevronRight className="w-3 h-3 shrink-0" style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.3)' : 'rgba(0, 0, 0, 0.3)' }} />
                <button
                  onClick={() => navigateTo(currentPath.slice(0, index + 1))}
                  className="text-sm hover:underline truncate"
                  style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.8)' : 'rgba(0, 0, 0, 0.7)' }}
                >
                  {segment === 'starred' ? 'Starred' : segment === 'recent' ? 'Recent' : segment === 'This PC' ? 'This PC' : segment === 'Network' ? 'Network' : segment}
                </button>
              </div>
            ))}
          </div>

          {/* Search */}
          <div 
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg w-48"
            style={{ background: theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.03)' }}
          >
            <Search className="w-4 h-4 shrink-0" style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.4)' : 'rgba(0, 0, 0, 0.3)' }} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search"
              className="flex-1 bg-transparent outline-none text-sm min-w-0"
              style={{ color: theme === 'dark' ? 'white' : 'black' }}
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')}>
                <X className="w-3 h-3" style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.4)' : 'rgba(0, 0, 0, 0.3)' }} />
              </button>
            )}
          </div>

          {/* View Toggle */}
          <div className="flex items-center rounded-lg overflow-hidden" style={{ background: theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.03)' }}>
            <button
              onClick={() => setViewMode('grid')}
              className="p-1.5"
              style={{ 
                background: viewMode === 'grid' ? (theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.08)') : 'transparent',
                color: theme === 'dark' ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.6)',
              }}
            >
              <Grid3X3 className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className="p-1.5"
              style={{ 
                background: viewMode === 'list' ? (theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.08)') : 'transparent',
                color: theme === 'dark' ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.6)',
              }}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 flex overflow-hidden">
          {/* Files Grid/List */}
          <div className="flex-1 overflow-y-auto p-4">
            {/* This PC View */}
            {isThisPCView ? (
              <div className="space-y-6">
                {/* Devices and Drives Section */}
                <div>
                  <h3 
                    className="text-sm font-medium mb-3 flex items-center gap-2"
                    style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.8)' : 'rgba(0, 0, 0, 0.7)' }}
                  >
                    <HardDrive className="w-4 h-4" />
                    Devices and drives
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    {MOCK_DEVICES.map((device) => {
                      const usedPercent = (device.usedSpace / device.totalSpace) * 100
                      
                      return (
                        <motion.div
                          key={device.id}
                          whileHover={{ scale: 1.01, y: -2 }}
                          whileTap={{ scale: 0.99 }}
                          onClick={() => setSelectedItems([device.id])}
                          onDoubleClick={() => {
                            // Navigate into drive
                            navigateTo(['This PC', device.name])
                          }}
                          className={`p-4 rounded-xl cursor-pointer transition-all ${
                            selectedItems.includes(device.id) ? 'ring-2' : ''
                          }`}
                          style={{ 
                            background: theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.02)',
                            borderColor: selectedItems.includes(device.id) ? device.color : 'transparent',
                            border: '1px solid',
                          }}
                        >
                          <div className="flex items-start gap-4">
                            <div 
                              className="w-14 h-14 rounded-xl flex items-center justify-center shrink-0"
                              style={{ background: `${device.color}20` }}
                            >
                              <device.icon className="w-7 h-7" style={{ color: device.color }} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p 
                                className="font-medium truncate mb-1"
                                style={{ color: theme === 'dark' ? 'white' : 'black' }}
                              >
                                {device.name}
                              </p>
                              <p 
                                className="text-xs mb-2"
                                style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.5)' }}
                              >
                                {formatSize(device.usedSpace)} used of {formatSize(device.totalSpace)}
                              </p>
                              {/* Progress bar */}
                              <div 
                                className="h-2 rounded-full overflow-hidden"
                                style={{ background: theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.08)' }}
                              >
                                <motion.div 
                                  initial={{ width: 0 }}
                                  animate={{ width: `${usedPercent}%` }}
                                  transition={{ duration: 0.5, delay: 0.2 }}
                                  className="h-full rounded-full"
                                  style={{ background: device.color }}
                                />
                              </div>
                              <p 
                                className="text-xs mt-1"
                                style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.4)' : 'rgba(0, 0, 0, 0.4)' }}
                              >
                                {formatSize(device.totalSpace - device.usedSpace)} free
                              </p>
                            </div>
                            {device.isEjectable && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation()
                                  // Eject device
                                }}
                                className="p-2 rounded-lg hover:bg-white/10"
                                style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.4)' }}
                                title="Eject"
                              >
                                <ExternalLink className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </motion.div>
                      )
                    })}
                  </div>
                </div>
                
                {/* My Folders Section - Real folders from computer */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 
                      className="text-sm font-medium flex items-center gap-2"
                      style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.8)' : 'rgba(0, 0, 0, 0.7)' }}
                    >
                      <Folder className="w-4 h-4" />
                      My Folders
                      {isFileSystemAccessSupported && (
                        <span 
                          className="text-xs px-2 py-0.5 rounded-full ml-2"
                          style={{ 
                            background: theme === 'dark' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(16, 185, 129, 0.1)',
                            color: '#10B981'
                          }}
                        >
                          Real
                        </span>
                      )}
                    </h3>
                    {isFileSystemAccessSupported && (
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={pickRealFolder}
                        className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium"
                        style={{ 
                          background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                          color: 'white'
                        }}
                      >
                        <FolderPlus className="w-4 h-4" />
                        Add Folder
                      </motion.button>
                    )}
                  </div>
                  
                  {!isFileSystemAccessSupported && (
                    <div 
                      className="p-4 rounded-xl mb-3"
                      style={{ 
                        background: theme === 'dark' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(239, 68, 68, 0.05)',
                        border: '1px solid rgba(239, 68, 68, 0.2)'
                      }}
                    >
                      <p className="text-sm" style={{ color: '#EF4444' }}>
                        File System Access API is not supported in your browser. 
                        Please use Chrome or Edge to add real folders from your computer.
                      </p>
                    </div>
                  )}
                  
                  {realFolders.length === 0 && isFileSystemAccessSupported ? (
                    <div 
                      className="p-6 rounded-xl border-2 border-dashed text-center"
                      style={{ 
                        borderColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
                        background: theme === 'dark' ? 'rgba(255, 255, 255, 0.02)' : 'rgba(0, 0, 0, 0.01)'
                      }}
                    >
                      <Folder className="w-10 h-10 mx-auto mb-3" style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.15)' }} />
                      <p className="text-sm mb-1" style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.4)' }}>
                        No folders added yet
                      </p>
                      <p className="text-xs" style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.3)' : 'rgba(0, 0, 0, 0.3)' }}>
                        Click "Add Folder" to browse real folders from your computer
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 gap-3">
                      {realFolders.map((folder) => (
                        <motion.div
                          key={folder.id}
                          whileHover={{ scale: 1.02, y: -2 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => setSelectedItems([folder.id])}
                          onDoubleClick={() => openRealFolder(folder)}
                          className={`p-4 rounded-xl cursor-pointer transition-all ${
                            selectedItems.includes(folder.id) ? 'ring-2' : ''
                          }`}
                          style={{ 
                            background: theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.02)',
                            borderColor: selectedItems.includes(folder.id) ? folder.color : 'transparent',
                            border: '1px solid',
                          }}
                        >
                          <div className="flex items-center gap-3">
                            <div 
                              className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
                              style={{ background: `${folder.color}20` }}
                            >
                              <Folder className="w-6 h-6" style={{ color: folder.color }} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p 
                                className="font-medium truncate"
                                style={{ color: theme === 'dark' ? 'white' : 'black' }}
                              >
                                {folder.name}
                              </p>
                              <p 
                                className="text-xs"
                                style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.4)' : 'rgba(0, 0, 0, 0.4)' }}
                              >
                                Local folder
                              </p>
                            </div>
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                removeRealFolder(folder.id)
                              }}
                              className="p-2 rounded-lg hover:bg-red-500/10"
                              style={{ color: '#EF4444' }}
                              title="Remove"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </div>
                
                {/* System Info Section */}
                <div>
                  <h3 
                    className="text-sm font-medium mb-3 flex items-center gap-2"
                    style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.8)' : 'rgba(0, 0, 0, 0.7)' }}
                  >
                    <Cpu className="w-4 h-4" />
                    System
                  </h3>
                  <div 
                    className="p-4 rounded-xl"
                    style={{ background: theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.02)' }}
                  >
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.5)' }}>
                          Device name
                        </span>
                        <p className="font-medium" style={{ color: theme === 'dark' ? 'white' : 'black' }}>
                          LOYAL-OS-DESKTOP
                        </p>
                      </div>
                      <div>
                        <span style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.5)' }}>
                          Processor
                        </span>
                        <p className="font-medium" style={{ color: theme === 'dark' ? 'white' : 'black' }}>
                          Virtual CPU @ 3.2GHz
                        </p>
                      </div>
                      <div>
                        <span style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.5)' }}>
                          Installed RAM
                        </span>
                        <p className="font-medium" style={{ color: theme === 'dark' ? 'white' : 'black' }}>
                          16.0 GB
                        </p>
                      </div>
                      <div>
                        <span style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.5)' }}>
                          System type
                        </span>
                        <p className="font-medium" style={{ color: theme === 'dark' ? 'white' : 'black' }}>
                          64-bit OS, x64-based processor
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : isNetworkView ? (
              /* Network View */
              <div className="h-full flex flex-col items-center justify-center">
                <Wifi className="w-16 h-16 mb-4" style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.15)' }} />
                <p className="text-lg mb-2" style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.4)' }}>
                  Network
                </p>
                <p className="text-sm" style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.3)' : 'rgba(0, 0, 0, 0.3)' }}>
                  No network devices found
                </p>
              </div>
            ) : isInRealFolder ? (
              /* Real Folder Contents View */
              <div className="h-full flex flex-col">
                {/* Back button */}
                <div className="mb-4">
                  <button
                    onClick={goBackRealFolder}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm"
                    style={{ 
                      background: theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.03)',
                      color: theme === 'dark' ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.6)'
                    }}
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Back
                  </button>
                </div>
                
                {realFolderContents.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center">
                    <FolderOpen className="w-16 h-16 mb-4" style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.15)' }} />
                    <p className="text-lg" style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.4)' }}>
                      This folder is empty
                    </p>
                  </div>
                ) : viewMode === 'grid' ? (
                  <div className="grid grid-cols-5 gap-3 flex-1">
                    {realFolderContents.map((file) => {
                      const info = getFileTypeInfo(file as any)
                      const isSelected = selectedItems.includes(file.id)
                      
                      return (
                        <motion.div
                          key={file.id}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => setSelectedItems([file.id])}
                          onDoubleClick={() => {
                            if (file.type === 'folder') {
                              openRealSubfolder(file)
                            } else {
                              openRealFile(file)
                            }
                          }}
                          className={`flex flex-col items-center gap-2 p-3 rounded-xl cursor-pointer transition-colors ${
                            isSelected ? 'ring-2 ring-indigo-500' : ''
                          }`}
                          style={{ 
                            background: isSelected 
                              ? (theme === 'dark' ? 'rgba(99, 102, 241, 0.2)' : 'rgba(99, 102, 241, 0.1)')
                              : 'transparent',
                          }}
                        >
                          <div 
                            className="w-14 h-14 rounded-xl flex items-center justify-center relative"
                            style={{ background: `${info.color}20` }}
                          >
                            <info.icon className="w-7 h-7" style={{ color: info.color }} />
                          </div>
                          <div className="text-center w-full">
                            <p 
                              className="text-xs truncate"
                              style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.9)' : 'rgba(0, 0, 0, 0.8)' }}
                            >
                              {file.name}
                            </p>
                            {file.type === 'file' && (
                              <p className="text-xs" style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.4)' : 'rgba(0, 0, 0, 0.4)' }}>
                                {formatSize(file.size || 0)}
                              </p>
                            )}
                          </div>
                        </motion.div>
                      )
                    })}
                  </div>
                ) : (
                  <div className="space-y-1 flex-1">
                    {/* List Header */}
                    <div 
                      className="grid grid-cols-12 gap-4 px-3 py-2 text-xs font-medium rounded-lg"
                      style={{ 
                        color: theme === 'dark' ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.5)',
                        background: theme === 'dark' ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)',
                      }}
                    >
                      <div className="col-span-6">Name</div>
                      <div className="col-span-3">Modified</div>
                      <div className="col-span-3">Size</div>
                    </div>
                    
                    {/* List Items */}
                    {realFolderContents.map((file) => {
                      const info = getFileTypeInfo(file as any)
                      const isSelected = selectedItems.includes(file.id)
                      
                      return (
                        <motion.div
                          key={file.id}
                          whileHover={{ backgroundColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)' }}
                          onClick={() => setSelectedItems([file.id])}
                          onDoubleClick={() => {
                            if (file.type === 'folder') {
                              openRealSubfolder(file)
                            } else {
                              openRealFile(file)
                            }
                          }}
                          className={`grid grid-cols-12 gap-4 px-3 py-2 rounded-lg cursor-pointer items-center ${
                            isSelected ? 'ring-1 ring-indigo-500' : ''
                          }`}
                          style={{ 
                            background: isSelected 
                              ? (theme === 'dark' ? 'rgba(99, 102, 241, 0.2)' : 'rgba(99, 102, 241, 0.1)')
                              : 'transparent',
                          }}
                        >
                          <div className="col-span-6 flex items-center gap-3 min-w-0">
                            <div 
                              className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                              style={{ background: `${info.color}20` }}
                            >
                              <info.icon className="w-4 h-4" style={{ color: info.color }} />
                            </div>
                            <span 
                              className="text-sm truncate"
                              style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.9)' : 'rgba(0, 0, 0, 0.8)' }}
                            >
                              {file.name}
                            </span>
                          </div>
                          <div className="col-span-3 text-xs" style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.5)' }}>
                            {formatDate(file.modified)}
                          </div>
                          <div className="col-span-3 text-xs" style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.5)' }}>
                            {file.type === 'folder' ? (
                              <span>Folder</span>
                            ) : (
                              formatSize(file.size || 0)
                            )}
                          </div>
                        </motion.div>
                      )
                    })}
                  </div>
                )}
              </div>
            ) : displayFiles.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center">
                <FolderOpen className="w-16 h-16 mb-4" style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.15)' }} />
                <p className="text-lg" style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.4)' }}>
                  {searchQuery ? 'No results found' : 'This folder is empty'}
                </p>
              </div>
            ) : viewMode === 'grid' ? (
              <div className="grid grid-cols-5 gap-3">
                {displayFiles.map((file) => {
                  const info = getFileTypeInfo(file)
                  const isSelected = selectedItems.includes(file.id)
                  
                  return (
                    <motion.div
                      key={file.id}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={(e) => {
                        if (e.ctrlKey || e.metaKey) {
                          setSelectedItems(prev => 
                            isSelected ? prev.filter(id => id !== file.id) : [...prev, file.id]
                          )
                        } else if (file.type === 'folder') {
                          openFolder(file)
                        } else {
                          setSelectedItems([file.id])
                        }
                      }}
                      onDoubleClick={() => file.type === 'folder' && openFolder(file)}
                      className={`flex flex-col items-center gap-2 p-3 rounded-xl cursor-pointer transition-colors ${
                        isSelected ? 'ring-2 ring-indigo-500' : ''
                      }`}
                      style={{ 
                        background: isSelected 
                          ? (theme === 'dark' ? 'rgba(99, 102, 241, 0.2)' : 'rgba(99, 102, 241, 0.1)')
                          : 'transparent',
                      }}
                    >
                      <div 
                        className="w-14 h-14 rounded-xl flex items-center justify-center relative"
                        style={{ background: `${info.color}20` }}
                      >
                        <info.icon className="w-7 h-7" style={{ color: info.color }} />
                        {file.starred && (
                          <Star className="w-3 h-3 absolute -top-1 -right-1 text-yellow-400 fill-yellow-400" />
                        )}
                      </div>
                      <div className="text-center w-full">
                        {renamingItem === file.id ? (
                          <input
                            type="text"
                            value={newName}
                            onChange={(e) => setNewName(e.target.value)}
                            onBlur={finishRename}
                            onKeyDown={(e) => e.key === 'Enter' && finishRename()}
                            className="w-full text-center text-xs bg-white/10 rounded px-1 outline-none"
                            style={{ color: theme === 'dark' ? 'white' : 'black' }}
                            autoFocus
                          />
                        ) : (
                          <p 
                            className="text-xs truncate"
                            style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.9)' : 'rgba(0, 0, 0, 0.8)' }}
                          >
                            {file.name}
                          </p>
                        )}
                        {file.type === 'file' && (
                          <p className="text-xs" style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.4)' : 'rgba(0, 0, 0, 0.4)' }}>
                            {formatSize(file.size || 0)}
                          </p>
                        )}
                      </div>
                    </motion.div>
                  )
                })}
              </div>
            ) : (
              <div className="space-y-1">
                {/* List Header */}
                <div 
                  className="grid grid-cols-12 gap-4 px-3 py-2 text-xs font-medium rounded-lg"
                  style={{ 
                    color: theme === 'dark' ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.5)',
                    background: theme === 'dark' ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)',
                  }}
                >
                  <div className="col-span-6 flex items-center gap-2">
                    <button onClick={() => setSortBy('name')}>Name {sortBy === 'name' && '↓'}</button>
                  </div>
                  <div className="col-span-2">
                    <button onClick={() => setSortBy('modified')}>Modified {sortBy === 'modified' && '↓'}</button>
                  </div>
                  <div className="col-span-2">
                    <button onClick={() => setSortBy('size')}>Size {sortBy === 'size' && '↓'}</button>
                  </div>
                  <div className="col-span-2">Type</div>
                </div>
                
                {/* List Items */}
                {displayFiles.map((file) => {
                  const info = getFileTypeInfo(file)
                  const isSelected = selectedItems.includes(file.id)
                  
                  return (
                    <motion.div
                      key={file.id}
                      whileHover={{ backgroundColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)' }}
                      onClick={(e) => {
                        if (e.ctrlKey || e.metaKey) {
                          setSelectedItems(prev => 
                            isSelected ? prev.filter(id => id !== file.id) : [...prev, file.id]
                          )
                        } else if (file.type === 'folder') {
                          openFolder(file)
                        } else {
                          setSelectedItems([file.id])
                        }
                      }}
                      onDoubleClick={() => file.type === 'folder' && openFolder(file)}
                      className={`grid grid-cols-12 gap-4 px-3 py-2 rounded-lg cursor-pointer items-center ${
                        isSelected ? 'ring-1 ring-indigo-500' : ''
                      }`}
                      style={{ 
                        background: isSelected 
                          ? (theme === 'dark' ? 'rgba(99, 102, 241, 0.2)' : 'rgba(99, 102, 241, 0.1)')
                          : 'transparent',
                      }}
                    >
                      <div className="col-span-6 flex items-center gap-3 min-w-0">
                        <div 
                          className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                          style={{ background: `${info.color}20` }}
                        >
                          <info.icon className="w-4 h-4" style={{ color: info.color }} />
                        </div>
                        <span 
                          className="text-sm truncate"
                          style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.9)' : 'rgba(0, 0, 0, 0.8)' }}
                        >
                          {file.name}
                        </span>
                        {file.starred && (
                          <Star className="w-3 h-3 text-yellow-400 fill-yellow-400 shrink-0" />
                        )}
                      </div>
                      <div className="col-span-2 text-xs" style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.5)' }}>
                        {formatDate(file.modified)}
                      </div>
                      <div className="col-span-2 text-xs" style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.5)' }}>
                        {file.type === 'folder' ? (
                          <span>{file.children?.length || 0} items</span>
                        ) : (
                          formatSize(file.size || 0)
                        )}
                      </div>
                      <div className="col-span-2 text-xs" style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.5)' }}>
                        {info.category}
                      </div>
                    </motion.div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Details Panel */}
          {showDetails && selectedItems.length === 1 && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 240, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              className="border-l shrink-0 overflow-hidden"
              style={{ 
                borderColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)',
                background: theme === 'dark' ? 'rgba(0, 0, 0, 0.2)' : '#FFFFFF',
              }}
            >
              {(() => {
                const file = displayFiles.find(f => f.id === selectedItems[0])
                if (!file) return null
                
                const info = getFileTypeInfo(file)
                
                return (
                  <div className="p-4">
                    <div className="flex items-center justify-between mb-4">
                      <span 
                        className="text-xs font-medium uppercase"
                        style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.5)' }}
                      >
                        Details
                      </span>
                      <button onClick={() => setSelectedItems([])}>
                        <X className="w-4 h-4" style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.5)' }} />
                      </button>
                    </div>
                    
                    {/* Preview */}
                    <div 
                      className="w-full aspect-square rounded-xl flex items-center justify-center mb-4"
                      style={{ background: `${info.color}15` }}
                    >
                      <info.icon className="w-16 h-16" style={{ color: info.color }} />
                    </div>
                    
                    {/* Name */}
                    <p 
                      className="font-medium text-center mb-4 truncate"
                      style={{ color: theme === 'dark' ? 'white' : 'black' }}
                    >
                      {file.name}
                    </p>
                    
                    {/* Properties */}
                    <div className="space-y-3">
                      <div className="flex justify-between text-sm">
                        <span style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.5)' }}>Type</span>
                        <span style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.8)' : 'rgba(0, 0, 0, 0.7)' }}>{info.category}</span>
                      </div>
                      {file.type === 'file' && (
                        <div className="flex justify-between text-sm">
                          <span style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.5)' }}>Size</span>
                          <span style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.8)' : 'rgba(0, 0, 0, 0.7)' }}>{formatSize(file.size || 0)}</span>
                        </div>
                      )}
                      <div className="flex justify-between text-sm">
                        <span style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.5)' }}>Modified</span>
                        <span className="text-right" style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.8)' : 'rgba(0, 0, 0, 0.7)' }}>
                          {formatDate(file.modified)}
                        </span>
                      </div>
                      {file.extension && (
                        <div className="flex justify-between text-sm">
                          <span style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.5)' }}>Extension</span>
                          <span style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.8)' : 'rgba(0, 0, 0, 0.7)' }}>.{file.extension}</span>
                        </div>
                      )}
                    </div>
                    
                    {/* Actions */}
                    <div className="mt-6 space-y-2">
                      <button
                        className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm"
                        style={{ 
                          background: theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
                          color: theme === 'dark' ? 'rgba(255, 255, 255, 0.8)' : 'rgba(0, 0, 0, 0.7)',
                        }}
                      >
                        <Share2 className="w-4 h-4" />
                        Share
                      </button>
                      <button
                        className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm"
                        style={{ 
                          background: theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
                          color: theme === 'dark' ? 'rgba(255, 255, 255, 0.8)' : 'rgba(0, 0, 0, 0.7)',
                        }}
                        onClick={() => toggleStar(file, {} as React.MouseEvent)}
                      >
                        <Star className={`w-4 h-4 ${file.starred ? 'fill-yellow-400 text-yellow-400' : ''}`} />
                        {file.starred ? 'Unstar' : 'Star'}
                      </button>
                    </div>
                  </div>
                )
              })()}
            </motion.div>
          )}
        </div>

        {/* Status Bar */}
        <div 
          className="flex items-center justify-between px-4 py-1.5 text-xs border-t shrink-0"
          style={{ 
            borderColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)',
            color: theme === 'dark' ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.5)',
            background: theme === 'dark' ? 'rgba(0, 0, 0, 0.2)' : '#FFFFFF',
          }}
        >
          <div className="flex items-center gap-4">
            <span>{displayFiles.length} items</span>
            {selectedItems.length > 0 && (
              <span style={{ color: '#6366F1' }}>{selectedItems.length} selected</span>
            )}
          </div>
          <div className="flex items-center gap-4">
            {displayFiles.some(f => f.type === 'folder') && (
              <span>{displayFiles.filter(f => f.type === 'folder').length} folders</span>
            )}
            {displayFiles.some(f => f.type === 'file') && (
              <span>{displayFiles.filter(f => f.type === 'file').length} files</span>
            )}
          </div>
        </div>
      </div>

      {/* Create File Dialog */}
      <CreateFileDialog
        isOpen={showCreateDialog}
        onClose={() => setShowCreateDialog(false)}
        onCreateFile={handleCreateFile}
        onCreateFolder={handleCreateFolder}
      />
    </div>
  )
}
