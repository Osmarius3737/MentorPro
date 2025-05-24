import React, { createContext, useContext, useState, useEffect } from 'react';
import { ThemeConfig, defaultThemeId, getThemeById } from './courseThemes';

interface ThemeContextType {
  currentThemeId: string;
  currentTheme: ThemeConfig;
  setTheme: (themeId: string) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentThemeId, setCurrentThemeId] = useState<string>(defaultThemeId);
  const [currentTheme, setCurrentTheme] = useState<ThemeConfig>(getThemeById(defaultThemeId));

  // Load saved theme from local storage on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem('course-theme-id');
    if (savedTheme) {
      setCurrentThemeId(savedTheme);
      setCurrentTheme(getThemeById(savedTheme));
    }
  }, []);

  // Function to change the theme
  const setTheme = (themeId: string) => {
    setCurrentThemeId(themeId);
    setCurrentTheme(getThemeById(themeId));
    localStorage.setItem('course-theme-id', themeId);
  };

  const value = {
    currentThemeId,
    currentTheme,
    setTheme
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

// Custom hook to use the theme context
export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  
  return context;
};