'use client'

import { useMemo, useEffect } from 'react'
import { useDesktopStore } from '@/store/desktop-store'
import { generateThemeColors, ThemeColors as StoreThemeColors, ThemeConfig, ThemeAccent } from '@/lib/theme'
import { THEMES, getThemeColors, getThemeMode, ThemeColors, Theme, convertToStoreColors } from '@/lib/themes'

/**
 * Hook to access theme colors and configuration
 * This hook provides both the master theme system and the existing theme config
 */
export function useTheme() {
  const themeConfig = useDesktopStore(state => state.themeConfig)
  const theme = useDesktopStore(state => state.theme)
  const masterTheme = useDesktopStore(state => state.masterTheme)
  const toggleTheme = useDesktopStore(state => state.toggleTheme)
  const setThemeMode = useDesktopStore(state => state.setThemeMode)
  const setThemeAccent = useDesktopStore(state => state.setThemeAccent)
  const setCustomAccent = useDesktopStore(state => state.setCustomAccent)
  const setThemeConfig = useDesktopStore(state => state.setThemeConfig)
  const setMasterTheme = useDesktopStore(state => state.setMasterTheme)
  
  // Get current master theme object
  const currentMasterTheme = useMemo(() => {
    return THEMES[masterTheme] || THEMES['dark-default']
  }, [masterTheme])
  
  // Determine actual mode (handle 'system')
  const actualMode = useMemo(() => {
    if (themeConfig.mode === 'system') {
      if (typeof window !== 'undefined') {
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
      }
      return 'dark'
    }
    return themeConfig.mode === 'dark' ? 'dark' : 'light'
  }, [themeConfig.mode])
  
  // Generate colors based on current configuration
  const storeColors = useMemo(() => {
    return generateThemeColors(actualMode, themeConfig.accent, themeConfig.customAccent)
  }, [actualMode, themeConfig.accent, themeConfig.customAccent])
  
  // Get master theme colors
  const masterColors = useMemo(() => {
    return currentMasterTheme.colors
  }, [currentMasterTheme])
  
  // Convenience boolean
  const isDark = actualMode === 'dark'
  const isLight = actualMode === 'light'
  
  // Apply master theme to document
  useEffect(() => {
    const root = document.documentElement
    const colors = masterColors
    
    // Base colors
    root.style.setProperty('--theme-bg', colors.background)
    root.style.setProperty('--theme-bg-secondary', colors.backgroundSecondary)
    root.style.setProperty('--theme-bg-tertiary', colors.backgroundTertiary)
    root.style.setProperty('--theme-bg-hover', colors.surfaceHover)
    root.style.setProperty('--theme-bg-active', colors.surfaceActive)
    
    // Text colors
    root.style.setProperty('--theme-text', colors.text)
    root.style.setProperty('--theme-text-secondary', colors.textSecondary)
    root.style.setProperty('--theme-text-muted', colors.textMuted)
    root.style.setProperty('--theme-text-faint', colors.textFaint)
    
    // Border colors
    root.style.setProperty('--theme-border', colors.border)
    root.style.setProperty('--theme-border-light', colors.borderLight)
    root.style.setProperty('--theme-border-focus', colors.accent)
    
    // Accent colors
    root.style.setProperty('--theme-accent', colors.accent)
    root.style.setProperty('--theme-accent-hover', colors.accentHover)
    root.style.setProperty('--theme-accent-light', colors.accentLight)
    root.style.setProperty('--theme-accent-dark', colors.accentHover)
    
    // Status colors
    root.style.setProperty('--theme-success', colors.success)
    root.style.setProperty('--theme-warning', colors.warning)
    root.style.setProperty('--theme-error', colors.error)
    root.style.setProperty('--theme-info', colors.info)
    
    // Special
    root.style.setProperty('--theme-shadow', colors.shadow)
    root.style.setProperty('--theme-overlay', colors.overlay)
    root.style.setProperty('--theme-glass', isDark ? 'rgba(30, 30, 40, 0.8)' : 'rgba(255, 255, 255, 0.9)')
    root.style.setProperty('--theme-glow', colors.glow)
    
    // Theme mode class for Tailwind
    if (isDark) {
      root.classList.add('dark')
      root.classList.remove('light')
    } else {
      root.classList.add('light')
      root.classList.remove('dark')
    }
  }, [masterColors, isDark])
  
  return {
    // State
    theme,
    themeConfig,
    storeColors,
    masterColors,
    masterTheme,
    currentMasterTheme,
    isDark,
    isLight,
    mode: actualMode,
    
    // Actions
    toggleTheme,
    setThemeMode,
    setThemeAccent,
    setCustomAccent,
    setThemeConfig,
    setMasterTheme,
    
    // Available themes
    availableThemes: THEMES,
    
    // Common style helpers using master theme
    getBgStyle: (level: 'primary' | 'secondary' | 'tertiary' = 'primary') => {
      const colors = masterColors
      switch (level) {
        case 'secondary': return { background: colors.backgroundSecondary }
        case 'tertiary': return { background: colors.backgroundTertiary }
        default: return { background: colors.background }
      }
    },
    
    getTextStyle: (level: 'primary' | 'secondary' | 'muted' | 'faint' = 'primary') => {
      const colors = masterColors
      switch (level) {
        case 'secondary': return { color: colors.textSecondary }
        case 'muted': return { color: colors.textMuted }
        case 'faint': return { color: colors.textFaint }
        default: return { color: colors.text }
      }
    },
    
    getBorderStyle: (level: 'normal' | 'light' | 'focus' = 'normal') => {
      const colors = masterColors
      switch (level) {
        case 'light': return { borderColor: colors.borderLight }
        case 'focus': return { borderColor: colors.accent }
        default: return { borderColor: colors.border }
      }
    },
    
    // Quick access styles
    styles: {
      bg: { background: masterColors.background },
      bgSecondary: { background: masterColors.backgroundSecondary },
      bgTertiary: { background: masterColors.backgroundTertiary },
      text: { color: masterColors.text },
      textSecondary: { color: masterColors.textSecondary },
      textMuted: { color: masterColors.textMuted },
      border: { borderColor: masterColors.border },
      
      // Glass effect style
      glass: {
        background: isDark ? 'rgba(30, 30, 40, 0.8)' : 'rgba(255, 255, 255, 0.9)',
        backdropFilter: 'blur(12px)',
        border: `1px solid ${masterColors.border}`,
      },
      
      // Card style
      card: {
        background: masterColors.backgroundSecondary,
        border: `1px solid ${masterColors.border}`,
        borderRadius: '12px',
      },
      
      // Input style
      input: {
        background: masterColors.backgroundTertiary,
        border: `1px solid ${masterColors.border}`,
        color: masterColors.text,
      },
      
      // Button primary style
      buttonPrimary: {
        background: masterColors.accent,
        color: '#FFFFFF',
      },
      
      // Button secondary style
      buttonSecondary: {
        background: masterColors.surfaceHover,
        color: masterColors.text,
        border: `1px solid ${masterColors.border}`,
      },
    },
    
    // CSS variable access
    css: {
      bg: 'var(--theme-bg)',
      bgSecondary: 'var(--theme-bg-secondary)',
      bgTertiary: 'var(--theme-bg-tertiary)',
      text: 'var(--theme-text)',
      textSecondary: 'var(--theme-text-secondary)',
      textMuted: 'var(--theme-text-muted)',
      border: 'var(--theme-border)',
      accent: 'var(--theme-accent)',
      success: 'var(--theme-success)',
      warning: 'var(--theme-warning)',
      error: 'var(--theme-error)',
      info: 'var(--theme-info)',
    },
  }
}

export type ThemeHook = ReturnType<typeof useTheme>
