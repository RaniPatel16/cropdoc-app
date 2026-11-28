import { Platform } from 'react-native';

/**
 * CropDoc - Application Design Theme
 * Defines all colors, fonts, spacing, and styling constants used across the app.
 */
export const Palette = {
  // Primary Agricultural Theme Colors
  appBackground: '#F7FBF7',
  cardBackground: '#FFFFFF',
  lightGreen: '#EDF6EE',
  pastelGreen: '#DCEEDD',
  softSage: '#B9D9BD',
  primaryGreen: '#72AD7C', // Natural leaf green
  activeGreen: '#4F9560',
  darkGreen: '#326B42',    // Natural foliage dark green
  primaryText: '#263D2C',
  secondaryText: '#718575',
  border: '#E2EBE2',
  disabled: '#DCEEDD',

  // Status Colors (Success, Warnings, Errors)
  success: '#4F9560',
  warning: '#E7A43B',
  error: '#D9534F',
  info: '#3D85A8',

  // Additional Styling Helpers
  forestGreen: '#326B42',
  freshGreen: '#72AD7C',
  softMint: '#EDF6EE',
  warmCream: '#F7FBF7',
  white: '#FFFFFF',
  mutedText: '#718575',
  cardSurface: '#FFFFFF',
  cardMuted: '#EDF6EE',
  borderLight: '#EDF4EF',
  backdrop: 'rgba(38, 61, 44, 0.45)',
} as const;

export const Colors = {
  light: {
    text: Palette.primaryText,
    textSecondary: Palette.secondaryText,
    background: Palette.appBackground,
    backgroundElement: Palette.lightGreen,
    backgroundSelected: Palette.pastelGreen,
    surface: Palette.cardBackground,
    surfaceMuted: Palette.lightGreen,
    primary: Palette.primaryGreen,
    accent: Palette.activeGreen,
    accentSoft: Palette.softSage,
    border: Palette.border,
    success: Palette.success,
    warning: Palette.warning,
    error: Palette.error,
  },
  dark: {
    text: '#F0F6F2',
    textSecondary: '#A2B3A8',
    background: '#142118',
    backgroundElement: '#1D3024',
    backgroundSelected: '#263D2C',
    surface: '#1D3024',
    surfaceMuted: '#263D2C',
    primary: Palette.primaryGreen,
    accent: Palette.activeGreen,
    accentSoft: '#326B42',
    border: '#2E4735',
    success: Palette.success,
    warning: Palette.warning,
    error: Palette.error,
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    sans: 'System',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  android: {
    sans: 'Roboto',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  default: {
    sans: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
});

export const Typography = {
  sizes: {
    xs: 11,
    sm: 13,
    base: 15,
    md: 17,
    lg: 20,
    xl: 24,
    '2xl': 28,
    '3xl': 34,
  },
  weights: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
    heavy: '800' as const,
    black: '900' as const,
  },
  lineHeights: {
    tight: 1.15,
    normal: 1.4,
    relaxed: 1.6,
  },
  families: Fonts,
};

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,

  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  '4xl': 40,
  '5xl': 48,
} as const;

export const BorderRadius = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 28,
  pill: 9999,
} as const;

export const Shadows = {
  subtle: Platform.select({
    web: {
      boxShadow: '0 1px 3px rgba(38, 61, 44, 0.06)',
    },
    default: {
      shadowColor: Palette.darkGreen,
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 3,
      elevation: 1,
    },
  }),
  card: Platform.select({
    web: {
      boxShadow: '0 2px 8px rgba(38, 61, 44, 0.07)',
    },
    default: {
      shadowColor: Palette.darkGreen,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.07,
      shadowRadius: 6,
      elevation: 2,
    },
  }),
  elevated: Platform.select({
    web: {
      boxShadow: '0 6px 20px rgba(38, 61, 44, 0.10)',
    },
    default: {
      shadowColor: Palette.darkGreen,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.10,
      shadowRadius: 12,
      elevation: 4,
    },
  }),
  floating: Platform.select({
    web: {
      boxShadow: '0 10px 30px rgba(38, 61, 44, 0.15)',
    },
    default: {
      shadowColor: Palette.darkGreen,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.15,
      shadowRadius: 18,
      elevation: 8,
    },
  }),
};

export const Breakpoints = {
  mobile: 768,
  tablet: 1024,
  desktop: 1200,
  maxContentWidth: 1120,
  authCardWidth: 460,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = Breakpoints.maxContentWidth;
