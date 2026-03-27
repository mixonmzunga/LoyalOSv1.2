// Master Theme System for LoyalOS
// This file contains predefined themes that can change the entire application look

import { ThemeColors as StoreThemeColors } from './theme'

export type ThemeMode = 'light' | 'dark'

export interface ThemeColors {
  // Base colors
  background: string
  backgroundSecondary: string
  backgroundTertiary: string
  
  // Text colors
  text: string
  textSecondary: string
  textMuted: string
  textFaint: string
  
  // Border colors
  border: string
  borderLight: string
  borderHeavy: string
  
  // Surface colors (for cards, panels, etc.)
  surface: string
  surfaceHover: string
  surfaceActive: string
  surfaceSelected: string
  
  // Accent colors
  accent: string
  accentHover: string
  accentLight: string
  
  // Status colors
  success: string
  warning: string
  error: string
  info: string
  
  // Special colors
  overlay: string
  shadow: string
  glow: string
}

export interface Theme {
  name: string
  label: string
  mode: ThemeMode
  colors: ThemeColors
  preview?: {
    primary: string
    secondary: string
    accent: string
  }
}

// Predefined themes
export const THEMES: Record<string, Theme> = {
  // ==================== LIGHT THEMES ====================
  'light-default': {
    name: 'light-default',
    label: 'Light',
    mode: 'light',
    colors: {
      background: '#FFFFFF',
      backgroundSecondary: '#F8F9FA',
      backgroundTertiary: '#F0F0F2',
      text: '#1A1A2E',
      textSecondary: '#4A4A5A',
      textMuted: '#6A6A7A',
      textFaint: '#9A9AAA',
      border: 'rgba(0, 0, 0, 0.08)',
      borderLight: 'rgba(0, 0, 0, 0.04)',
      borderHeavy: 'rgba(0, 0, 0, 0.12)',
      surface: 'rgba(0, 0, 0, 0.03)',
      surfaceHover: 'rgba(0, 0, 0, 0.05)',
      surfaceActive: 'rgba(0, 0, 0, 0.08)',
      surfaceSelected: 'rgba(0, 0, 0, 0.06)',
      accent: '#EA580C',
      accentHover: '#C2410C',
      accentLight: '#FED7AA',
      success: '#10B981',
      warning: '#F59E0B',
      error: '#EF4444',
      info: '#3B82F6',
      overlay: 'rgba(0, 0, 0, 0.5)',
      shadow: 'rgba(0, 0, 0, 0.1)',
      glow: 'rgba(234, 88, 12, 0.2)',
    },
    preview: {
      primary: '#FFFFFF',
      secondary: '#F8F9FA',
      accent: '#EA580C',
    },
  },
  
  'light-warm': {
    name: 'light-warm',
    label: 'Warm Light',
    mode: 'light',
    colors: {
      background: '#FFFBF5',
      backgroundSecondary: '#FFF8F0',
      backgroundTertiary: '#F5EDE3',
      text: '#2D2A26',
      textSecondary: '#5A5650',
      textMuted: '#7A756D',
      textFaint: '#A8A29E',
      border: 'rgba(45, 42, 38, 0.1)',
      borderLight: 'rgba(45, 42, 38, 0.05)',
      borderHeavy: 'rgba(45, 42, 38, 0.15)',
      surface: 'rgba(45, 42, 38, 0.04)',
      surfaceHover: 'rgba(45, 42, 38, 0.06)',
      surfaceActive: 'rgba(45, 42, 38, 0.08)',
      surfaceSelected: 'rgba(45, 42, 38, 0.07)',
      accent: '#D97706',
      accentHover: '#B45309',
      accentLight: '#FDE68A',
      success: '#059669',
      warning: '#D97706',
      error: '#DC2626',
      info: '#0284C7',
      overlay: 'rgba(45, 42, 38, 0.5)',
      shadow: 'rgba(45, 42, 38, 0.12)',
      glow: 'rgba(217, 119, 6, 0.2)',
    },
    preview: {
      primary: '#FFFBF5',
      secondary: '#FFF8F0',
      accent: '#D97706',
    },
  },
  
  'light-cool': {
    name: 'light-cool',
    label: 'Cool Light',
    mode: 'light',
    colors: {
      background: '#F8FAFC',
      backgroundSecondary: '#F1F5F9',
      backgroundTertiary: '#E2E8F0',
      text: '#1E293B',
      textSecondary: '#475569',
      textMuted: '#64748B',
      textFaint: '#94A3B8',
      border: 'rgba(30, 41, 59, 0.1)',
      borderLight: 'rgba(30, 41, 59, 0.05)',
      borderHeavy: 'rgba(30, 41, 59, 0.15)',
      surface: 'rgba(30, 41, 59, 0.03)',
      surfaceHover: 'rgba(30, 41, 59, 0.05)',
      surfaceActive: 'rgba(30, 41, 59, 0.08)',
      surfaceSelected: 'rgba(30, 41, 59, 0.06)',
      accent: '#0EA5E9',
      accentHover: '#0284C7',
      accentLight: '#BAE6FD',
      success: '#10B981',
      warning: '#F59E0B',
      error: '#EF4444',
      info: '#6366F1',
      overlay: 'rgba(30, 41, 59, 0.5)',
      shadow: 'rgba(30, 41, 59, 0.1)',
      glow: 'rgba(14, 165, 233, 0.2)',
    },
    preview: {
      primary: '#F8FAFC',
      secondary: '#F1F5F9',
      accent: '#0EA5E9',
    },
  },
  
  'light-nature': {
    name: 'light-nature',
    label: 'Nature',
    mode: 'light',
    colors: {
      background: '#F0FDF4',
      backgroundSecondary: '#ECFDF5',
      backgroundTertiary: '#D1FAE5',
      text: '#14532D',
      textSecondary: '#166534',
      textMuted: '#15803D',
      textFaint: '#22C55E',
      border: 'rgba(20, 83, 45, 0.1)',
      borderLight: 'rgba(20, 83, 45, 0.05)',
      borderHeavy: 'rgba(20, 83, 45, 0.15)',
      surface: 'rgba(20, 83, 45, 0.04)',
      surfaceHover: 'rgba(20, 83, 45, 0.06)',
      surfaceActive: 'rgba(20, 83, 45, 0.08)',
      surfaceSelected: 'rgba(20, 83, 45, 0.07)',
      accent: '#10B981',
      accentHover: '#059669',
      accentLight: '#A7F3D0',
      success: '#10B981',
      warning: '#F59E0B',
      error: '#EF4444',
      info: '#0EA5E9',
      overlay: 'rgba(20, 83, 45, 0.5)',
      shadow: 'rgba(20, 83, 45, 0.1)',
      glow: 'rgba(16, 185, 129, 0.2)',
    },
    preview: {
      primary: '#F0FDF4',
      secondary: '#ECFDF5',
      accent: '#10B981',
    },
  },
  
  // ==================== DARK THEMES ====================
  'dark-default': {
    name: 'dark-default',
    label: 'Dark',
    mode: 'dark',
    colors: {
      background: '#0D0D14',
      backgroundSecondary: '#16161E',
      backgroundTertiary: '#1E1E28',
      text: '#FFFFFF',
      textSecondary: 'rgba(255, 255, 255, 0.85)',
      textMuted: 'rgba(255, 255, 255, 0.6)',
      textFaint: 'rgba(255, 255, 255, 0.4)',
      border: 'rgba(255, 255, 255, 0.08)',
      borderLight: 'rgba(255, 255, 255, 0.04)',
      borderHeavy: 'rgba(255, 255, 255, 0.12)',
      surface: 'rgba(255, 255, 255, 0.05)',
      surfaceHover: 'rgba(255, 255, 255, 0.08)',
      surfaceActive: 'rgba(255, 255, 255, 0.1)',
      surfaceSelected: 'rgba(255, 255, 255, 0.09)',
      accent: '#F97316',
      accentHover: '#FB923C',
      accentLight: '#7C2D12',
      success: '#10B981',
      warning: '#F59E0B',
      error: '#EF4444',
      info: '#3B82F6',
      overlay: 'rgba(0, 0, 0, 0.7)',
      shadow: 'rgba(0, 0, 0, 0.3)',
      glow: 'rgba(249, 115, 22, 0.3)',
    },
    preview: {
      primary: '#0D0D14',
      secondary: '#16161E',
      accent: '#F97316',
    },
  },
  
  'dark-midnight': {
    name: 'dark-midnight',
    label: 'Midnight',
    mode: 'dark',
    colors: {
      background: '#0A0A12',
      backgroundSecondary: '#12121A',
      backgroundTertiary: '#1A1A24',
      text: '#E8E8F0',
      textSecondary: 'rgba(232, 232, 240, 0.85)',
      textMuted: 'rgba(232, 232, 240, 0.6)',
      textFaint: 'rgba(232, 232, 240, 0.4)',
      border: 'rgba(232, 232, 240, 0.06)',
      borderLight: 'rgba(232, 232, 240, 0.03)',
      borderHeavy: 'rgba(232, 232, 240, 0.1)',
      surface: 'rgba(232, 232, 240, 0.04)',
      surfaceHover: 'rgba(232, 232, 240, 0.06)',
      surfaceActive: 'rgba(232, 232, 240, 0.08)',
      surfaceSelected: 'rgba(232, 232, 240, 0.07)',
      accent: '#8B5CF6',
      accentHover: '#A78BFA',
      accentLight: '#4C1D95',
      success: '#10B981',
      warning: '#F59E0B',
      error: '#EF4444',
      info: '#3B82F6',
      overlay: 'rgba(10, 10, 18, 0.8)',
      shadow: 'rgba(0, 0, 0, 0.4)',
      glow: 'rgba(139, 92, 246, 0.3)',
    },
    preview: {
      primary: '#0A0A12',
      secondary: '#12121A',
      accent: '#8B5CF6',
    },
  },
  
  'dark-ocean': {
    name: 'dark-ocean',
    label: 'Ocean',
    mode: 'dark',
    colors: {
      background: '#0C1222',
      backgroundSecondary: '#131B2E',
      backgroundTertiary: '#1A2540',
      text: '#E0E7FF',
      textSecondary: 'rgba(224, 231, 255, 0.85)',
      textMuted: 'rgba(224, 231, 255, 0.6)',
      textFaint: 'rgba(224, 231, 255, 0.4)',
      border: 'rgba(224, 231, 255, 0.08)',
      borderLight: 'rgba(224, 231, 255, 0.04)',
      borderHeavy: 'rgba(224, 231, 255, 0.12)',
      surface: 'rgba(224, 231, 255, 0.05)',
      surfaceHover: 'rgba(224, 231, 255, 0.08)',
      surfaceActive: 'rgba(224, 231, 255, 0.1)',
      surfaceSelected: 'rgba(224, 231, 255, 0.08)',
      accent: '#06B6D4',
      accentHover: '#22D3EE',
      accentLight: '#164E63',
      success: '#10B981',
      warning: '#F59E0B',
      error: '#EF4444',
      info: '#6366F1',
      overlay: 'rgba(12, 18, 34, 0.8)',
      shadow: 'rgba(0, 0, 0, 0.35)',
      glow: 'rgba(6, 182, 212, 0.3)',
    },
    preview: {
      primary: '#0C1222',
      secondary: '#131B2E',
      accent: '#06B6D4',
    },
  },
  
  'dark-forest': {
    name: 'dark-forest',
    label: 'Forest',
    mode: 'dark',
    colors: {
      background: '#0F1410',
      backgroundSecondary: '#161D18',
      backgroundTertiary: '#1E2720',
      text: '#E8F0EB',
      textSecondary: 'rgba(232, 240, 235, 0.85)',
      textMuted: 'rgba(232, 240, 235, 0.6)',
      textFaint: 'rgba(232, 240, 235, 0.4)',
      border: 'rgba(232, 240, 235, 0.08)',
      borderLight: 'rgba(232, 240, 235, 0.04)',
      borderHeavy: 'rgba(232, 240, 235, 0.12)',
      surface: 'rgba(232, 240, 235, 0.05)',
      surfaceHover: 'rgba(232, 240, 235, 0.08)',
      surfaceActive: 'rgba(232, 240, 235, 0.1)',
      surfaceSelected: 'rgba(232, 240, 235, 0.08)',
      accent: '#10B981',
      accentHover: '#34D399',
      accentLight: '#064E3B',
      success: '#22C55E',
      warning: '#F59E0B',
      error: '#EF4444',
      info: '#0EA5E9',
      overlay: 'rgba(15, 20, 16, 0.8)',
      shadow: 'rgba(0, 0, 0, 0.35)',
      glow: 'rgba(16, 185, 129, 0.3)',
    },
    preview: {
      primary: '#0F1410',
      secondary: '#161D18',
      accent: '#10B981',
    },
  },
  
  'dark-sunset': {
    name: 'dark-sunset',
    label: 'Sunset',
    mode: 'dark',
    colors: {
      background: '#1A0A0F',
      backgroundSecondary: '#241018',
      backgroundTertiary: '#2E1620',
      text: '#FFF5F5',
      textSecondary: 'rgba(255, 245, 245, 0.85)',
      textMuted: 'rgba(255, 245, 245, 0.6)',
      textFaint: 'rgba(255, 245, 245, 0.4)',
      border: 'rgba(255, 245, 245, 0.08)',
      borderLight: 'rgba(255, 245, 245, 0.04)',
      borderHeavy: 'rgba(255, 245, 245, 0.12)',
      surface: 'rgba(255, 245, 245, 0.05)',
      surfaceHover: 'rgba(255, 245, 245, 0.08)',
      surfaceActive: 'rgba(255, 245, 245, 0.1)',
      surfaceSelected: 'rgba(255, 245, 245, 0.08)',
      accent: '#F43F5E',
      accentHover: '#FB7185',
      accentLight: '#881337',
      success: '#10B981',
      warning: '#F59E0B',
      error: '#EF4444',
      info: '#3B82F6',
      overlay: 'rgba(26, 10, 15, 0.8)',
      shadow: 'rgba(0, 0, 0, 0.35)',
      glow: 'rgba(244, 63, 94, 0.3)',
    },
    preview: {
      primary: '#1A0A0F',
      secondary: '#241018',
      accent: '#F43F5E',
    },
  },
  
  'dark-dracula': {
    name: 'dark-dracula',
    label: 'Dracula',
    mode: 'dark',
    colors: {
      background: '#282A36',
      backgroundSecondary: '#2D303F',
      backgroundTertiary: '#343746',
      text: '#F8F8F2',
      textSecondary: 'rgba(248, 248, 242, 0.85)',
      textMuted: 'rgba(248, 248, 242, 0.6)',
      textFaint: 'rgba(248, 248, 242, 0.4)',
      border: 'rgba(248, 248, 242, 0.1)',
      borderLight: 'rgba(248, 248, 242, 0.05)',
      borderHeavy: 'rgba(248, 248, 242, 0.15)',
      surface: 'rgba(248, 248, 242, 0.05)',
      surfaceHover: 'rgba(248, 248, 242, 0.08)',
      surfaceActive: 'rgba(248, 248, 242, 0.1)',
      surfaceSelected: 'rgba(248, 248, 242, 0.08)',
      accent: '#BD93F9',
      accentHover: '#CAA9FA',
      accentLight: '#6272A4',
      success: '#50FA7B',
      warning: '#FFB86C',
      error: '#FF5555',
      info: '#8BE9FD',
      overlay: 'rgba(40, 42, 54, 0.85)',
      shadow: 'rgba(0, 0, 0, 0.4)',
      glow: 'rgba(189, 147, 249, 0.3)',
    },
    preview: {
      primary: '#282A36',
      secondary: '#2D303F',
      accent: '#BD93F9',
    },
  },
  
  'dark-nord': {
    name: 'dark-nord',
    label: 'Nord',
    mode: 'dark',
    colors: {
      background: '#2E3440',
      backgroundSecondary: '#3B4252',
      backgroundTertiary: '#434C5E',
      text: '#ECEFF4',
      textSecondary: 'rgba(236, 239, 244, 0.85)',
      textMuted: 'rgba(236, 239, 244, 0.6)',
      textFaint: 'rgba(236, 239, 244, 0.4)',
      border: 'rgba(236, 239, 244, 0.1)',
      borderLight: 'rgba(236, 239, 244, 0.05)',
      borderHeavy: 'rgba(236, 239, 244, 0.15)',
      surface: 'rgba(236, 239, 244, 0.05)',
      surfaceHover: 'rgba(236, 239, 244, 0.08)',
      surfaceActive: 'rgba(236, 239, 244, 0.1)',
      surfaceSelected: 'rgba(236, 239, 244, 0.08)',
      accent: '#88C0D0',
      accentHover: '#8FBCBB',
      accentLight: '#4C566A',
      success: '#A3BE8C',
      warning: '#EBCB8B',
      error: '#BF616A',
      info: '#81A1C1',
      overlay: 'rgba(46, 52, 64, 0.85)',
      shadow: 'rgba(0, 0, 0, 0.35)',
      glow: 'rgba(136, 192, 208, 0.3)',
    },
    preview: {
      primary: '#2E3440',
      secondary: '#3B4252',
      accent: '#88C0D0',
    },
  },
}

export const DEFAULT_THEME = THEMES['dark-default']

// Helper function to get theme colors
export function getThemeColors(themeName: string): ThemeColors {
  return THEMES[themeName]?.colors || DEFAULT_THEME.colors
}

// Helper function to get theme mode
export function getThemeMode(themeName: string): ThemeMode {
  return THEMES[themeName]?.mode || 'dark'
}

// Get all themes grouped by mode
export function getThemesByMode(): { light: Theme[]; dark: Theme[] } {
  const light: Theme[] = []
  const dark: Theme[] = []
  
  Object.values(THEMES).forEach(theme => {
    if (theme.mode === 'light') {
      light.push(theme)
    } else {
      dark.push(theme)
    }
  })
  
  return { light, dark }
}

// Get all themes as array
export function getAllThemes(): Theme[] {
  return Object.values(THEMES)
}

// Convert master theme colors to store theme colors format
export function convertToStoreColors(colors: ThemeColors, isDark: boolean): StoreThemeColors {
  return {
    bg: colors.background,
    bgSecondary: colors.backgroundSecondary,
    bgTertiary: colors.backgroundTertiary,
    bgHover: colors.surfaceHover,
    bgActive: colors.surfaceActive,
    text: colors.text,
    textSecondary: colors.textSecondary,
    textMuted: colors.textMuted,
    textFaint: colors.textFaint,
    border: colors.border,
    borderLight: colors.borderLight,
    borderFocus: colors.accent,
    accent: colors.accent,
    accentHover: colors.accentHover,
    accentLight: colors.accentLight,
    accentDark: colors.accentHover,
    success: colors.success,
    warning: colors.warning,
    error: colors.error,
    info: colors.info,
    shadow: colors.shadow,
    overlay: colors.overlay,
    glass: isDark ? 'rgba(30, 30, 40, 0.8)' : 'rgba(255, 255, 255, 0.9)',
  }
}
