/**
 * Course Theme Configuration
 * 
 * This file defines the available themes for course previews and lesson circles.
 * Each theme includes color palettes, animation types, and layout templates.
 */

export type ThemeVariant = 'primary' | 'secondary' | 'accent';
export type AnimationType = 'float' | 'pulse' | 'none';
export type LayoutTemplate = 'grid' | 'spiral' | 'free';

export interface ThemeConfig {
  id: string;
  name: string;
  description: string;
  colors: {
    [key in ThemeVariant]: {
      background: string;
      foreground: string;
      border: string;
      hover: string;
      glow?: string;
    }
  };
  animation: AnimationType;
  layout: LayoutTemplate;
  iconStyle: 'flat' | 'outlined' | 'pixel' | 'gradient';
  circleSize: 'small' | 'medium' | 'large';
  borderThickness: 'thin' | 'medium' | 'thick';
  stateOpacity: {
    locked: number;
    completed: number;
    active: number;
  };
  thumbnail?: string;
}

// Theme definitions
export const themes: ThemeConfig[] = [
  {
    id: 'classic',
    name: 'Classic',
    description: 'Simple, clean design with flat colors',
    colors: {
      primary: {
        background: '#f8fafc',
        foreground: '#1e293b',
        border: '#e2e8f0',
        hover: '#f1f5f9'
      },
      secondary: {
        background: '#f0f9ff',
        foreground: '#0369a1',
        border: '#bae6fd',
        hover: '#e0f2fe'
      },
      accent: {
        background: '#fef3c7',
        foreground: '#92400e',
        border: '#fde68a',
        hover: '#fef9c3'
      }
    },
    animation: 'none',
    layout: 'grid',
    iconStyle: 'flat',
    circleSize: 'medium',
    borderThickness: 'thin',
    stateOpacity: {
      locked: 0.5,
      completed: 1,
      active: 1
    }
  },
  {
    id: 'galaxy',
    name: 'Galaxy',
    description: 'Space-themed with glow effects and parallax',
    colors: {
      primary: {
        background: '#0f172a',
        foreground: '#e2e8f0',
        border: '#1e293b',
        hover: '#1e293b',
        glow: '#38bdf8'
      },
      secondary: {
        background: '#020617',
        foreground: '#e0f2fe',
        border: '#0f172a',
        hover: '#0f172a',
        glow: '#818cf8'
      },
      accent: {
        background: '#581c87',
        foreground: '#fae8ff',
        border: '#701a75',
        hover: '#701a75',
        glow: '#d946ef'
      }
    },
    animation: 'float',
    layout: 'spiral',
    iconStyle: 'gradient',
    circleSize: 'large',
    borderThickness: 'medium',
    stateOpacity: {
      locked: 0.3,
      completed: 1,
      active: 1
    }
  },
  {
    id: 'pixel',
    name: 'Pixel',
    description: '8-bit retro style with pixel art elements',
    colors: {
      primary: {
        background: '#fafafa',
        foreground: '#171717',
        border: '#404040',
        hover: '#f5f5f5'
      },
      secondary: {
        background: '#ecfdf5',
        foreground: '#065f46',
        border: '#34d399',
        hover: '#d1fae5'
      },
      accent: {
        background: '#fef2f2',
        foreground: '#991b1b',
        border: '#f87171',
        hover: '#fee2e2'
      }
    },
    animation: 'pulse',
    layout: 'grid',
    iconStyle: 'pixel',
    circleSize: 'small',
    borderThickness: 'thick',
    stateOpacity: {
      locked: 0.6,
      completed: 1,
      active: 1
    }
  }
];

// Get a theme by ID
export const getThemeById = (id: string): ThemeConfig => {
  const theme = themes.find(t => t.id === id);
  return theme || themes[0]; // Return default theme if not found
};

// Default theme ID
export const defaultThemeId = 'classic';