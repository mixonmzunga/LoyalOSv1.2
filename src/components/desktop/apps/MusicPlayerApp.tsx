'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useDesktopStore } from '@/store/desktop-store'
import { 
  saveMusicFolder, 
  loadMusicFolders, 
  removeMusicFolder, 
  checkMusicPermission, 
  requestMusicPermission,
  readAudioFilesFromFolder,
  isAudioFile,
  AudioFile,
  StoredMusicFolder
} from '@/lib/music-folder-storage'
import { 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward, 
  Volume2, 
  VolumeX,
  Volume1,
  Repeat,
  Repeat1,
  Shuffle,
  Heart,
  Music,
  Search,
  ListOrdered,
  Clock,
  Home,
  Library,
  List,
  ChevronLeft,
  ChevronRight,
  FolderOpen,
  Trash2,
  FolderPlus
} from 'lucide-react'

interface Track {
  id: string
  title: string
  artist: string
  album: string
  duration: number
  cover: string
  liked: boolean
  isLocal?: boolean
  audioFile?: AudioFile
  url?: string
}

interface MusicFolder {
  id: string
  name: string
  handle: FileSystemDirectoryHandle
  trackCount: number
}

// Fallback sample tracks when no local music is added
const sampleTracks: Track[] = [
  { id: '1', title: 'Midnight Dreams', artist: 'Luna Wave', album: 'Nocturnal', duration: 225, cover: '#667eea', liked: true },
  { id: '2', title: 'Ocean Breeze', artist: 'Coastal', album: 'Seaside', duration: 252, cover: '#11998e', liked: false },
  { id: '3', title: 'City Lights', artist: 'Urban Soul', album: 'Metropolitan', duration: 238, cover: '#f093fb', liked: true },
  { id: '4', title: 'Starlight', artist: 'Cosmos', album: 'Infinity', duration: 323, cover: '#4facfe', liked: false },
  { id: '5', title: 'Autumn Leaves', artist: 'Forest', album: 'Seasons', duration: 245, cover: '#fa709a', liked: false },
  { id: '6', title: 'Electric Dreams', artist: 'Synthwave', album: 'Retro Future', duration: 198, cover: '#f5576c', liked: true },
  { id: '7', title: 'Mountain High', artist: 'Alpine', album: 'Peaks', duration: 287, cover: '#38ef7d', liked: false },
  { id: '8', title: 'Neon Nights', artist: 'Cyber', album: 'Digital', duration: 213, cover: '#8B5CF6', liked: false },
  { id: '9', title: 'Summer Vibes', artist: 'Tropical', album: 'Paradise', duration: 256, cover: '#F59E0B', liked: true },
  { id: '10', title: 'Rain Drops', artist: 'Ambient', album: 'Calm', duration: 312, cover: '#3B82F6', liked: false },
]

const formatTime = (seconds: number): string => {
  if (!seconds || isNaN(seconds)) return '0:00'
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
}

// Extract title from filename
const extractTitle = (filename: string): string => {
  const name = filename.replace(/\.[^/.]+$/, '')
  const parts = name.split(' - ')
  if (parts.length >= 2) {
    return parts.slice(1).join(' - ').trim()
  }
  return name.trim()
}

// Extract artist from filename
const extractArtist = (filename: string): string => {
  const name = filename.replace(/\.[^/.]+$/, '')
  const parts = name.split(' - ')
  if (parts.length >= 2) {
    return parts[0].trim()
  }
  return 'Unknown Artist'
}

// Generate a color based on filename
const generateColor = (filename: string): string => {
  const colors = ['#667eea', '#11998e', '#f093fb', '#4facfe', '#fa709a', '#f5576c', '#38ef7d', '#8B5CF6', '#F59E0B', '#3B82F6']
  let hash = 0
  for (let i = 0; i < filename.length; i++) {
    hash = filename.charCodeAt(i) + ((hash << 5) - hash)
  }
  return colors[Math.abs(hash) % colors.length]
}

type RepeatMode = 'off' | 'all' | 'one'

export function MusicPlayerApp() {
  const { theme } = useDesktopStore()
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [tracks, setTracks] = useState<Track[]>(sampleTracks)
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(75)
  const [isMuted, setIsMuted] = useState(false)
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('off')
  const [isShuffled, setIsShuffled] = useState(false)
  const [shuffledQueue, setShuffledQueue] = useState<Track[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [activeTab, setActiveTab] = useState<'home' | 'search' | 'library'>('home')
  
  // Local music folders
  const [musicFolders, setMusicFolders] = useState<MusicFolder[]>([])
  const [isLoading, setIsLoading] = useState(false)
  
  // Check if File System Access API is supported
  const isFileSystemAccessSupported = typeof window !== 'undefined' && 'showDirectoryPicker' in window

  const isDark = theme === 'dark'

  // Theme colors
  const colors = {
    bg: isDark ? '#0D0D14' : '#FFFFFF',
    bgSecondary: isDark ? '#16161E' : '#F8F8F8',
    bgTertiary: isDark ? '#1E1E28' : '#F0F0F0',
    text: isDark ? '#FFFFFF' : '#1A1A1A',
    textSecondary: isDark ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.7)',
    textMuted: isDark ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)',
    border: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)',
    accent: isDark ? '#f97316' : '#ea580c',
  }

  // Get current queue based on shuffle state
  const currentQueue = isShuffled ? shuffledQueue : tracks

  // Load persisted music folders on mount
  useEffect(() => {
    const loadFolders = async () => {
      try {
        const storedFolders = await loadMusicFolders()
        if (storedFolders.length > 0) {
          const folders: MusicFolder[] = await Promise.all(
            storedFolders.map(async (sf) => ({
              id: sf.id,
              name: sf.name,
              handle: sf.handle,
              trackCount: await countAudioFiles(sf.handle)
            }))
          )
          setMusicFolders(folders)
        }
      } catch (err) {
        console.error('Error loading music folders:', err)
      }
    }
    
    if (isFileSystemAccessSupported) {
      loadFolders()
    }
  }, [isFileSystemAccessSupported])

  // Count audio files in a folder
  const countAudioFiles = async (handle: FileSystemDirectoryHandle): Promise<number> => {
    let count = 0
    try {
      for await (const entry of handle.values()) {
        if (entry.kind === 'file' && isAudioFile(entry.name)) {
          count++
        }
      }
    } catch (err) {
      console.error('Error counting files:', err)
    }
    return count
  }

  // Add a music folder
  const addMusicFolder = async () => {
    if (!isFileSystemAccessSupported) {
      alert('File System Access API is not supported in your browser. Please use Chrome or Edge.')
      return
    }

    try {
      // @ts-ignore
      const handle = await window.showDirectoryPicker({ mode: 'read' })
      const storedFolder = await saveMusicFolder(handle)
      
      const trackCount = await countAudioFiles(handle)
      
      const newFolder: MusicFolder = {
        id: storedFolder.id,
        name: handle.name,
        handle,
        trackCount
      }
      
      setMusicFolders(prev => [...prev, newFolder])
    } catch (err) {
      console.log('Folder picker cancelled or error:', err)
    }
  }

  // Remove a music folder
  const removeFolder = async (folderId: string) => {
    try {
      await removeMusicFolder(folderId)
      setMusicFolders(prev => prev.filter(f => f.id !== folderId))
    } catch (err) {
      console.error('Error removing folder:', err)
    }
  }

  // Load songs from a folder
  const loadSongsFromFolder = async (folder: MusicFolder) => {
    setIsLoading(true)
    try {
      const hasPermission = await checkMusicPermission(folder.handle)
      if (!hasPermission) {
        const granted = await requestMusicPermission(folder.handle)
        if (!granted) {
          alert('Permission denied. Cannot access this folder.')
          setIsLoading(false)
          return
        }
      }

      const audioFiles = await readAudioFilesFromFolder(folder.handle)
      
      const newTracks: Track[] = audioFiles.map(file => ({
        id: file.id,
        title: extractTitle(file.name),
        artist: extractArtist(file.name),
        album: folder.name,
        duration: 0,
        cover: generateColor(file.name),
        liked: false,
        isLocal: true,
        audioFile: file,
        url: URL.createObjectURL(file.file)
      }))

      if (newTracks.length > 0) {
        setTracks(prev => [...prev, ...newTracks])
        
        // Auto-play first new track if nothing is playing
        if (!currentTrack) {
          const newIdx = tracks.length
          playTrackAtIndex(newTracks[0], newIdx)
        }
      } else {
        alert('No audio files found in this folder.')
      }
    } catch (err) {
      console.error('Error loading songs:', err)
      alert('Error loading songs from folder.')
    }
    setIsLoading(false)
  }

  // Play a specific track by index
  const playTrackAtIndex = useCallback((track: Track, index: number) => {
    setCurrentTrack(track)
    setCurrentIndex(index)
    setCurrentTime(0)
    
    if (audioRef.current) {
      if (track.isLocal && track.url) {
        audioRef.current.src = track.url
        audioRef.current.load()
        audioRef.current.play().catch(console.error)
      }
      setIsPlaying(true)
    }
  }, [])

  // Initialize audio element
  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio()
      audioRef.current.volume = volume / 100
    }

    const audio = audioRef.current

    const handleTimeUpdate = () => setCurrentTime(audio.currentTime)
    const handleDurationChange = () => setDuration(audio.duration)
    const handlePlay = () => setIsPlaying(true)
    const handlePause = () => setIsPlaying(false)

    audio.addEventListener('timeupdate', handleTimeUpdate)
    audio.addEventListener('durationchange', handleDurationChange)
    audio.addEventListener('play', handlePlay)
    audio.addEventListener('pause', handlePause)

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate)
      audio.removeEventListener('durationchange', handleDurationChange)
      audio.removeEventListener('play', handlePlay)
      audio.removeEventListener('pause', handlePause)
    }
  }, [])

  // Handle track ended - go to next track
  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    const handleEnded = () => {
      // Repeat one: replay current track
      if (repeatMode === 'one') {
        audio.currentTime = 0
        audio.play().catch(console.error)
        return
      }
      
      // Otherwise go to next track
      const nextIndex = currentIndex + 1
      
      if (nextIndex < currentQueue.length) {
        // Has more tracks
        playTrackAtIndex(currentQueue[nextIndex], nextIndex)
      } else if (repeatMode === 'all') {
        // Repeat all: go back to first track
        playTrackAtIndex(currentQueue[0], 0)
      } else {
        // No repeat: stop playback
        setIsPlaying(false)
      }
    }

    audio.addEventListener('ended', handleEnded)
    return () => audio.removeEventListener('ended', handleEnded)
  }, [currentIndex, currentQueue, repeatMode, playTrackAtIndex])

  // Handle volume changes
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume / 100
    }
  }, [volume, isMuted])

  const togglePlay = useCallback(() => {
    if (!audioRef.current || !currentTrack?.isLocal) {
      setIsPlaying(!isPlaying)
      return
    }

    if (isPlaying) {
      audioRef.current.pause()
    } else {
      audioRef.current.play().catch(console.error)
    }
  }, [isPlaying, currentTrack])

  const handleNext = useCallback(() => {
    if (repeatMode === 'one') {
      // Repeat one: just restart current track
      if (audioRef.current && currentTrack?.isLocal) {
        audioRef.current.currentTime = 0
        audioRef.current.play().catch(console.error)
      }
      setCurrentTime(0)
      return
    }

    const nextIndex = currentIndex + 1
    
    if (nextIndex < currentQueue.length) {
      playTrackAtIndex(currentQueue[nextIndex], nextIndex)
    } else if (repeatMode === 'all') {
      // Repeat all: go back to first
      playTrackAtIndex(currentQueue[0], 0)
    } else {
      // No more tracks and no repeat
      setIsPlaying(false)
    }
  }, [currentIndex, currentQueue, repeatMode, playTrackAtIndex, currentTrack])

  const handlePrev = useCallback(() => {
    // If more than 3 seconds in, restart current track
    if (currentTime > 3) {
      setCurrentTime(0)
      if (audioRef.current && currentTrack?.isLocal) {
        audioRef.current.currentTime = 0
      }
      return
    }

    const prevIndex = currentIndex - 1
    if (prevIndex >= 0) {
      playTrackAtIndex(currentQueue[prevIndex], prevIndex)
    } else if (repeatMode === 'all') {
      // Repeat all: go to last track
      playTrackAtIndex(currentQueue[currentQueue.length - 1], currentQueue.length - 1)
    }
  }, [currentIndex, currentQueue, currentTime, repeatMode, playTrackAtIndex, currentTrack])

  const toggleRepeat = useCallback(() => {
    const modes: RepeatMode[] = ['off', 'all', 'one']
    const currentModeIndex = modes.indexOf(repeatMode)
    setRepeatMode(modes[(currentModeIndex + 1) % modes.length])
  }, [repeatMode])

  const toggleShuffle = useCallback(() => {
    if (!isShuffled) {
      // Create shuffled queue
      const shuffled = [...tracks].sort(() => Math.random() - 0.5)
      setShuffledQueue(shuffled)
      
      // Find current track in shuffled queue
      if (currentTrack) {
        const newIdx = shuffled.findIndex(t => t.id === currentTrack.id)
        setCurrentIndex(newIdx >= 0 ? newIdx : 0)
      }
    } else {
      // Restore original queue
      if (currentTrack) {
        const originalIdx = tracks.findIndex(t => t.id === currentTrack.id)
        setCurrentIndex(originalIdx >= 0 ? originalIdx : 0)
      }
    }
    setIsShuffled(!isShuffled)
  }, [isShuffled, tracks, currentTrack])

  const toggleLike = useCallback(() => {
    if (!currentTrack) return
    setTracks(prev => prev.map(t => 
      t.id === currentTrack.id ? { ...t, liked: !t.liked } : t
    ))
    setCurrentTrack(prev => prev ? { ...prev, liked: !prev.liked } : null)
    setShuffledQueue(prev => prev.map(t => 
      t.id === currentTrack.id ? { ...t, liked: !t.liked } : t
    ))
  }, [currentTrack])

  const playTrack = (track: Track, index: number) => {
    playTrackAtIndex(track, index)
  }

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const percent = (e.clientX - rect.left) / rect.width
    const trackDuration = currentTrack?.isLocal ? duration : (currentTrack?.duration || 0)
    const newTime = percent * trackDuration
    setCurrentTime(newTime)
    if (audioRef.current && currentTrack?.isLocal) {
      audioRef.current.currentTime = newTime
    }
  }

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseInt(e.target.value)
    setVolume(newVolume)
    if (newVolume > 0) {
      setIsMuted(false)
    }
  }

  // Simulate playback for sample tracks (non-local)
  useEffect(() => {
    if (currentTrack && !currentTrack.isLocal) {
      let interval: NodeJS.Timeout
      if (isPlaying && currentTime < currentTrack.duration) {
        interval = setInterval(() => {
          setCurrentTime(prev => {
            if (prev >= currentTrack.duration - 1) {
              // Simulate track end
              if (repeatMode === 'one') {
                return 0
              }
              handleNext()
              return 0
            }
            return prev + 1
          })
        }, 1000)
      }
      return () => clearInterval(interval)
    }
  }, [isPlaying, currentTime, currentTrack, repeatMode, handleNext])

  const filteredTracks = tracks.filter(track => 
    track.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    track.artist.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const localTracks = tracks.filter(t => t.isLocal)
  const displayDuration = currentTrack?.isLocal ? duration : (currentTrack?.duration || 0)

  // Get volume icon
  const VolumeIcon = isMuted || volume === 0 ? VolumeX : volume < 50 ? Volume1 : Volume2

  return (
    <div className="flex flex-col h-full" style={{ background: colors.bg }}>
      {/* Hidden audio element */}
      <audio ref={audioRef} preload="metadata" />
      
      {/* Main Content Area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <div className="w-56 flex flex-col shrink-0" style={{ background: colors.bgSecondary }}>
          {/* Logo */}
          <div className="p-5">
            <div className="flex items-center gap-2">
              <div 
                className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{ background: `linear-gradient(135deg, #f97316 0%, #ea580c 100%)` }}
              >
                <Music className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-lg" style={{ color: colors.text }}>LoyalMusic</span>
            </div>
          </div>

          {/* Navigation */}
          <nav className="px-3">
            {[
              { id: 'home', icon: Home, label: 'Home' },
              { id: 'search', icon: Search, label: 'Search' },
              { id: 'library', icon: Library, label: 'Your Library' },
            ].map((item) => (
              <motion.button
                key={item.id}
                whileHover={{ backgroundColor: colors.bgTertiary }}
                onClick={() => setActiveTab(item.id as typeof activeTab)}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg mb-1"
                style={{ 
                  background: activeTab === item.id ? colors.bgTertiary : 'transparent',
                  color: activeTab === item.id ? colors.text : colors.textMuted,
                }}
              >
                <item.icon className="w-5 h-5" />
                <span className="font-medium text-sm">{item.label}</span>
              </motion.button>
            ))}
          </nav>

          {/* Add Folder Button */}
          {isFileSystemAccessSupported && (
            <div className="px-3 mt-4">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={addMusicFolder}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-medium text-sm"
                style={{ 
                  background: `linear-gradient(135deg, #10B981 0%, #059669 100%)`,
                  color: 'white',
                }}
              >
                <FolderPlus className="w-4 h-4" />
                Add Music Folder
              </motion.button>
            </div>
          )}

          {/* Music Folders */}
          {musicFolders.length > 0 && (
            <div className="mt-4 px-3">
              <div className="flex items-center justify-between px-3 mb-2">
                <span className="text-xs font-medium uppercase tracking-wider" style={{ color: colors.textMuted }}>
                  Your Folders
                </span>
              </div>
              {musicFolders.map((folder) => (
                <motion.div
                  key={folder.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg group"
                  style={{ background: 'transparent' }}
                >
                  <motion.button
                    whileHover={{ backgroundColor: colors.bgTertiary }}
                    onClick={() => loadSongsFromFolder(folder)}
                    className="flex-1 flex items-center gap-3 min-w-0"
                  >
                    <div 
                      className="w-8 h-8 rounded flex items-center justify-center shrink-0"
                      style={{ background: `${colors.accent}20` }}
                    >
                      <FolderOpen className="w-4 h-4" style={{ color: colors.accent }} />
                    </div>
                    <div className="min-w-0 text-left">
                      <p className="text-sm truncate" style={{ color: colors.textSecondary }}>{folder.name}</p>
                      <p className="text-xs" style={{ color: colors.textMuted }}>{folder.trackCount} songs</p>
                    </div>
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => removeFolder(folder.id)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity p-1"
                    style={{ color: '#EF4444' }}
                  >
                    <Trash2 className="w-4 h-4" />
                  </motion.button>
                </motion.div>
              ))}
            </div>
          )}

          {/* Local Songs */}
          {localTracks.length > 0 && (
            <div className="mt-4 px-3">
              <div className="flex items-center justify-between px-3 mb-2">
                <span className="text-xs font-medium uppercase tracking-wider" style={{ color: colors.textMuted }}>
                  Local Songs ({localTracks.length})
                </span>
              </div>
            </div>
          )}

          {/* Info if no folders */}
          {!isFileSystemAccessSupported && (
            <div className="px-4 mt-4">
              <div 
                className="p-3 rounded-lg text-xs"
                style={{ 
                  background: `${colors.accent}15`,
                  color: colors.textSecondary 
                }}
              >
                File System Access API is not supported in your browser. Use Chrome or Edge to add local music.
              </div>
            </div>
          )}
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between p-4 shrink-0">
            <div className="flex items-center gap-2">
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                className="w-8 h-8 rounded-full flex items-center justify-center"
                style={{ background: colors.bgTertiary, color: colors.textSecondary }}
              >
                <ChevronLeft className="w-5 h-5" />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                className="w-8 h-8 rounded-full flex items-center justify-center"
                style={{ background: colors.bgTertiary, color: colors.textSecondary }}
              >
                <ChevronRight className="w-5 h-5" />
              </motion.button>
            </div>

            {/* Search */}
            <div 
              className="flex items-center gap-2 px-4 py-2 rounded-full w-64"
              style={{ background: colors.bgTertiary }}
            >
              <Search className="w-4 h-4" style={{ color: colors.textMuted }} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search songs..."
                className="flex-1 bg-transparent outline-none text-sm"
                style={{ color: colors.text }}
              />
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto px-6 pb-4">
            {/* Loading indicator */}
            {isLoading && (
              <div className="flex items-center justify-center py-8">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  className="w-8 h-8 border-2 border-t-transparent rounded-full"
                  style={{ borderColor: colors.accent, borderTopColor: 'transparent' }}
                />
                <span className="ml-3" style={{ color: colors.textSecondary }}>Loading songs...</span>
              </div>
            )}

            {/* Featured Section - Now Playing Album */}
            {currentTrack && (
              <div 
                className="rounded-2xl p-6 mb-6 relative overflow-hidden"
                style={{ 
                  background: `linear-gradient(135deg, ${currentTrack.cover}40 0%, ${currentTrack.cover}10 100%)`,
                }}
              >
                <div className="flex items-center gap-6 relative z-10">
                  {/* Album Art */}
                  <motion.div
                    animate={isPlaying ? { rotate: 360 } : { rotate: 0 }}
                    transition={isPlaying ? { duration: 20, repeat: Infinity, ease: 'linear' } : { duration: 0 }}
                    className="w-40 h-40 rounded-2xl flex items-center justify-center shrink-0 shadow-2xl"
                    style={{ 
                      background: `linear-gradient(135deg, ${currentTrack.cover} 0%, ${currentTrack.cover}80 100%)`,
                      boxShadow: `0 20px 40px ${currentTrack.cover}40`,
                    }}
                  >
                    <Music className="w-16 h-16 text-white/80" />
                  </motion.div>

                  {/* Info */}
                  <div className="flex-1">
                    <p className="text-xs font-medium uppercase tracking-wider mb-2" style={{ color: colors.textSecondary }}>
                      {currentTrack.isLocal ? 'LOCAL FILE' : 'NOW PLAYING'}
                    </p>
                    <h2 className="text-3xl font-bold mb-2" style={{ color: colors.text }}>
                      {currentTrack.title}
                    </h2>
                    <p className="text-lg mb-4" style={{ color: colors.textSecondary }}>
                      {currentTrack.artist}
                    </p>
                    <div className="flex items-center gap-3">
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={togglePlay}
                        className="px-6 py-3 rounded-full flex items-center gap-2 font-medium"
                        style={{ 
                          background: colors.accent,
                          color: 'white',
                        }}
                      >
                        {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                        {isPlaying ? 'Pause' : 'Play'}
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={toggleLike}
                        className="w-10 h-10 rounded-full flex items-center justify-center"
                        style={{ background: colors.bgTertiary }}
                      >
                        <Heart 
                          className="w-5 h-5" 
                          style={{ 
                            color: currentTrack.liked ? '#EF4444' : colors.textMuted,
                            fill: currentTrack.liked ? '#EF4444' : 'transparent',
                          }}
                        />
                      </motion.button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Empty State */}
            {tracks.length === 0 && !isLoading && (
              <div className="flex flex-col items-center justify-center py-16">
                <FolderOpen className="w-16 h-16 mb-4" style={{ color: colors.textMuted }} />
                <p className="text-lg mb-2" style={{ color: colors.textSecondary }}>No music yet</p>
                <p className="text-sm mb-4" style={{ color: colors.textMuted }}>
                  Add a folder with your music to start listening
                </p>
                {isFileSystemAccessSupported && (
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={addMusicFolder}
                    className="flex items-center gap-2 px-6 py-3 rounded-full font-medium"
                    style={{ 
                      background: `linear-gradient(135deg, #10B981 0%, #059669 100%)`,
                      color: 'white',
                    }}
                  >
                    <FolderPlus className="w-5 h-5" />
                    Add Music Folder
                  </motion.button>
                )}
              </div>
            )}

            {/* Track List */}
            {filteredTracks.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold mb-4" style={{ color: colors.text }}>
                  {localTracks.length > 0 ? `All Songs (${filteredTracks.length})` : 'Demo Tracks'}
                </h3>
                
                {/* Table Header */}
                <div 
                  className="grid grid-cols-12 gap-4 px-4 py-2 text-xs font-medium uppercase tracking-wider"
                  style={{ color: colors.textMuted }}
                >
                  <div className="col-span-1">#</div>
                  <div className="col-span-5">Title</div>
                  <div className="col-span-3">Album</div>
                  <div className="col-span-2 flex items-center justify-end">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div className="col-span-1"></div>
                </div>

                {/* Tracks */}
                <div className="space-y-1">
                  {filteredTracks.map((track, index) => {
                    const isCurrentTrack = track.id === currentTrack?.id
                    
                    return (
                      <motion.button
                        key={track.id}
                        whileHover={{ backgroundColor: colors.bgTertiary }}
                        onClick={() => playTrack(track, tracks.findIndex(t => t.id === track.id))}
                        className="w-full grid grid-cols-12 gap-4 px-4 py-3 rounded-lg items-center group"
                        style={{ 
                          background: isCurrentTrack ? colors.bgTertiary : 'transparent',
                        }}
                      >
                        {/* Number / Playing */}
                        <div className="col-span-1">
                          {isCurrentTrack && isPlaying ? (
                            <div className="flex items-end gap-0.5 h-4">
                              <motion.div
                                animate={{ height: [4, 12, 4] }}
                                transition={{ duration: 0.5, repeat: Infinity }}
                                className="w-0.5 rounded-full"
                                style={{ background: colors.accent }}
                              />
                              <motion.div
                                animate={{ height: [8, 4, 8] }}
                                transition={{ duration: 0.5, repeat: Infinity }}
                                className="w-0.5 rounded-full"
                                style={{ background: colors.accent }}
                              />
                              <motion.div
                                animate={{ height: [4, 12, 4] }}
                                transition={{ duration: 0.5, repeat: Infinity, delay: 0.2 }}
                                className="w-0.5 rounded-full"
                                style={{ background: colors.accent }}
                              />
                            </div>
                          ) : (
                            <span style={{ color: isCurrentTrack ? colors.accent : colors.textMuted }}>
                              {index + 1}
                            </span>
                          )}
                        </div>

                        {/* Title & Artist */}
                        <div className="col-span-5 flex items-center gap-3 min-w-0">
                          <div 
                            className="w-10 h-10 rounded flex items-center justify-center shrink-0"
                            style={{ background: `${track.cover}30` }}
                          >
                            <Music className="w-5 h-5" style={{ color: track.cover }} />
                          </div>
                          <div className="min-w-0">
                            <p 
                              className="font-medium truncate"
                              style={{ color: isCurrentTrack ? colors.accent : colors.text }}
                            >
                              {track.title}
                              {track.isLocal && (
                                <span className="ml-2 text-xs px-1.5 py-0.5 rounded" style={{ background: `${colors.accent}20`, color: colors.accent }}>
                                  Local
                                </span>
                              )}
                            </p>
                            <p className="text-sm truncate" style={{ color: colors.textMuted }}>
                              {track.artist}
                            </p>
                          </div>
                        </div>

                        {/* Album */}
                        <div className="col-span-3 truncate" style={{ color: colors.textSecondary }}>
                          {track.album}
                        </div>

                        {/* Duration */}
                        <div className="col-span-2 text-right" style={{ color: colors.textMuted }}>
                          {track.isLocal && track.audioFile ? formatFileSize(track.audioFile.size) : formatTime(track.duration)}
                        </div>

                        {/* Like */}
                        <div className="col-span-1 flex justify-end">
                          <Heart 
                            className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity"
                            style={{ 
                              color: track.liked ? '#EF4444' : colors.textMuted,
                              fill: track.liked ? '#EF4444' : 'transparent',
                            }}
                          />
                        </div>
                      </motion.button>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Player Bar */}
      <div 
        className="h-20 border-t flex items-center px-4 shrink-0"
        style={{ 
          background: colors.bgSecondary,
          borderColor: colors.border,
        }}
      >
        {/* Now Playing Info */}
        <div className="flex items-center gap-3 w-64 shrink-0">
          {currentTrack ? (
            <>
              <div 
                className="w-14 h-14 rounded-lg flex items-center justify-center shrink-0"
                style={{ 
                  background: `linear-gradient(135deg, ${currentTrack.cover} 0%, ${currentTrack.cover}80 100%)`,
                  boxShadow: `0 4px 15px ${currentTrack.cover}40`,
                }}
              >
                <Music className="w-6 h-6 text-white/80" />
              </div>
              <div className="min-w-0">
                <p className="font-medium truncate" style={{ color: colors.text }}>{currentTrack.title}</p>
                <p className="text-sm truncate" style={{ color: colors.textMuted }}>{currentTrack.artist}</p>
              </div>
              <motion.button
                whileHover={{ scale: 1.2 }}
                whileTap={{ scale: 0.9 }}
                onClick={toggleLike}
                className="shrink-0"
              >
                <Heart 
                  className="w-5 h-5" 
                  style={{ 
                    color: currentTrack.liked ? '#EF4444' : colors.textMuted,
                    fill: currentTrack.liked ? '#EF4444' : 'transparent',
                  }}
                />
              </motion.button>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <div 
                className="w-14 h-14 rounded-lg flex items-center justify-center shrink-0"
                style={{ background: colors.bgTertiary }}
              >
                <Music className="w-6 h-6" style={{ color: colors.textMuted }} />
              </div>
              <div>
                <p className="font-medium" style={{ color: colors.textMuted }}>No track selected</p>
                <p className="text-sm" style={{ color: colors.textMuted }}>Add a folder to start</p>
              </div>
            </div>
          )}
        </div>

        {/* Center Controls */}
        <div className="flex-1 flex flex-col items-center justify-center">
          {/* Buttons */}
          <div className="flex items-center gap-4 mb-2">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={toggleShuffle}
              title={isShuffled ? 'Shuffle: On' : 'Shuffle: Off'}
              style={{ color: isShuffled ? colors.accent : colors.textMuted }}
            >
              <Shuffle className="w-4 h-4" />
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={handlePrev}
              title="Previous"
              style={{ color: colors.text }}
            >
              <SkipBack className="w-5 h-5" fill="currentColor" />
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={togglePlay}
              title={isPlaying ? 'Pause' : 'Play'}
              className="w-10 h-10 rounded-full flex items-center justify-center"
              style={{ background: colors.text, color: colors.bg }}
            >
              {isPlaying ? (
                <Pause className="w-5 h-5" />
              ) : (
                <Play className="w-5 h-5 ml-0.5" />
              )}
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={handleNext}
              title="Next"
              style={{ color: colors.text }}
            >
              <SkipForward className="w-5 h-5" fill="currentColor" />
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={toggleRepeat}
              title={`Repeat: ${repeatMode === 'off' ? 'Off' : repeatMode === 'all' ? 'All' : 'One'}`}
              style={{ color: repeatMode !== 'off' ? colors.accent : colors.textMuted }}
            >
              {repeatMode === 'one' ? <Repeat1 className="w-4 h-4" /> : <Repeat className="w-4 h-4" />}
            </motion.button>
          </div>

          {/* Progress Bar */}
          <div className="w-full max-w-md flex items-center gap-2">
            <span className="text-xs w-10 text-right" style={{ color: colors.textMuted }}>
              {formatTime(currentTime)}
            </span>
            <div 
              className="flex-1 h-1 rounded-full cursor-pointer group"
              style={{ background: colors.bgTertiary }}
              onClick={handleSeek}
            >
              <div 
                className="h-full rounded-full relative group-hover:h-1.5 transition-all"
                style={{ 
                  background: colors.accent,
                  width: `${(currentTime / (displayDuration || 1)) * 100}%`,
                }}
              >
                <div 
                  className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ background: colors.text }}
                />
              </div>
            </div>
            <span className="text-xs w-10" style={{ color: colors.textMuted }}>
              {formatTime(displayDuration)}
            </span>
          </div>
        </div>

        {/* Volume & Other Controls */}
        <div className="flex items-center gap-3 w-64 justify-end shrink-0">
          <motion.button 
            whileHover={{ scale: 1.1 }} 
            style={{ color: colors.textMuted }}
            title="Queue"
          >
            <ListOrdered className="w-5 h-5" />
          </motion.button>
          <motion.button 
            whileHover={{ scale: 1.1 }} 
            style={{ color: colors.textMuted }}
            title="Playlist"
          >
            <List className="w-5 h-5" />
          </motion.button>
          
          {/* Volume Control */}
          <div className="flex items-center gap-2">
            <motion.button
              whileHover={{ scale: 1.1 }}
              onClick={() => setIsMuted(!isMuted)}
              title={isMuted ? 'Unmute' : 'Mute'}
              style={{ color: colors.textMuted }}
            >
              <VolumeIcon className="w-5 h-5" />
            </motion.button>
            <input
              type="range"
              min="0"
              max="100"
              value={isMuted ? 0 : volume}
              onChange={handleVolumeChange}
              className="w-20 h-1 rounded-full appearance-none cursor-pointer"
              style={{
                background: `linear-gradient(to right, ${colors.accent} ${isMuted ? 0 : volume}%, ${colors.bgTertiary} ${isMuted ? 0 : volume}%)`,
              }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
