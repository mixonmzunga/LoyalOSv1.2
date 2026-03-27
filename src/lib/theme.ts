// Theme Types and Configurations

export type ThemeMode = 'light' | 'dark' | 'system'
export type ThemeAccent = 'orange' | 'purple' | 'blue' | 'green' | 'pink' | 'red' | 'yellow' | 'teal'

export interface ThemeConfig {
  mode: ThemeMode
  accent: ThemeAccent
  customAccent?: string
  fontSize: 'small' | 'medium' | 'large'
  borderRadius: 'none' | 'small' | 'medium' | 'large' | 'full'
  animations: boolean
  transparency: boolean
  blur: boolean
}

export interface ThemeColors {
  // Base colors
  bg: string
  bgSecondary: string
  bgTertiary: string
  bgHover: string
  bgActive: string
  
  // Text colors
  text: string
  textSecondary: string
  textMuted: string
  textFaint: string
  
  // Border colors
  border: string
  borderLight: string
  borderFocus: string
  
  // Accent colors
  accent: string
  accentHover: string
  accentLight: string
  accentDark: string
  
  // Status colors
  success: string
  warning: string
  error: string
  info: string
  
  // Special
  shadow: string
  overlay: string
  glass: string
}

// Accent color definitions
export const ACCENT_COLORS: Record<ThemeAccent, { primary: string; light: string; dark: string }> = {
  orange: { primary: '#f97316', light: '#fb923c', dark: '#ea580c' },
  purple: { primary: '#8B5CF6', light: '#a78bfa', dark: '#7c3aed' },
  blue: { primary: '#3B82F6', light: '#60a5fa', dark: '#2563eb' },
  green: { primary: '#10B981', light: '#34d399', dark: '#059669' },
  pink: { primary: '#EC4899', light: '#f472b6', dark: '#db2777' },
  red: { primary: '#EF4444', light: '#f87171', dark: '#dc2626' },
  yellow: { primary: '#F59E0B', light: '#fbbf24', dark: '#d97706' },
  teal: { primary: '#14B8A6', light: '#2dd4bf', dark: '#0d9488' },
}

// Generate theme colors based on mode and accent
export function generateThemeColors(mode: 'light' | 'dark', accent: ThemeAccent, customAccent?: string): ThemeColors {
  const accentColor = customAccent || ACCENT_COLORS[accent].primary
  const accentLight = customAccent ? `${customAccent}cc` : ACCENT_COLORS[accent].light
  const accentDark = customAccent ? `${customAccent}cc` : ACCENT_COLORS[accent].dark
  
  if (mode === 'dark') {
    return {
      // Base colors
      bg: '#0D0D14',
      bgSecondary: '#16161E',
      bgTertiary: '#1E1E28',
      bgHover: 'rgba(255, 255, 255, 0.05)',
      bgActive: 'rgba(255, 255, 255, 0.1)',
      
      // Text colors
      text: '#FFFFFF',
      textSecondary: 'rgba(255, 255, 255, 0.7)',
      textMuted: 'rgba(255, 255, 255, 0.5)',
      textFaint: 'rgba(255, 255, 255, 0.4)',
      
      // Border colors
      border: 'rgba(255, 255, 255, 0.08)',
      borderLight: 'rgba(255, 255, 255, 0.06)',
      borderFocus: accentColor,
      
      // Accent colors
      accent: accentColor,
      accentHover: accentLight,
      accentLight: `${accentColor}20`,
      accentDark: accentDark,
      
      // Status colors
      success: '#10B981',
      warning: '#F59E0B',
      error: '#EF4444',
      info: '#3B82F6',
      
      // Special
      shadow: 'rgba(0, 0, 0, 0.5)',
      overlay: 'rgba(0, 0, 0, 0.6)',
      glass: 'rgba(30, 30, 40, 0.8)',
    }
  } else {
    return {
      // Base colors
      bg: '#FFFFFF',
      bgSecondary: '#F8F8F8',
      bgTertiary: '#F0F0F0',
      bgHover: 'rgba(0, 0, 0, 0.03)',
      bgActive: 'rgba(0, 0, 0, 0.05)',
      
      // Text colors
      text: '#1A1A1A',
      textSecondary: 'rgba(0, 0, 0, 0.7)',
      textMuted: 'rgba(0, 0, 0, 0.5)',
      textFaint: 'rgba(0, 0, 0, 0.4)',
      
      // Border colors
      border: 'rgba(0, 0, 0, 0.08)',
      borderLight: 'rgba(0, 0, 0, 0.05)',
      borderFocus: accentColor,
      
      // Accent colors
      accent: accentColor,
      accentHover: accentDark,
      accentLight: `${accentColor}15`,
      accentDark: accentDark,
      
      // Status colors
      success: '#059669',
      warning: '#D97706',
      error: '#DC2626',
      info: '#2563EB',
      
      // Special
      shadow: 'rgba(0, 0, 0, 0.1)',
      overlay: 'rgba(0, 0, 0, 0.3)',
      glass: 'rgba(255, 255, 255, 0.9)',
    }
  }
}

// Font size values
export const FONT_SIZES = {
  small: { base: '14px', sm: '12px', lg: '16px', xl: '18px', '2xl': '20px' },
  medium: { base: '16px', sm: '14px', lg: '18px', xl: '20px', '2xl': '24px' },
  large: { base: '18px', sm: '16px', lg: '20px', xl: '22px', '2xl': '28px' },
}

// Border radius values
export const BORDER_RADIUS = {
  none: '0px',
  small: '4px',
  medium: '8px',
  large: '12px',
  full: '9999px',
}

// Default theme configuration
export const DEFAULT_THEME: ThemeConfig = {
  mode: 'dark',
  accent: 'orange',
  fontSize: 'medium',
  borderRadius: 'medium',
  animations: true,
  transparency: true,
  blur: true,
}
