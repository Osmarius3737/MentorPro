/**
 * Course Theme Configuration
 * 
 * This file defines the available themes for course previews and lesson circles.
 * Each theme includes color palettes, animation types, and layout templates.
 */

// Theme type definitions
export type ThemeVariant = 'primary' | 'secondary' | 'accent';
export type AnimationType = 'float' | 'pulse' | 'none';
export type LayoutTemplate = 'grid' | 'spiral' | 'free';

// Theme configuration interface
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

// Available themes
export const themes: ThemeConfig[] = [
  {
    id: 'classic',
    name: 'Classic',
    description: 'Traditional learning interface with clean and minimal design',
    colors: {
      primary: {
        background: '#ffffff',
        foreground: '#111827',
        border: '#e5e7eb',
        hover: '#f3f4f6'
      },
      secondary: {
        background: '#f9fafb',
        foreground: '#374151',
        border: '#e5e7eb',
        hover: '#f3f4f6'
      },
      accent: {
        background: '#4f46e5',
        foreground: '#ffffff',
        border: '#4338ca',
        hover: '#4338ca'
      }
    },
    animation: 'none',
    layout: 'grid',
    iconStyle: 'flat',
    circleSize: 'medium',
    borderThickness: 'thin',
    stateOpacity: {
      locked: 0.6,
      completed: 1,
      active: 1
    }
  },
  {
    id: 'dark',
    name: 'Dark Mode',
    description: 'Sleek dark interface that is easy on the eyes',
    colors: {
      primary: {
        background: '#1f2937',
        foreground: '#f9fafb',
        border: '#374151',
        hover: '#374151'
      },
      secondary: {
        background: '#111827',
        foreground: '#e5e7eb',
        border: '#374151',
        hover: '#374151'
      },
      accent: {
        background: '#8b5cf6',
        foreground: '#ffffff',
        border: '#7c3aed',
        hover: '#7c3aed'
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
    description: 'Space-inspired theme with glowing elements and cosmic colors',
    colors: {
      primary: {
        background: '#0f172a',
        foreground: '#f8fafc',
        border: '#334155',
        hover: '#1e293b',
        glow: '#38bdf8'
      },
      secondary: {
        background: '#1e293b',
        foreground: '#e2e8f0',
        border: '#334155',
        hover: '#334155',
        glow: '#818cf8'
      },
      accent: {
        background: '#8b5cf6',
        foreground: '#ffffff',
        border: '#7c3aed',
        hover: '#6d28d9',
        glow: '#a78bfa'
      }
    },
    animation: 'float',
    layout: 'spiral',
    iconStyle: 'gradient',
    circleSize: 'large',
    borderThickness: 'thin',
    stateOpacity: {
      locked: 0.4,
      completed: 1,
      active: 1
    }
  },
  {
    id: 'sunset',
    name: 'Sunset',
    description: 'Warm color palette inspired by dusk skies',
    colors: {
      primary: {
        background: '#fffbeb',
        foreground: '#1e293b',
        border: '#fcd34d',
        hover: '#fef3c7'
      },
      secondary: {
        background: '#fef3c7',
        foreground: '#1e293b',
        border: '#fcd34d',
        hover: '#fde68a'
      },
      accent: {
        background: '#f97316',
        foreground: '#ffffff',
        border: '#ea580c',
        hover: '#ea580c'
      }
    },
    animation: 'pulse',
    layout: 'grid',
    iconStyle: 'flat',
    circleSize: 'medium',
    borderThickness: 'medium',
    stateOpacity: {
      locked: 0.5,
      completed: 1,
      active: 1
    }
  },
  {
    id: 'pixel',
    name: 'Pixel Art',
    description: 'Retro-inspired design with blocky elements',
    colors: {
      primary: {
        background: '#f0f9ff',
        foreground: '#083344',
        border: '#67e8f9',
        hover: '#e0f2fe'
      },
      secondary: {
        background: '#e0f2fe',
        foreground: '#083344',
        border: '#67e8f9',
        hover: '#bae6fd'
      },
      accent: {
        background: '#06b6d4',
        foreground: '#f0fdfa',
        border: '#22d3ee',
        hover: '#0891b2'
      }
    },
    animation: 'none',
    layout: 'grid',
    iconStyle: 'pixel',
    circleSize: 'small',
    borderThickness: 'thick',
    stateOpacity: {
      locked: 0.5,
      completed: 1,
      active: 1
    }
  }
];

// Helper function to get a theme by ID
export const getThemeById = (id: string): ThemeConfig => {
  const theme = themes.find(theme => theme.id === id);
  if (!theme) {
    return themes[0]; // Return default theme if not found
  }
  return theme;
};

// Default theme ID
export const defaultThemeId = 'classic';