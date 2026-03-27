'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Volume1, Maximize, Minimize,
  Film, List, Heart, PictureInPicture2, Repeat, Shuffle,
  ChevronLeft, Plus, X, FolderOpen, Clock, Folder,
  RotateCcw, RotateCw, AlertCircle, FolderPlus
} from 'lucide-react'
import { useVideoStore, VideoInfo } from '@/store/video-store'

interface Video extends VideoInfo {
  thumbnail: string
  url: string
  file: File
}

type RepeatMode = 'off' | 'all' | 'one'
type SpeedOption = 0.25 | 0.5 | 0.75 | 1 | 1.25 | 1.5 | 1.75 | 2

export function VideoApp() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const progressRef = useRef<HTMLDivElement>(null)

  // Persistent store
  const {
    pinnedFolders,
    videos: storedVideos,
    favorites,
    watchHistory: storedWatchHistory,
    lastPlayedVideoId,
    activeFolderId,
    addPinnedFolder,
    removePinnedFolder,
    setVideos,
    clearAllVideos,
    toggleFavorite,
    addToHistory,
    setLastPlayed,
    setActiveFolder,
    getFolderHandle,
  } = useVideoStore()

  // Local state for loaded video files with URLs
  const [loadedVideos, setLoadedVideos] = useState<Video[]>([])
  const [playlist, setPlaylist] = useState<Video[]>([])
  const [currentVideoIndex, setCurrentVideoIndex] = useState(-1)
  const [playing, setPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(0.8)
  const [muted, setMuted] = useState(false)
  const [prevVolume, setPrevVolume] = useState(0.8)
  const [showVolumeMenu, setShowVolumeMenu] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [showControls, setShowControls] = useState(true)
  const [showPlaylist, setShowPlaylist] = useState(true)
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('off')
  const [shuffle, setShuffle] = useState(false)
  const [speed, setSpeed] = useState<SpeedOption>(1)
  const [showSpeedMenu, setShowSpeedMenu] = useState(false)
  const [hoveredProgress, setHoveredProgress] = useState<number | null>(null)
  const [isBuffering, setIsBuffering] = useState(false)
  const [bufferProgress, setBufferProgress] = useState(0)
  const [activeTab, setActiveTab] = useState<'folders' | 'library' | 'playlist' | 'history'>('folders')
  const [isLoading, setIsLoading] = useState(false)
  const [loadingFolderId, setLoadingFolderId] = useState<string | null>(null)
  const [permissionNeededFolderId, setPermissionNeededFolderId] = useState<string | null>(null)

  const currentVideo = currentVideoIndex >= 0 ? playlist[currentVideoIndex] : null

  // Sync volume with video element
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.volume = muted ? 0 : volume
      videoRef.current.muted = muted
    }
  }, [volume, muted])

  // Generate thumbnail colors based on filename
  const generateThumbnail = (filename: string): string => {
    const colors = [
      ['#667eea', '#764ba2'],
      ['#f093fb', '#f5576c'],
      ['#4facfe', '#00f2fe'],
      ['#43e97b', '#38f9d7'],
      ['#fa709a', '#fee140'],
      ['#a8edea', '#fed6e3'],
      ['#ff9a9e', '#fecfef'],
      ['#ffecd2', '#fcb69f'],
      ['#a1c4fd', '#c2e9fb'],
      ['#d299c2', '#fef9d7'],
    ]
    let hash = 0
    for (let i = 0; i < filename.length; i++) {
      hash = filename.charCodeAt(i) + ((hash << 5) - hash)
    }
    const index = Math.abs(hash) % colors.length
    return `linear-gradient(135deg, ${colors[index][0]} 0%, ${colors[index][1]} 100%)`
  }

  // Format file size
  const formatSize = (bytes: number): string => {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
  }

  const formatTime = (seconds: number): string => {
    if (isNaN(seconds)) return '0:00'
    const hrs = Math.floor(seconds / 3600)
    const mins = Math.floor((seconds % 3600) / 60)
    const secs = Math.floor(seconds % 60)
    if (hrs > 0) {
      return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
    }
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  // Load videos from a directory handle
  const loadVideosFromHandle = async (dirHandle: FileSystemDirectoryHandle, folderId: string): Promise<Video[]> => {
    const videoExtensions = ['.mp4', '.webm', '.ogg', '.mov', '.avi', '.mkv', '.m4v', '.wmv', '.flv']
    const videoFiles: Video[] = []
    const videoInfos: VideoInfo[] = []

    for await (const entry of dirHandle.values()) {
      if (entry.kind === 'file') {
        const file = await entry.getFile()
        const ext = '.' + file.name.split('.').pop()?.toLowerCase()
        
        if (videoExtensions.includes(ext)) {
          const url = URL.createObjectURL(file)
          const videoId = `local-${folderId}-${file.name}-${file.size}-${file.lastModified}`
          
          videoFiles.push({
            id: videoId,
            title: file.name.replace(/\.[^/.]+$/, ''),
            size: file.size,
            lastModified: file.lastModified,
            type: file.type,
            folderId: folderId,
            thumbnail: generateThumbnail(file.name),
            url: url,
            file: file,
          })
          
          videoInfos.push({
            id: videoId,
            title: file.name.replace(/\.[^/.]+$/, ''),
            size: file.size,
            lastModified: file.lastModified,
            type: file.type,
            folderId: folderId,
          })
        }
      }
    }

    // Sort by name
    videoFiles.sort((a, b) => a.title.localeCompare(b.title))
    videoInfos.sort((a, b) => a.title.localeCompare(b.title))
    
    // Save to store
    setVideos(videoInfos, folderId)
    
    return videoFiles
  }

  // Load all stored folders on mount
  useEffect(() => {
    const loadStoredFolders = async () => {
      if (pinnedFolders.length === 0) return
      
      const allVideos: Video[] = []
      
      for (const folder of pinnedFolders) {
        try {
          const handle = await getFolderHandle(folder.id)
          if (handle) {
            const permission = await handle.queryPermission({ mode: 'read' })
            
            if (permission === 'granted') {
              const videos = await loadVideosFromHandle(handle, folder.id)
              allVideos.push(...videos)
            }
          }
        } catch (err) {
          console.error(`Error loading folder ${folder.name}:`, err)
        }
      }
      
      setLoadedVideos(allVideos)
      setPlaylist(allVideos)
    }
    
    loadStoredFolders()
  }, [])

  // Core control functions
  const togglePlay = useCallback(() => {
    setPlaying(p => !p)
  }, [])

  const seekRelative = useCallback((seconds: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime = Math.max(0, Math.min(duration, videoRef.current.currentTime + seconds))
    }
  }, [duration])

  const toggleFullscreen = useCallback(async () => {
    if (!containerRef.current) return

    try {
      if (!document.fullscreenElement) {
        await containerRef.current.requestFullscreen()
        setIsFullscreen(true)
      } else {
        await document.exitFullscreen()
        setIsFullscreen(false)
      }
    } catch (err) {
      console.log('Fullscreen error:', err)
    }
  }, [])

  const playNext = useCallback(() => {
    if (playlist.length === 0) return

    let nextIndex: number
    if (shuffle) {
      nextIndex = Math.floor(Math.random() * playlist.length)
    } else if (repeatMode === 'one') {
      nextIndex = currentVideoIndex
    } else if (currentVideoIndex < playlist.length - 1) {
      nextIndex = currentVideoIndex + 1
    } else if (repeatMode === 'all') {
      nextIndex = 0
    } else {
      return
    }
    setCurrentVideoIndex(nextIndex)
    setPlaying(true)
  }, [playlist.length, shuffle, repeatMode, currentVideoIndex])

  const playPrevious = useCallback(() => {
    if (playlist.length === 0) return

    if (currentTime > 3) {
      if (videoRef.current) {
        videoRef.current.currentTime = 0
      }
    } else if (currentVideoIndex > 0) {
      setCurrentVideoIndex(currentVideoIndex - 1)
      setPlaying(true)
    }
  }, [playlist.length, currentTime, currentVideoIndex])

  // Auto-hide controls
  useEffect(() => {
    let timeout: NodeJS.Timeout
    if (playing && showControls && !showSpeedMenu) {
      timeout = setTimeout(() => setShowControls(false), 3000)
    }
    return () => clearTimeout(timeout)
  }, [playing, showControls, showSpeedMenu])

  // Handle video change - reset progress and auto-play
  useEffect(() => {
    if (currentVideo) {
      setProgress(0)
      setCurrentTime(0)
      setDuration(0)
      setBufferProgress(0)
      setLastPlayed(currentVideo.id)
    }
  }, [currentVideo?.id, setLastPlayed])

  // Handle play/pause state changes
  useEffect(() => {
    if (videoRef.current && currentVideo) {
      if (playing) {
        videoRef.current.play().catch(err => {
          console.log('Play error:', err)
        })
      } else {
        videoRef.current.pause()
      }
    }
  }, [playing, currentVideo?.id])

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!currentVideo) return

      switch (e.key) {
        case ' ':
          e.preventDefault()
          togglePlay()
          break
        case 'ArrowLeft':
          e.preventDefault()
          seekRelative(-10)
          break
        case 'ArrowRight':
          e.preventDefault()
          seekRelative(10)
          break
        case 'ArrowUp':
          e.preventDefault()
          setVolume(v => Math.min(1, v + 0.1))
          break
        case 'ArrowDown':
          e.preventDefault()
          setVolume(v => Math.max(0, v - 0.1))
          break
        case 'f':
          toggleFullscreen()
          break
        case 'm':
          setMuted(m => !m)
          break
        case 'n':
          playNext()
          break
        case 'p':
          playPrevious()
          break
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [currentVideo, togglePlay, seekRelative, toggleFullscreen, playNext, playPrevious])

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const time = videoRef.current.currentTime
      setCurrentTime(time)
      setProgress((time / duration) * 100)
      
      if (videoRef.current.buffered.length > 0) {
        const bufferedEnd = videoRef.current.buffered.end(videoRef.current.buffered.length - 1)
        setBufferProgress((bufferedEnd / duration) * 100)
      }
    }
  }

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration)
    }
  }

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (progressRef.current && videoRef.current) {
      const rect = progressRef.current.getBoundingClientRect()
      const pos = (e.clientX - rect.left) / rect.width
      videoRef.current.currentTime = pos * duration
    }
  }

  const handleProgressHover = (e: React.MouseEvent<HTMLDivElement>) => {
    if (progressRef.current) {
      const rect = progressRef.current.getBoundingClientRect()
      const pos = (e.clientX - rect.left) / rect.width
      setHoveredProgress(pos * 100)
    }
  }

  const playVideo = (video: Video) => {
    const index = playlist.findIndex(v => v.id === video.id)
    if (index >= 0) {
      setCurrentVideoIndex(index)
    } else {
      setPlaylist(prev => [...prev, video])
      setCurrentVideoIndex(playlist.length)
    }
    setPlaying(true)
    addToHistory(video.id)
  }

  const handleVideoEnd = useCallback(() => {
    if (repeatMode === 'one') {
      if (videoRef.current) {
        videoRef.current.currentTime = 0
        videoRef.current.play()
      }
    } else {
      playNext()
    }
  }, [repeatMode, playNext])

  const togglePiP = async () => {
    if (videoRef.current) {
      try {
        if (document.pictureInPictureElement) {
          await document.exitPictureInPicture()
        } else {
          await videoRef.current.requestPictureInPicture()
        }
      } catch (err) {
        console.log('PiP error:', err)
      }
    }
  }

  const cycleRepeatMode = () => {
    const modes: RepeatMode[] = ['off', 'all', 'one']
    const currentIndex = modes.indexOf(repeatMode)
    setRepeatMode(modes[(currentIndex + 1) % modes.length])
  }

  const removeFromPlaylist = (videoId: string) => {
    const index = playlist.findIndex(v => v.id === videoId)
    setPlaylist(prev => prev.filter(v => v.id !== videoId))
    if (currentVideoIndex > index) {
      setCurrentVideoIndex(currentVideoIndex - 1)
    } else if (currentVideoIndex === index) {
      setCurrentVideoIndex(-1)
    }
  }

  const speedOptions: SpeedOption[] = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2]

  // Open and add new folder
  const handleOpenFolder = async () => {
    try {
      const dirHandle = await (window as Window & { showDirectoryPicker?: () => Promise<FileSystemDirectoryHandle> }).showDirectoryPicker?.()
      
      if (!dirHandle) return

      setIsLoading(true)
      
      // Add folder to pinned list
      const folderId = await addPinnedFolder(dirHandle.name, dirHandle)
      
      // Load videos from the folder
      const videos = await loadVideosFromHandle(dirHandle, folderId)
      
      // Add to loaded videos
      setLoadedVideos(prev => [...prev, ...videos])
      setPlaylist(prev => [...prev, ...videos])
      
      setIsLoading(false)
      setActiveTab('library')
    } catch (err) {
      console.error('Error opening folder:', err)
      setIsLoading(false)
    }
  }

  // Load videos from a specific pinned folder
  const handleLoadFolder = async (folderId: string) => {
    try {
      setLoadingFolderId(folderId)
      
      const handle = await getFolderHandle(folderId)
      if (!handle) {
        setLoadingFolderId(null)
        return
      }

      const permission = await handle.queryPermission({ mode: 'read' })
      
      if (permission === 'granted') {
        const videos = await loadVideosFromHandle(handle, folderId)
        
        // Update loaded videos (replace or add)
        setLoadedVideos(prev => {
          const filtered = prev.filter(v => v.folderId !== folderId)
          return [...filtered, ...videos]
        })
        
        // Update playlist
        setPlaylist(prev => {
          const filtered = prev.filter(v => v.folderId !== folderId)
          return [...filtered, ...videos]
        })
        
        setActiveFolder(folderId)
        setPermissionNeededFolderId(null)
      } else {
        // Need permission
        setPermissionNeededFolderId(folderId)
      }
      
      setLoadingFolderId(null)
    } catch (err) {
      console.error('Error loading folder:', err)
      setLoadingFolderId(null)
    }
  }

  // Request permission for a folder
  const handleRequestPermission = async (folderId: string) => {
    try {
      const handle = await getFolderHandle(folderId)
      if (handle) {
        const result = await handle.requestPermission({ mode: 'read' })
        if (result === 'granted') {
          await handleLoadFolder(folderId)
        }
      }
    } catch (err) {
      console.error('Error requesting permission:', err)
    }
  }

  // Remove a pinned folder
  const handleRemoveFolder = async (folderId: string) => {
    // Remove videos from loaded list
    setLoadedVideos(prev => prev.filter(v => v.folderId !== folderId))
    setPlaylist(prev => prev.filter(v => v.folderId !== folderId))
    
    // Remove from store
    await removePinnedFolder(folderId)
  }

  // Filter videos by folder
  const filteredVideos = activeFolderId 
    ? loadedVideos.filter(v => v.folderId === activeFolderId)
    : loadedVideos

  // Get history videos
  const historyVideos = storedWatchHistory
    .map(id => loadedVideos.find(v => v.id === id))
    .filter((v): v is Video => v !== undefined)

  return (
    <div className="flex h-full bg-[#0a0a0a]" ref={containerRef}>
      {/* Video Player Section */}
      <div className="flex-1 flex flex-col relative">
        {currentVideo ? (
          <>
            {/* Video Display */}
            <div
              className={`relative flex-1 bg-black group ${showControls ? 'cursor-default' : 'cursor-none'}`}
              onMouseMove={() => setShowControls(true)}
              onMouseLeave={() => playing && setShowControls(false)}
            >
              {/* Video Element */}
              <video
                key={currentVideo.id}
                ref={videoRef}
                className="w-full h-full object-contain"
                src={currentVideo.url}
                playsInline
                onTimeUpdate={handleTimeUpdate}
                onLoadedMetadata={handleLoadedMetadata}
                onEnded={handleVideoEnd}
                onPlay={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
                onWaiting={() => setIsBuffering(true)}
                onCanPlay={() => setIsBuffering(false)}
                onClick={togglePlay}
                onDoubleClick={toggleFullscreen}
              />

              {/* Buffering Indicator */}
              <AnimatePresence>
                {isBuffering && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 flex items-center justify-center bg-black/20"
                  >
                    <div className="w-12 h-12 border-4 border-white/30 border-t-white rounded-full animate-spin" />
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Center Play Button */}
              <AnimatePresence>
                {!playing && (
                  <motion.button
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    onClick={togglePlay}
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    <div className="w-20 h-20 rounded-full bg-white/10 backdrop-blur-xl border border-white/20 flex items-center justify-center hover:bg-white/20 transition-colors">
                      <Play className="w-10 h-10 text-white fill-white ml-1" />
                    </div>
                  </motion.button>
                )}
              </AnimatePresence>

              {/* Controls Overlay */}
              <AnimatePresence>
                {showControls && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 flex flex-col justify-end"
                  >
                    {/* Top Bar */}
                    <div className="absolute top-0 left-0 right-0 p-4 bg-gradient-to-b from-black/70 to-transparent">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => {
                              setCurrentVideoIndex(-1)
                              setPlaying(false)
                            }}
                            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
                          >
                            <ChevronLeft className="w-5 h-5 text-white" />
                          </button>
                          <div>
                            <h2 className="text-white font-medium text-lg">{currentVideo.title}</h2>
                            <p className="text-white/60 text-sm">{formatSize(currentVideo.size)}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => toggleFavorite(currentVideo.id)}
                            className={`p-2 rounded-lg transition-colors ${
                              favorites.has(currentVideo.id) 
                                ? 'bg-red-500/20 text-red-400' 
                                : 'bg-white/10 text-white/60 hover:bg-white/20'
                            }`}
                          >
                            <Heart className={`w-5 h-5 ${favorites.has(currentVideo.id) ? 'fill-current' : ''}`} />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Bottom Controls */}
                    <div className="p-4 bg-gradient-to-t from-black/90 via-black/60 to-transparent">
                      {/* Progress Bar */}
                      <div
                        ref={progressRef}
                        className="relative h-1.5 bg-white/20 rounded-full mb-4 cursor-pointer group/progress"
                        onClick={handleSeek}
                        onMouseMove={handleProgressHover}
                        onMouseLeave={() => setHoveredProgress(null)}
                      >
                        {bufferProgress > 0 && (
                          <div
                            className="absolute h-full bg-white/30 rounded-full"
                            style={{ width: `${bufferProgress}%` }}
                          />
                        )}
                        <motion.div
                          className="absolute h-full bg-gradient-to-r from-rose-500 to-red-500 rounded-full"
                          style={{ width: `${progress}%` }}
                        />
                        {hoveredProgress !== null && (
                          <div
                            className="absolute -top-8 px-2 py-1 bg-black/90 rounded text-white text-xs"
                            style={{ left: `${hoveredProgress}%`, transform: 'translateX(-50%)' }}
                          >
                            {formatTime((hoveredProgress / 100) * duration)}
                          </div>
                        )}
                        <div
                          className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full shadow-lg opacity-0 group-hover/progress:opacity-100 transition-opacity"
                          style={{ left: `calc(${progress}% - 8px)` }}
                        />
                      </div>

                      {/* Control Buttons */}
                      <div className="flex items-center justify-between">
                        {/* Left Controls */}
                        <div className="flex items-center gap-1">
                          <button
                            onClick={togglePlay}
                            className="p-3 rounded-lg hover:bg-white/10 transition-colors"
                          >
                            {playing ? (
                              <Pause className="w-6 h-6 text-white" />
                            ) : (
                              <Play className="w-6 h-6 text-white" />
                            )}
                          </button>

                          <button
                            onClick={() => seekRelative(-10)}
                            className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                            title="Rewind 10s"
                          >
                            <RotateCcw className="w-5 h-5 text-white/70" />
                          </button>

                          <button
                            onClick={() => seekRelative(10)}
                            className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                            title="Forward 10s"
                          >
                            <RotateCw className="w-5 h-5 text-white/70" />
                          </button>

                          <button
                            onClick={playPrevious}
                            className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                            title="Previous"
                          >
                            <SkipBack className="w-5 h-5 text-white/70" />
                          </button>

                          <button
                            onClick={playNext}
                            className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                            title="Next"
                          >
                            <SkipForward className="w-5 h-5 text-white/70" />
                          </button>

                          <div className="relative flex items-center gap-1 ml-2">
                            <button
                              onClick={() => {
                                if (muted) {
                                  setMuted(false)
                                } else if (volume === 0) {
                                  setVolume(prevVolume > 0 ? prevVolume : 0.5)
                                } else {
                                  setPrevVolume(volume)
                                  setMuted(true)
                                }
                              }}
                              className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                              title={muted ? 'Unmute' : 'Mute'}
                            >
                              {muted || volume === 0 ? (
                                <VolumeX className="w-5 h-5 text-white/70" />
                              ) : volume < 0.5 ? (
                                <Volume1 className="w-5 h-5 text-white/70" />
                              ) : (
                                <Volume2 className="w-5 h-5 text-white/70" />
                              )}
                            </button>
                            
                            {/* Volume slider popup */}
                            <div 
                              className="relative group/volume"
                              onMouseEnter={() => setShowVolumeMenu(true)}
                              onMouseLeave={() => setShowVolumeMenu(false)}
                            >
                              {/* Horizontal slider bar (always visible) */}
                              <div className="w-20 h-1 bg-white/20 rounded-full cursor-pointer relative">
                                <div
                                  className="absolute h-full bg-white rounded-full transition-all"
                                  style={{ width: `${muted ? 0 : volume * 100}%` }}
                                />
                                <input
                                  type="range"
                                  min="0"
                                  max="1"
                                  step="0.01"
                                  value={muted ? 0 : volume}
                                  onChange={(e) => {
                                    const newVolume = parseFloat(e.target.value)
                                    setVolume(newVolume)
                                    setPrevVolume(newVolume > 0 ? newVolume : prevVolume)
                                    if (newVolume > 0) setMuted(false)
                                  }}
                                  className="absolute inset-0 w-full opacity-0 cursor-pointer"
                                />
                              </div>

                              {/* Expanded volume popup */}
                              <AnimatePresence>
                                {showVolumeMenu && (
                                  <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: 10 }}
                                    className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 p-3 bg-[#1a1a1a] rounded-xl border border-white/10 shadow-2xl"
                                  >
                                    <div className="flex flex-col items-center gap-2">
                                      <span className="text-white text-xs font-medium">
                                        {Math.round((muted ? 0 : volume) * 100)}%
                                      </span>
                                      
                                      {/* Vertical slider */}
                                      <div className="relative h-24 w-2 bg-white/20 rounded-full">
                                        <div
                                          className="absolute bottom-0 w-full bg-gradient-to-t from-rose-500 to-red-400 rounded-full transition-all"
                                          style={{ height: `${muted ? 0 : volume * 100}%` }}
                                        />
                                        <input
                                          type="range"
                                          min="0"
                                          max="1"
                                          step="0.01"
                                          value={muted ? 0 : volume}
                                          onChange={(e) => {
                                            const newVolume = parseFloat(e.target.value)
                                            setVolume(newVolume)
                                            setPrevVolume(newVolume > 0 ? newVolume : prevVolume)
                                            if (newVolume > 0) setMuted(false)
                                          }}
                                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                          style={{ writingMode: 'vertical-lr', direction: 'rtl' }}
                                        />
                                        {/* Scrubber */}
                                        <div
                                          className="absolute left-1/2 -translate-x-1/2 w-4 h-4 bg-white rounded-full shadow-lg"
                                          style={{ bottom: `calc(${muted ? 0 : volume * 100}% - 8px)` }}
                                        />
                                      </div>
                                      
                                      {/* Quick volume buttons */}
                                      <div className="flex gap-1 mt-1">
                                        <button
                                          onClick={() => { setVolume(0); setMuted(true); }}
                                          className={`p-1 rounded transition-colors ${muted ? 'bg-white/20' : 'hover:bg-white/10'}`}
                                        >
                                          <VolumeX className="w-3 h-3 text-white/70" />
                                        </button>
                                        <button
                                          onClick={() => { setVolume(0.5); setMuted(false); }}
                                          className={`p-1 rounded transition-colors ${!muted && volume === 0.5 ? 'bg-white/20' : 'hover:bg-white/10'}`}
                                        >
                                          <Volume1 className="w-3 h-3 text-white/70" />
                                        </button>
                                        <button
                                          onClick={() => { setVolume(1); setMuted(false); }}
                                          className={`p-1 rounded transition-colors ${!muted && volume === 1 ? 'bg-white/20' : 'hover:bg-white/10'}`}
                                        >
                                          <Volume2 className="w-3 h-3 text-white/70" />
                                        </button>
                                      </div>
                                    </div>
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                            
                            {/* Volume percentage (small indicator) */}
                            <span className="text-white/50 text-xs w-8">
                              {Math.round((muted ? 0 : volume) * 100)}%
                            </span>
                          </div>

                          <span className="text-white/70 text-sm ml-3 font-mono">
                            {formatTime(currentTime)} / {formatTime(duration)}
                          </span>
                        </div>

                        {/* Right Controls */}
                        <div className="flex items-center gap-1">
                          <div className="relative">
                            <button
                              onClick={() => setShowSpeedMenu(!showSpeedMenu)}
                              className="px-3 py-2 rounded-lg hover:bg-white/10 transition-colors text-white/70 text-sm font-medium"
                            >
                              {speed}x
                            </button>
                            <AnimatePresence>
                              {showSpeedMenu && (
                                <motion.div
                                  initial={{ opacity: 0, y: 10 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  exit={{ opacity: 0, y: 10 }}
                                  className="absolute bottom-full right-0 mb-2 bg-[#1a1a1a] rounded-xl border border-white/10 overflow-hidden shadow-2xl"
                                >
                                  {speedOptions.map((s) => (
                                    <button
                                      key={s}
                                      onClick={() => {
                                        setSpeed(s)
                                        if (videoRef.current) videoRef.current.playbackRate = s
                                        setShowSpeedMenu(false)
                                      }}
                                      className={`w-full px-4 py-2 text-left text-sm hover:bg-white/10 transition-colors ${
                                        speed === s ? 'text-rose-400 bg-white/5' : 'text-white/70'
                                      }`}
                                    >
                                      {s}x
                                    </button>
                                  ))}
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>

                          <button
                            onClick={cycleRepeatMode}
                            className={`p-2 rounded-lg transition-colors relative ${
                              repeatMode !== 'off' ? 'bg-rose-500/20 text-rose-400' : 'hover:bg-white/10 text-white/70'
                            }`}
                            title={`Repeat: ${repeatMode}`}
                          >
                            <Repeat className="w-5 h-5" />
                            {repeatMode === 'one' && (
                              <span className="absolute top-1 right-1 text-[8px] font-bold">1</span>
                            )}
                          </button>

                          <button
                            onClick={() => setShuffle(!shuffle)}
                            className={`p-2 rounded-lg transition-colors ${
                              shuffle ? 'bg-rose-500/20 text-rose-400' : 'hover:bg-white/10 text-white/70'
                            }`}
                            title="Shuffle"
                          >
                            <Shuffle className="w-5 h-5" />
                          </button>

                          <button
                            onClick={togglePiP}
                            className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                            title="Picture in Picture"
                          >
                            <PictureInPicture2 className="w-5 h-5 text-white/70" />
                          </button>

                          <button
                            onClick={toggleFullscreen}
                            className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                            title="Fullscreen"
                          >
                            {isFullscreen ? (
                              <Minimize className="w-5 h-5 text-white/70" />
                            ) : (
                              <Maximize className="w-5 h-5 text-white/70" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </>
        ) : (
          /* Welcome Screen */
          <div className="flex-1 flex flex-col items-center justify-center p-8 bg-gradient-to-br from-[#0a0a0a] via-[#111] to-[#0a0a0a]">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-center"
            >
              <div className="w-24 h-24 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-rose-500 to-red-600 flex items-center justify-center shadow-lg shadow-rose-500/20">
                <Film className="w-12 h-12 text-white" />
              </div>
              <h1 className="text-3xl font-bold text-white mb-2">Video Player</h1>
              <p className="text-white/50 mb-8 max-w-md">
                {loadedVideos.length > 0 
                  ? `${loadedVideos.length} videos from ${pinnedFolders.length} folder${pinnedFolders.length > 1 ? 's' : ''}`
                  : 'Add folders or video files to start watching'
                }
              </p>
              
              <div className="flex gap-4 justify-center">
                <button
                  onClick={handleOpenFolder}
                  disabled={isLoading}
                  className="px-6 py-3 bg-gradient-to-r from-rose-500 to-red-600 text-white rounded-xl font-medium hover:shadow-lg hover:shadow-rose-500/20 transition-all disabled:opacity-50"
                >
                  <div className="flex items-center gap-2">
                    {isLoading ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <FolderPlus className="w-5 h-5" />
                    )}
                    {isLoading ? 'Loading...' : 'Add Folder'}
                  </div>
                </button>
              </div>
            </motion.div>

            {/* Keyboard Shortcuts */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="mt-12 grid grid-cols-2 gap-4 text-sm"
            >
              <div className="flex items-center gap-3 text-white/40">
                <kbd className="px-2 py-1 bg-white/5 rounded border border-white/10 font-mono">Space</kbd>
                <span>Play/Pause</span>
              </div>
              <div className="flex items-center gap-3 text-white/40">
                <kbd className="px-2 py-1 bg-white/5 rounded border border-white/10 font-mono">←/→</kbd>
                <span>Seek 10s</span>
              </div>
              <div className="flex items-center gap-3 text-white/40">
                <kbd className="px-2 py-1 bg-white/5 rounded border border-white/10 font-mono">↑/↓</kbd>
                <span>Volume</span>
              </div>
              <div className="flex items-center gap-3 text-white/40">
                <kbd className="px-2 py-1 bg-white/5 rounded border border-white/10 font-mono">F</kbd>
                <span>Fullscreen</span>
              </div>
            </motion.div>
          </div>
        )}
      </div>

      {/* Sidebar */}
      <AnimatePresence>
        {showPlaylist && (
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 320, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            className="border-l border-white/10 bg-[#0f0f0f] overflow-hidden shrink-0"
          >
            <div className="w-80 h-full flex flex-col">
              {/* Sidebar Header */}
              <div className="p-4 border-b border-white/10">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-white font-semibold">Library</h3>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={handleOpenFolder}
                      disabled={isLoading}
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 transition-colors disabled:opacity-50"
                      title="Add Folder"
                    >
                      <FolderPlus className="w-4 h-4 text-white/70" />
                    </button>
                  </div>
                </div>
                {/* Tabs */}
                <div className="flex gap-1 bg-white/5 p-1 rounded-lg">
                  {(['folders', 'library', 'playlist', 'history'] as const).map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`flex-1 py-1.5 px-2 rounded-md text-xs font-medium transition-colors ${
                        activeTab === tab
                          ? 'bg-white/10 text-white'
                          : 'text-white/50 hover:text-white/70'
                      }`}
                    >
                      {tab === 'folders' ? 'Folders' : tab.charAt(0).toUpperCase() + tab.slice(1)}
                      {tab === 'library' && loadedVideos.length > 0 && (
                        <span className="ml-1 text-white/40 text-[10px]">({loadedVideos.length})</span>
                      )}
                      {tab === 'playlist' && playlist.length > 0 && (
                        <span className="ml-1 text-white/40 text-[10px]">({playlist.length})</span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto">
                {/* Folders Tab */}
                {activeTab === 'folders' && (
                  <div className="p-3">
                    {pinnedFolders.length === 0 ? (
                      <div className="text-center py-12 text-white/40">
                        <Folder className="w-12 h-12 mx-auto mb-3 opacity-50" />
                        <p className="text-sm font-medium">No folders pinned</p>
                        <p className="text-xs mt-1">Add a folder to get started</p>
                        <button
                          onClick={handleOpenFolder}
                          className="mt-4 px-4 py-2 bg-rose-500/20 text-rose-400 rounded-lg text-sm hover:bg-rose-500/30 transition-colors"
                        >
                          <div className="flex items-center gap-2">
                            <FolderPlus className="w-4 h-4" />
                            Add Folder
                          </div>
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {/* All Videos option */}
                        <motion.div
                          whileHover={{ scale: 1.01 }}
                          onClick={() => {
                            setActiveFolder(null)
                            setActiveTab('library')
                          }}
                          className={`p-3 rounded-xl cursor-pointer transition-colors ${
                            activeFolderId === null && activeTab === 'library'
                              ? 'bg-rose-500/10 border border-rose-500/20'
                              : 'bg-white/5 hover:bg-white/10 border border-transparent'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-rose-500/20 to-red-500/20 flex items-center justify-center">
                              <Film className="w-5 h-5 text-rose-400" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-white text-sm font-medium">All Videos</p>
                              <p className="text-white/40 text-xs">{loadedVideos.length} videos</p>
                            </div>
                          </div>
                        </motion.div>

                        {/* Divider */}
                        <div className="h-px bg-white/10 my-2" />

                        {/* Pinned folders */}
                        {pinnedFolders.map((folder) => {
                          const folderVideos = loadedVideos.filter(v => v.folderId === folder.id)
                          const needsPermission = permissionNeededFolderId === folder.id
                          const isLoadingThis = loadingFolderId === folder.id
                          
                          return (
                            <motion.div
                              key={folder.id}
                              whileHover={{ scale: 1.01 }}
                              className={`p-3 rounded-xl cursor-pointer transition-colors ${
                                activeFolderId === folder.id
                                  ? 'bg-rose-500/10 border border-rose-500/20'
                                  : 'bg-white/5 hover:bg-white/10 border border-transparent'
                              }`}
                            >
                              <div 
                                className="flex items-center gap-3"
                                onClick={() => {
                                  if (needsPermission) {
                                    handleRequestPermission(folder.id)
                                  } else {
                                    handleLoadFolder(folder.id)
                                    setActiveTab('library')
                                  }
                                }}
                              >
                                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-500/20 to-orange-500/20 flex items-center justify-center">
                                  {isLoadingThis ? (
                                    <div className="w-5 h-5 border-2 border-amber-400/30 border-t-amber-400 rounded-full animate-spin" />
                                  ) : needsPermission ? (
                                    <AlertCircle className="w-5 h-5 text-amber-400" />
                                  ) : (
                                    <Folder className="w-5 h-5 text-amber-400" />
                                  )}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-white text-sm font-medium truncate">{folder.name}</p>
                                  <p className="text-white/40 text-xs">
                                    {needsPermission ? 'Click to grant permission' : `${folderVideos.length} videos`}
                                  </p>
                                </div>
                              </div>
                              
                              {/* Remove button */}
                              <button
                                onClick={(e) => {
                                  e.stopPropagation()
                                  handleRemoveFolder(folder.id)
                                }}
                                className="absolute top-2 right-2 p-1 rounded hover:bg-red-500/20 text-white/30 hover:text-red-400 transition-colors"
                                title="Remove folder"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </motion.div>
                          )
                        })}

                        {/* Add folder button */}
                        <button
                          onClick={handleOpenFolder}
                          disabled={isLoading}
                          className="w-full p-3 rounded-xl border border-dashed border-white/20 hover:border-white/40 transition-colors text-white/40 hover:text-white/60 text-sm"
                        >
                          <div className="flex items-center justify-center gap-2">
                            <Plus className="w-4 h-4" />
                            Add Another Folder
                          </div>
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Library Tab */}
                {activeTab === 'library' && (
                  <div className="p-3">
                    {filteredVideos.length === 0 ? (
                      <div className="text-center py-12 text-white/40">
                        <Film className="w-12 h-12 mx-auto mb-3 opacity-50" />
                        <p className="text-sm font-medium">No videos</p>
                        <p className="text-xs mt-1">Add a folder to load videos</p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {filteredVideos.map((video) => (
                          <motion.div
                            key={video.id}
                            whileHover={{ scale: 1.01 }}
                            onClick={() => playVideo(video)}
                            className={`w-full p-3 rounded-xl text-left transition-colors cursor-pointer ${
                              currentVideo?.id === video.id
                                ? 'bg-rose-500/10 border border-rose-500/20'
                                : 'bg-white/5 hover:bg-white/10 border border-transparent'
                            }`}
                          >
                            <div className="flex gap-3">
                              <div
                                className="w-28 h-16 rounded-lg shrink-0 relative overflow-hidden"
                                style={{ background: video.thumbnail }}
                              >
                                {currentVideo?.id === video.id && playing && (
                                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                                    <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                  </div>
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-white text-sm font-medium line-clamp-2">{video.title}</p>
                                <p className="text-white/40 text-xs mt-1">{formatSize(video.size)}</p>
                                <div className="flex items-center gap-2 mt-1 text-xs text-white/30">
                                  <span>{new Date(video.lastModified).toLocaleDateString()}</span>
                                </div>
                              </div>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation()
                                  toggleFavorite(video.id)
                                }}
                                className={`self-start p-1.5 rounded-lg transition-colors ${
                                  favorites.has(video.id)
                                    ? 'text-red-400'
                                    : 'text-white/30 hover:text-white/60'
                                }`}
                              >
                                <Heart className={`w-4 h-4 ${favorites.has(video.id) ? 'fill-current' : ''}`} />
                              </button>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Playlist Tab */}
                {activeTab === 'playlist' && (
                  <div className="p-3">
                    {playlist.length === 0 ? (
                      <div className="text-center py-8 text-white/40">
                        <List className="w-8 h-8 mx-auto mb-2 opacity-50" />
                        <p className="text-sm">Playlist is empty</p>
                        <p className="text-xs mt-1">Add videos from library</p>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        {playlist.map((video, index) => (
                          <div
                            key={video.id}
                            className={`flex items-center gap-2 p-2 rounded-lg transition-colors ${
                              currentVideoIndex === index
                                ? 'bg-rose-500/20'
                                : 'hover:bg-white/5'
                            }`}
                          >
                            <span className="text-white/30 text-xs w-5 text-center">{index + 1}</span>
                            <button
                              onClick={() => {
                                setCurrentVideoIndex(index)
                                setPlaying(true)
                              }}
                              className="flex-1 text-left"
                            >
                              <p className="text-white text-sm truncate">{video.title}</p>
                              <p className="text-white/40 text-xs">{formatSize(video.size)}</p>
                            </button>
                            <button
                              onClick={() => removeFromPlaylist(video.id)}
                              className="p-1 rounded hover:bg-white/10 text-white/30 hover:text-white/60"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* History Tab */}
                {activeTab === 'history' && (
                  <div className="p-3">
                    {historyVideos.length === 0 ? (
                      <div className="text-center py-8 text-white/40">
                        <Clock className="w-8 h-8 mx-auto mb-2 opacity-50" />
                        <p className="text-sm">No watch history</p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {historyVideos.map((video) => (
                          <motion.div
                            key={video.id}
                            whileHover={{ scale: 1.01 }}
                            onClick={() => playVideo(video)}
                            className="w-full p-2 rounded-lg text-left hover:bg-white/5 transition-colors cursor-pointer"
                          >
                            <div className="flex gap-3">
                              <div
                                className="w-20 h-12 rounded-lg shrink-0"
                                style={{ background: video.thumbnail }}
                              />
                              <div className="flex-1 min-w-0">
                                <p className="text-white text-sm truncate">{video.title}</p>
                                <p className="text-white/40 text-xs">{formatSize(video.size)}</p>
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Now Playing */}
              {currentVideo && (
                <div className="p-3 border-t border-white/10 bg-white/5">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-12 h-12 rounded-lg shrink-0"
                      style={{ background: currentVideo.thumbnail }}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-sm font-medium truncate">{currentVideo.title}</p>
                      <p className="text-white/40 text-xs">{formatTime(currentTime)} / {formatTime(duration)}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={playPrevious}
                        className="p-1.5 rounded-lg hover:bg-white/10 text-white/60"
                      >
                        <SkipBack className="w-4 h-4" />
                      </button>
                      <button
                        onClick={togglePlay}
                        className="p-2 rounded-full bg-white text-black"
                      >
                        {playing ? (
                          <Pause className="w-4 h-4" />
                        ) : (
                          <Play className="w-4 h-4 ml-0.5" />
                        )}
                      </button>
                      <button
                        onClick={playNext}
                        className="p-1.5 rounded-lg hover:bg-white/10 text-white/60"
                      >
                        <SkipForward className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toggle Playlist Button */}
      <button
        onClick={() => setShowPlaylist(!showPlaylist)}
        className="absolute top-4 right-4 z-10 p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
        style={{ right: showPlaylist ? '340px' : '16px' }}
      >
        <List className="w-5 h-5 text-white/60" />
      </button>
    </div>
  )
}
