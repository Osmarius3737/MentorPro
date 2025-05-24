import React, { createContext, useContext, useState, useEffect } from 'react';

export interface LessonViewTheme {
  id: string;
  name: string;
  settings: {
    colorPalette: 'fixed' | 'dynamic';
    animationLevel: 'minimal' | 'medium' | 'high';
    layoutEngine: 'grid' | 'free' | 'organic';
  };
}

interface ThemeContextType {
  currentTheme: string;
  setCurrentTheme: (themeId: string) => void;
  availableThemes: LessonViewTheme[];
  userPreferences: {
    colorPalette?: string[];
    animationIntensity?: number;
    layoutDensity?: 'compact' | 'normal' | 'spacious';
  };
  updateUserPreferences: (preferences: any) => void;
}

// Define our default themes
const defaultThemes: LessonViewTheme[] = [
  {
    id: 'classic',
    name: 'Classic',
    settings: {
      colorPalette: 'fixed',
      animationLevel: 'minimal',
      layoutEngine: 'grid'
    }
  },
  {
    id: 'galaxy',
    name: 'Galaxy',
    settings: {
      colorPalette: 'dynamic',
      animationLevel: 'high',
      layoutEngine: 'organic'
    }
  },
  {
    id: 'pixel',
    name: 'Pixel RPG',
    settings: {
      colorPalette: 'fixed',
      animationLevel: 'medium',
      layoutEngine: 'grid'
    }
  },
  {
    id: 'dna',
    name: 'DNA',
    settings: {
      colorPalette: 'dynamic',
      animationLevel: 'high',
      layoutEngine: 'organic'
    }
  }
];

const defaultUserPreferences = {
  colorPalette: [],
  animationIntensity: 0.5,
  layoutDensity: 'normal' as 'compact' | 'normal' | 'spacious'
};

const ThemeContext = createContext<ThemeContextType>({
  currentTheme: 'classic',
  setCurrentTheme: () => {},
  availableThemes: defaultThemes,
  userPreferences: defaultUserPreferences,
  updateUserPreferences: () => {}
});

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentTheme, setCurrentTheme] = useState('classic');
  const [availableThemes] = useState<LessonViewTheme[]>(defaultThemes);
  const [userPreferences, setUserPreferences] = useState(defaultUserPreferences);

  useEffect(() => {
    // Load user's theme preference from localStorage on component mount
    const savedTheme = localStorage.getItem('userTheme');
    if (savedTheme) {
      setCurrentTheme(savedTheme);
    }
    
    // Load user's preferences from localStorage
    const savedPreferences = localStorage.getItem('themePreferences');
    if (savedPreferences) {
      try {
        setUserPreferences(JSON.parse(savedPreferences));
      } catch (e) {
        console.error('Error parsing saved theme preferences', e);
      }
    }
  }, []);

  const updateTheme = (themeId: string) => {
    setCurrentTheme(themeId);
    localStorage.setItem('userTheme', themeId);
  };

  const updateUserPreferences = (preferences: any) => {
    const newPreferences = { ...userPreferences, ...preferences };
    setUserPreferences(newPreferences);
    localStorage.setItem('themePreferences', JSON.stringify(newPreferences));
  };

  return (
    <ThemeContext.Provider 
      value={{ 
        currentTheme, 
        setCurrentTheme: updateTheme, 
        availableThemes,
        userPreferences,
        updateUserPreferences 
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);