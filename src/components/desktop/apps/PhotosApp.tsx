'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Grid, List, Image, Play, Heart, MoreHorizontal, ZoomIn, X, ChevronLeft, ChevronRight } from 'lucide-react'

interface Photo {
  id: string
  src: string
  title: string
  date: string
  favorite: boolean
}

const SAMPLE_PHOTOS: Photo[] = [
  { id: '1', src: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', title: 'Purple Sunset', date: '2024-01-15', favorite: true },
  { id: '2', src: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', title: 'Pink Dreams', date: '2024-01-14', favorite: false },
  { id: '3', src: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', title: 'Ocean Blue', date: '2024-01-13', favorite: true },
  { id: '4', src: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)', title: 'Forest Green', date: '2024-01-12', favorite: false },
  { id: '5', src: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)', title: 'Summer Heat', date: '2024-01-11', favorite: false },
  { id: '6', src: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)', title: 'Pastel Sky', date: '2024-01-10', favorite: true },
  { id: '7', src: 'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)', title: 'Rose Garden', date: '2024-01-09', favorite: false },
  { id: '8', src: 'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)', title: 'Golden Hour', date: '2024-01-08', favorite: true },
  { id: '9', src: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', title: 'Night Sky', date: '2024-01-07', favorite: false },
  { id: '10', src: 'linear-gradient(135deg, #6a11cb 0%, #2575fc 100%)', title: 'Deep Blue', date: '2024-01-06', favorite: false },
  { id: '11', src: 'linear-gradient(135deg, #f12711 0%, #f5af19 100%)', title: 'Fire Storm', date: '2024-01-05', favorite: true },
  { id: '12', src: 'linear-gradient(135deg, #00c6fb 0%, #005bea 100%)', title: 'Clear Water', date: '2024-01-04', favorite: false },
]

export function PhotosApp() {
  const [photos] = useState(SAMPLE_PHOTOS)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null)
  const [filter, setFilter] = useState<'all' | 'favorites'>('all')

  const filteredPhotos = filter === 'favorites' 
    ? photos.filter(p => p.favorite) 
    : photos

  const currentIndex = selectedPhoto 
    ? filteredPhotos.findIndex(p => p.id === selectedPhoto.id) 
    : -1

  const navigatePhoto = (direction: -1 | 1) => {
    if (!selectedPhoto) return
    const newIndex = currentIndex + direction
    if (newIndex >= 0 && newIndex < filteredPhotos.length) {
      setSelectedPhoto(filteredPhotos[newIndex])
    }
  }

  return (
    <div className="flex flex-col h-full bg-gradient-to-br from-gray-900 to-black">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-800 shrink-0">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              filter === 'all' ? 'bg-orange-500 text-white' : 'text-gray-400 hover:text-white'
            }`}
          >
            All Photos
          </button>
          <button
            onClick={() => setFilter('favorites')}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              filter === 'favorites' ? 'bg-orange-500 text-white' : 'text-gray-400 hover:text-white'
            }`}
          >
            Favorites
          </button>
        </div>
        <div className="flex items-center gap-2">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setViewMode('grid')}
            className={`p-2 rounded-lg ${viewMode === 'grid' ? 'bg-gray-700 text-white' : 'text-gray-400'}`}
          >
            <Grid className="w-4 h-4" />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setViewMode('list')}
            className={`p-2 rounded-lg ${viewMode === 'list' ? 'bg-gray-700 text-white' : 'text-gray-400'}`}
          >
            <List className="w-4 h-4" />
          </motion.button>
        </div>
      </div>

      {/* Photos Grid */}
      <div className="flex-1 overflow-y-auto p-4">
        {viewMode === 'grid' ? (
          <div className="grid grid-cols-4 gap-2">
            {filteredPhotos.map((photo) => (
              <motion.button
                key={photo.id}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setSelectedPhoto(photo)}
                className="aspect-square rounded-lg overflow-hidden relative group"
                style={{ background: photo.src }}
              >
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                  <ZoomIn className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                {photo.favorite && (
                  <Heart className="absolute top-2 right-2 w-4 h-4 text-red-500 fill-red-500" />
                )}
              </motion.button>
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {filteredPhotos.map((photo) => (
              <motion.button
                key={photo.id}
                whileHover={{ backgroundColor: 'rgba(255,255,255,0.05)' }}
                onClick={() => setSelectedPhoto(photo)}
                className="w-full flex items-center gap-4 p-3 rounded-xl bg-gray-800/50"
              >
                <div
                  className="w-16 h-16 rounded-lg shrink-0"
                  style={{ background: photo.src }}
                />
                <div className="flex-1 text-left">
                  <p className="text-white font-medium">{photo.title}</p>
                  <p className="text-gray-400 text-sm">{photo.date}</p>
                </div>
                {photo.favorite && <Heart className="w-4 h-4 text-red-500 fill-red-500" />}
              </motion.button>
            ))}
          </div>
        )}
      </div>

      {/* Photo Viewer Modal */}
      {selectedPhoto && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/90 flex items-center justify-center z-50"
          onClick={() => setSelectedPhoto(null)}
        >
          <motion.button
            whileHover={{ scale: 1.1 }}
            onClick={() => setSelectedPhoto(null)}
            className="absolute top-4 right-4 p-2 text-white/70 hover:text-white"
          >
            <X className="w-6 h-6" />
          </motion.button>

          {/* Navigation */}
          <motion.button
            whileHover={{ scale: 1.1 }}
            onClick={(e) => { e.stopPropagation(); navigatePhoto(-1) }}
            className="absolute left-4 p-2 text-white/70 hover:text-white"
            disabled={currentIndex === 0}
          >
            <ChevronLeft className="w-8 h-8" />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.1 }}
            onClick={(e) => { e.stopPropagation(); navigatePhoto(1) }}
            className="absolute right-4 p-2 text-white/70 hover:text-white"
            disabled={currentIndex === filteredPhotos.length - 1}
          >
            <ChevronRight className="w-8 h-8" />
          </motion.button>

          {/* Photo */}
          <motion.div
            key={selectedPhoto.id}
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-[80%] h-[80%] rounded-xl"
            style={{ background: selectedPhoto.src }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-center">
              <p className="text-white font-medium">{selectedPhoto.title}</p>
              <p className="text-white/60 text-sm">{selectedPhoto.date}</p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  )
}
