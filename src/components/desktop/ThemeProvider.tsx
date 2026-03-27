'use client'

import { useEffect, useMemo } from 'react'
import { useDesktopStore } from '@/store/desktop-store'
import { generateThemeColors } from '@/lib/theme'
import { THEMES, DEFAULT_THEME, getThemeColors, ThemeColors } from '@/lib/themes'

/**
 * ThemeProvider - Injects CSS variables for the entire application
 * This component should wrap all other components to ensure theme consistency
 */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const themeConfig = useDesktopStore(state => state.themeConfig)
  const themeColors = useDesktopStore(state => state.themeColors)
  const theme = useDesktopStore(state => state.theme)
  
  // Get actual theme mode
  const actualMode = useMemo(() => {
    if (themeConfig.mode === 'system') {
      if (typeof window !== 'undefined') {
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
      }
      return 'dark'
    }
    return themeConfig.mode === 'dark' ? 'dark' : 'light'
  }, [themeConfig.mode])
  
  // Generate colors based on config
  const colors = useMemo(() => {
    return generateThemeColors(actualMode, themeConfig.accent, themeConfig.customAccent)
  }, [actualMode, themeConfig.accent, themeConfig.customAccent])
  
  // Inject CSS variables into document root
  useEffect(() => {
    const root = document.documentElement
    
    // Base colors
    root.style.setProperty('--theme-bg', colors.bg)
    root.style.setProperty('--theme-bg-secondary', colors.bgSecondary)
    root.style.setProperty('--theme-bg-tertiary', colors.bgTertiary)
    root.style.setProperty('--theme-bg-hover', colors.bgHover)
    root.style.setProperty('--theme-bg-active', colors.bgActive)
    
    // Text colors
    root.style.setProperty('--theme-text', colors.text)
    root.style.setProperty('--theme-text-secondary', colors.textSecondary)
    root.style.setProperty('--theme-text-muted', colors.textMuted)
    root.style.setProperty('--theme-text-faint', colors.textFaint)
    
    // Border colors
    root.style.setProperty('--theme-border', colors.border)
    root.style.setProperty('--theme-border-light', colors.borderLight)
    root.style.setProperty('--theme-border-focus', colors.borderFocus)
    
    // Accent colors
    root.style.setProperty('--theme-accent', colors.accent)
    root.style.setProperty('--theme-accent-hover', colors.accentHover)
    root.style.setProperty('--theme-accent-light', colors.accentLight)
    root.style.setProperty('--theme-accent-dark', colors.accentDark)
    
    // Status colors
    root.style.setProperty('--theme-success', colors.success)
    root.style.setProperty('--theme-warning', colors.warning)
    root.style.setProperty('--theme-error', colors.error)
    root.style.setProperty('--theme-info', colors.info)
    
    // Special
    root.style.setProperty('--theme-shadow', colors.shadow)
    root.style.setProperty('--theme-overlay', colors.overlay)
    root.style.setProperty('--theme-glass', colors.glass)
    
    // Theme mode class for Tailwind
    if (actualMode === 'dark') {
      root.classList.add('dark')
      root.classList.remove('light')
    } else {
      root.classList.add('light')
      root.classList.remove('dark')
    }
    
  }, [colors, actualMode])
  
  // Listen for system theme changes
  useEffect(() => {
    if (themeConfig.mode !== 'system') return
    
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    
    const handleChange = () => {
      // Force re-render by updating a dummy state
      const store = useDesktopStore.getState()
      if (store.setThemeMode) {
        store.setThemeMode('system') // Re-trigger
      }
    }
    
    mediaQuery.addEventListener('change', handleChange)
    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [themeConfig.mode])
  
  return <>{children}</>
}

/**
 * Helper hook to get theme-aware styles
 */
export function useThemeStyles() {
  const themeConfig = useDesktopStore(state => state.themeConfig)
  const theme = useDesktopStore(state => state.theme)
  
  const actualMode = useMemo(() => {
    if (themeConfig.mode === 'system') {
      if (typeof window !== 'undefined') {
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
      }
      return 'dark'
    }
    return themeConfig.mode === 'dark' ? 'dark' : 'light'
  }, [themeConfig.mode, theme])
  
  const colors = useMemo(() => {
    return generateThemeColors(actualMode, themeConfig.accent, themeConfig.customAccent)
  }, [actualMode, themeConfig.accent, themeConfig.customAccent])
  
  return {
    colors,
    isDark: actualMode === 'dark',
    isLight: actualMode === 'light',
    mode: actualMode,
    
    // Quick access styles
    bg: { background: colors.bg },
    bgSecondary: { background: colors.bgSecondary },
    bgTertiary: { background: colors.bgTertiary },
    text: { color: colors.text },
    textSecondary: { color: colors.textSecondary },
    textMuted: { color: colors.textMuted },
    border: { borderColor: colors.border },
    
    // Glass effect style
    glass: {
      background: colors.glass,
      backdropFilter: 'blur(12px)',
      border: `1px solid ${colors.border}`,
    },
    
    // Card style
    card: {
      background: colors.bgSecondary,
      border: `1px solid ${colors.border}`,
      borderRadius: '12px',
    },
    
    // Input style
    input: {
      background: colors.bgTertiary,
      border: `1px solid ${colors.border}`,
      color: colors.text,
    },
    
    // Button primary style
    buttonPrimary: {
      background: colors.accent,
      color: '#FFFFFF',
    },
    
    // Button secondary style
    buttonSecondary: {
      background: colors.bgHover,
      color: colors.text,
      border: `1px solid ${colors.border}`,
    },
  }
}
