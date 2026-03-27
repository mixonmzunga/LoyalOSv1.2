'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useDesktopStore, DEFAULT_WALLPAPERS, Wallpaper } from '@/store/desktop-store'
import { useTheme } from '@/hooks/useTheme'
import { X, Check, Image as ImageIcon, Trash2, Monitor, Lock } from 'lucide-react'
import { useState, useRef } from 'react'

type ScreenTab = 'desktop' | 'lockscreen'
type ContentTab = 'presets' | 'custom'

export function WallpaperPicker() {
  const {
    isWallpaperPickerOpen,
    closeWallpaperPicker,
    currentWallpaper,
    lockScreenWallpaper,
    setWallpaper,
    setLockScreenWallpaper,
    customWallpapers,
    addCustomWallpaper,
    removeCustomWallpaper,
  } = useDesktopStore()

  const { masterColors, isDark } = useTheme()

  const [screenTab, setScreenTab] = useState<ScreenTab>('desktop')
  const [contentTab, setContentTab] = useState<ContentTab>('presets')
  const [customColor, setCustomColor] = useState('#667eea')
  const fileInputRef = useRef<HTMLInputElement>(null)

  if (!isWallpaperPickerOpen) return null

  const allWallpapers = [...DEFAULT_WALLPAPERS, ...customWallpapers]
  
  // Get the current wallpaper based on the selected tab
  const activeWallpaper = screenTab === 'desktop' ? currentWallpaper : lockScreenWallpaper
  const setActiveWallpaper = screenTab === 'desktop' ? setWallpaper : setLockScreenWallpaper

  const handleCustomColorAdd = () => {
    const newWallpaper: Wallpaper = {
      id: `custom-color-${Date.now()}`,
      name: 'Custom Color',
      type: 'solid',
      value: customColor,
    }
    addCustomWallpaper(newWallpaper)
    setActiveWallpaper(newWallpaper)
  }

  const handleGradientAdd = (color1: string, color2: string, angle: number = 135) => {
    const newWallpaper: Wallpaper = {
      id: `custom-gradient-${Date.now()}`,
      name: 'Custom Gradient',
      type: 'gradient',
      value: `linear-gradient(${angle}deg, ${color1} 0%, ${color2} 100%)`,
    }
    addCustomWallpaper(newWallpaper)
    setActiveWallpaper(newWallpaper)
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string
        const newWallpaper: Wallpaper = {
          id: `custom-image-${Date.now()}`,
          name: file.name,
          type: 'image',
          value: dataUrl,
        }
        addCustomWallpaper(newWallpaper)
        setActiveWallpaper(newWallpaper)
      }
      reader.readAsDataURL(file)
    }
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
        onClick={closeWallpaperPicker}
      >
        {/* Backdrop */}
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />

        {/* Modal */}
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-4xl max-h-[80vh] rounded-2xl overflow-hidden"
          style={{
            background: isDark 
              ? 'rgba(20, 20, 30, 0.98)' 
              : 'rgba(255, 255, 255, 0.98)',
            backdropFilter: 'blur(20px)',
            border: `1px solid ${masterColors.border}`,
          }}
        >
          {/* Header */}
          <div 
            className="flex items-center justify-between px-6 py-4 border-b"
            style={{ borderColor: masterColors.border }}
          >
            <h2 
              className="text-lg font-semibold"
              style={{ color: masterColors.text }}
            >
              Change Wallpaper
            </h2>
            <button
              onClick={closeWallpaperPicker}
              className="p-2 rounded-lg transition-colors"
              style={{
                color: masterColors.textSecondary,
                background: masterColors.surfaceHover,
              }}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Screen Tabs - Desktop / Lock Screen */}
          <div 
            className="flex border-b"
            style={{ borderColor: masterColors.border }}
          >
            <button
              onClick={() => setScreenTab('desktop')}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium transition-colors"
              style={{
                color: screenTab === 'desktop' 
                  ? masterColors.text
                  : masterColors.textMuted,
                borderBottom: screenTab === 'desktop' 
                  ? `2px solid ${masterColors.accent}` 
                  : '2px solid transparent',
                background: screenTab === 'desktop' 
                  ? (isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.02)')
                  : 'transparent',
              }}
            >
              <Monitor className="w-4 h-4" />
              Desktop
            </button>
            <button
              onClick={() => setScreenTab('lockscreen')}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium transition-colors"
              style={{
                color: screenTab === 'lockscreen' 
                  ? masterColors.text
                  : masterColors.textMuted,
                borderBottom: screenTab === 'lockscreen' 
                  ? `2px solid ${masterColors.accent}` 
                  : '2px solid transparent',
                background: screenTab === 'lockscreen' 
                  ? (isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.02)')
                  : 'transparent',
              }}
            >
              <Lock className="w-4 h-4" />
              Lock Screen
            </button>
          </div>

          {/* Content Tabs - Presets / Custom */}
          <div 
            className="flex border-b"
            style={{ borderColor: masterColors.border }}
          >
            <button
              onClick={() => setContentTab('presets')}
              className="px-6 py-2.5 text-sm font-medium transition-colors"
              style={{
                color: contentTab === 'presets' 
                  ? masterColors.accent
                  : masterColors.textMuted,
                borderBottom: contentTab === 'presets' 
                  ? `2px solid ${masterColors.accent}` 
                  : '2px solid transparent',
              }}
            >
              Presets
            </button>
            <button
              onClick={() => setContentTab('custom')}
              className="px-6 py-2.5 text-sm font-medium transition-colors"
              style={{
                color: contentTab === 'custom' 
                  ? masterColors.accent
                  : masterColors.textMuted,
                borderBottom: contentTab === 'custom' 
                  ? `2px solid ${masterColors.accent}` 
                  : '2px solid transparent',
              }}
            >
              Custom
            </button>
          </div>

          {/* Content */}
          <div className="p-6 overflow-y-auto max-h-[45vh]">
            {contentTab === 'presets' && (
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4">
                {DEFAULT_WALLPAPERS.map((wallpaper) => (
                  <motion.button
                    key={wallpaper.id}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setActiveWallpaper(wallpaper)}
                    className="relative aspect-video rounded-xl overflow-hidden group"
                    style={{
                      background: wallpaper.value,
                      border: activeWallpaper.id === wallpaper.id 
                        ? `3px solid ${masterColors.accent}` 
                        : `2px solid ${masterColors.border}`,
                      boxShadow: activeWallpaper.id === wallpaper.id 
                        ? `0 0 20px ${masterColors.accent}50` 
                        : 'none',
                    }}
                  >
                    {activeWallpaper.id === wallpaper.id && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                        <Check className="w-8 h-8 text-white drop-shadow-lg" />
                      </div>
                    )}
                    <div 
                      className="absolute bottom-0 left-0 right-0 px-2 py-1 text-xs text-white bg-black/50 backdrop-blur-sm truncate opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      {wallpaper.name}
                    </div>
                  </motion.button>
                ))}
              </div>
            )}

            {contentTab === 'custom' && (
              <div className="space-y-6">
                {/* Upload Image */}
                <div>
                  <h3 
                    className="text-sm font-medium mb-3"
                    style={{ color: masterColors.text }}
                  >
                    Upload Image
                  </h3>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full py-8 border-2 border-dashed rounded-xl flex flex-col items-center justify-center gap-2 transition-colors"
                    style={{
                      borderColor: masterColors.border,
                      color: masterColors.textMuted,
                      background: masterColors.backgroundTertiary,
                    }}
                  >
                    <ImageIcon className="w-8 h-8" />
                    <span className="text-sm">Click to upload an image</span>
                  </button>
                </div>

                {/* Custom Color */}
                <div>
                  <h3 
                    className="text-sm font-medium mb-3"
                    style={{ color: masterColors.text }}
                  >
                    Solid Color
                  </h3>
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      value={customColor}
                      onChange={(e) => setCustomColor(e.target.value)}
                      className="w-12 h-12 rounded-lg cursor-pointer border-0"
                    />
                    <button
                      onClick={handleCustomColorAdd}
                      className="px-4 py-2 rounded-lg text-sm font-medium text-white"
                      style={{ background: `linear-gradient(135deg, ${masterColors.accent} 0%, ${masterColors.accentHover} 100%)` }}
                    >
                      Apply Color
                    </button>
                  </div>
                </div>

                {/* Quick Gradients */}
                <div>
                  <h3 
                    className="text-sm font-medium mb-3"
                    style={{ color: masterColors.text }}
                  >
                    Quick Gradients
                  </h3>
                  <div className="grid grid-cols-4 gap-3">
                    {[
                      { c1: '#667eea', c2: '#764ba2' },
                      { c1: '#f093fb', c2: '#f5576c' },
                      { c1: '#4facfe', c2: '#00f2fe' },
                      { c1: '#43e97b', c2: '#38f9d7' },
                      { c1: '#fa709a', c2: '#fee140' },
                      { c1: '#a18cd1', c2: '#fbc2eb' },
                      { c1: '#ff9a9e', c2: '#fecfef' },
                      { c1: '#667eea', c2: '#764ba2' },
                    ].map((g, i) => (
                      <motion.button
                        key={i}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleGradientAdd(g.c1, g.c2)}
                        className="aspect-video rounded-xl"
                        style={{
                          background: `linear-gradient(135deg, ${g.c1} 0%, ${g.c2} 100%)`,
                        }}
                      />
                    ))}
                  </div>
                </div>

                {/* Custom Wallpapers List */}
                {customWallpapers.length > 0 && (
                  <div>
                    <h3 
                      className="text-sm font-medium mb-3"
                      style={{ color: masterColors.text }}
                    >
                      Your Wallpapers
                    </h3>
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4">
                      {customWallpapers.map((wallpaper) => (
                        <motion.div
                          key={wallpaper.id}
                          className="relative aspect-video rounded-xl overflow-hidden group"
                          style={{
                            background: wallpaper.type === 'image' 
                              ? `url(${wallpaper.value}) center/cover` 
                              : wallpaper.value,
                            border: activeWallpaper.id === wallpaper.id 
                              ? `3px solid ${masterColors.accent}` 
                              : `2px solid ${masterColors.border}`,
                          }}
                        >
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setActiveWallpaper(wallpaper)}
                            className="absolute inset-0"
                          />
                          {activeWallpaper.id === wallpaper.id && (
                            <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                              <Check className="w-8 h-8 text-white drop-shadow-lg" />
                            </div>
                          )}
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              removeCustomWallpaper(wallpaper.id)
                            }}
                            className="absolute top-1 right-1 p-1.5 rounded-full bg-black/50 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Footer */}
          <div 
            className="flex items-center justify-between px-6 py-4 border-t"
            style={{ borderColor: masterColors.border }}
          >
            <div className="flex items-center gap-4">
              {/* Desktop Preview */}
              <div className="flex items-center gap-2">
                <Monitor className="w-4 h-4" style={{ color: masterColors.textMuted }} />
                <div 
                  className="w-8 h-5 rounded"
                  style={{ background: currentWallpaper.value }}
                />
              </div>
              {/* Lock Screen Preview */}
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4" style={{ color: masterColors.textMuted }} />
                <div 
                  className="w-8 h-5 rounded"
                  style={{ background: lockScreenWallpaper.value }}
                />
              </div>
            </div>
            <button
              onClick={closeWallpaperPicker}
              className="px-5 py-2 rounded-lg text-sm font-medium text-white"
              style={{ background: `linear-gradient(135deg, ${masterColors.accent} 0%, ${masterColors.accentHover} 100%)` }}
            >
              Done
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
