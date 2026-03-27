'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Download, File, FileText, Image, Music, Video, Archive, Folder, Trash2, ExternalLink, Pause, Play } from 'lucide-react'

interface DownloadItem {
  id: string
  name: string
  size: string
  progress: number
  status: 'downloading' | 'completed' | 'paused'
  type: 'file' | 'image' | 'music' | 'video' | 'archive'
  date: string
}

const SAMPLE_DOWNLOADS: DownloadItem[] = [
  { id: '1', name: 'project-files.zip', size: '245 MB', progress: 100, status: 'completed', type: 'archive', date: 'Today' },
  { id: '2', name: 'presentation.pptx', size: '12 MB', progress: 100, status: 'completed', type: 'file', date: 'Today' },
  { id: '3', name: 'summer-vacation.jpg', size: '4.2 MB', progress: 100, status: 'completed', type: 'image', date: 'Yesterday' },
  { id: '4', name: 'playlist.mp3', size: '8.7 MB', progress: 67, status: 'downloading', type: 'music', date: 'Yesterday' },
  { id: '5', name: 'tutorial-video.mp4', size: '1.2 GB', progress: 34, status: 'downloading', type: 'video', date: 'Yesterday' },
  { id: '6', name: 'backup.tar.gz', size: '890 MB', progress: 45, status: 'paused', type: 'archive', date: '2 days ago' },
  { id: '7', name: 'report.pdf', size: '2.1 MB', progress: 100, status: 'completed', type: 'file', date: '3 days ago' },
]

const getIcon = (type: DownloadItem['type']) => {
  switch (type) {
    case 'image': return Image
    case 'music': return Music
    case 'video': return Video
    case 'archive': return Archive
    default: return FileText
  }
}

const getColor = (type: DownloadItem['type']) => {
  switch (type) {
    case 'image': return '#EC4899'
    case 'music': return '#8B5CF6'
    case 'video': return '#EF4444'
    case 'archive': return '#F59E0B'
    default: return '#3B82F6'
  }
}

export function DownloadsApp() {
  const [downloads, setDownloads] = useState(SAMPLE_DOWNLOADS)
  const [filter, setFilter] = useState<'all' | 'downloading' | 'completed'>('all')

  const filteredDownloads = downloads.filter(d => {
    if (filter === 'downloading') return d.status !== 'completed'
    if (filter === 'completed') return d.status === 'completed'
    return true
  })

  const togglePause = (id: string) => {
    setDownloads(downloads.map(d => 
      d.id === id ? { ...d, status: d.status === 'paused' ? 'downloading' : 'paused' } : d
    ))
  }

  const remove = (id: string) => {
    setDownloads(downloads.filter(d => d.id !== id))
  }

  const clearCompleted = () => {
    setDownloads(downloads.filter(d => d.status !== 'completed'))
  }

  return (
    <div className="flex flex-col h-full bg-gradient-to-br from-gray-900 to-gray-800">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-700 shrink-0">
        <h2 className="text-xl font-semibold text-white">Downloads</h2>
        <div className="flex items-center gap-2">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={clearCompleted}
            className="px-3 py-1.5 text-sm text-gray-400 hover:text-white"
          >
            Clear Completed
          </motion.button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-gray-800 shrink-0">
        {(['all', 'downloading', 'completed'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              filter === f ? 'bg-orange-500 text-white' : 'text-gray-400 hover:text-white'
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* Downloads list */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="space-y-3">
          {filteredDownloads.map((download) => {
            const Icon = getIcon(download.type)
            const color = getColor(download.type)

            return (
              <motion.div
                key={download.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-4 p-4 bg-gray-800/50 rounded-xl"
              >
                {/* Icon */}
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: color + '20' }}
                >
                  <Icon className="w-6 h-6" style={{ color }} />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-white font-medium truncate">{download.name}</p>
                    <span className="text-gray-400 text-sm shrink-0">{download.size}</span>
                  </div>

                  {download.status !== 'completed' && (
                    <div className="mt-2">
                      <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden">
                        <motion.div
                          className="h-full rounded-full"
                          style={{ backgroundColor: color }}
                          initial={{ width: 0 }}
                          animate={{ width: `${download.progress}%` }}
                        />
                      </div>
                      <p className="text-xs text-gray-400 mt-1">{download.progress}% • {download.status}</p>
                    </div>
                  )}

                  {download.status === 'completed' && (
                    <p className="text-gray-400 text-sm mt-1">{download.date}</p>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 shrink-0">
                  {download.status !== 'completed' && (
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => togglePause(download.id)}
                      className="p-2 text-gray-400 hover:text-white"
                    >
                      {download.status === 'paused' ? (
                        <Play className="w-4 h-4" />
                      ) : (
                        <Pause className="w-4 h-4" />
                      )}
                    </motion.button>
                  )}
                  {download.status === 'completed' && (
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      className="p-2 text-gray-400 hover:text-white"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </motion.button>
                  )}
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => remove(download.id)}
                    className="p-2 text-gray-400 hover:text-red-500"
                  >
                    <Trash2 className="w-4 h-4" />
                  </motion.button>
                </div>
              </motion.div>
            )
          })}

          {filteredDownloads.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              <Download className="w-12 h-12 mx-auto mb-4" />
              <p>No downloads found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
