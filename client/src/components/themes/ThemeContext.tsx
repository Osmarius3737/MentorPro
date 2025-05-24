import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

// Available theme options
export type ThemeType = 'classic' | 'galaxy' | 'pixel' | 'dna';

// User theme preferences
interface ThemePreferences {
  visualizationTheme: ThemeType;
  animationEnabled: boolean;
  highContrast: boolean;
}

// Theme context state
interface ThemeContextType {
  currentTheme: ThemeType;
  userPreferences: ThemePreferences;
  updateTheme: (theme: ThemeType) => void;
  updatePreferences: (preferences: Partial<ThemePreferences>) => void;
}

// Default theme preferences
const defaultPreferences: ThemePreferences = {
  visualizationTheme: 'galaxy', // Galaxy is the default theme
  animationEnabled: true,
  highContrast: false,
};

// Create the context with default values
const ThemeContext = createContext<ThemeContextType>({
  currentTheme: 'galaxy',
  userPreferences: defaultPreferences,
  updateTheme: () => {},
  updatePreferences: () => {},
});

// Custom hook to use the theme context
export const useTheme = () => useContext(ThemeContext);

// Theme provider component
export const ThemeProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // State for theme preferences
  const [preferences, setPreferences] = useState<ThemePreferences>(() => {
    // Try to load saved preferences from localStorage
    const savedPreferences = localStorage.getItem('themePreferences');
    return savedPreferences ? JSON.parse(savedPreferences) : defaultPreferences;
  });

  // Update the stored preferences when they change
  useEffect(() => {
    localStorage.setItem('themePreferences', JSON.stringify(preferences));
  }, [preferences]);

  // Function to update just the theme
  const updateTheme = (theme: ThemeType) => {
    setPreferences(prev => ({
      ...prev,
      visualizationTheme: theme
    }));
  };

  // Function to update any preference
  const updatePreferences = (newPreferences: Partial<ThemePreferences>) => {
    setPreferences(prev => ({
      ...prev,
      ...newPreferences
    }));
  };

  // Context value
  const value = {
    currentTheme: preferences.visualizationTheme,
    userPreferences: preferences,
    updateTheme,
    updatePreferences,
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

export default ThemeContext;