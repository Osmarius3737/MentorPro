import React, { createContext, useState, useContext, useEffect } from 'react';
import { ThemeConfig, getThemeById, defaultThemeId } from './courseThemes';

// Theme context type definition
interface ThemeContextType {
  currentThemeId: string;
  currentTheme: ThemeConfig;
  setTheme: (themeId: string) => void;
}

// Create context with default values
const ThemeContext = createContext<ThemeContextType>({
  currentThemeId: defaultThemeId,
  currentTheme: getThemeById(defaultThemeId),
  setTheme: () => {},
});

// Theme provider component
export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Get theme from localStorage or use default
  const [currentThemeId, setCurrentThemeId] = useState<string>(() => {
    const savedTheme = localStorage.getItem('course-theme');
    return savedTheme || defaultThemeId;
  });

  const currentTheme = getThemeById(currentThemeId);

  // Update theme in localStorage when changed
  useEffect(() => {
    localStorage.setItem('course-theme', currentThemeId);
  }, [currentThemeId]);

  // Theme setter function
  const setTheme = (themeId: string) => {
    setCurrentThemeId(themeId);
  };

  return (
    <ThemeContext.Provider value={{ currentThemeId, currentTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

// Custom hook for using the theme context
export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};