import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type ThemeType = 'galaxy' | 'pixelrpg' | 'dna' | 'standard' | 'livingcircles' | 'riverofcircles' | 'garden';
type DensityType = 'compact' | 'comfortable' | 'spacious';

interface ThemeContextType {
  theme: ThemeType;
  setTheme: (theme: ThemeType) => void;
  animations: boolean;
  setAnimations: (enabled: boolean) => void;
  highContrast: boolean;
  setHighContrast: (enabled: boolean) => void;
  density: DensityType;
  setDensity: (density: DensityType) => void;
}

const defaultThemeContext: ThemeContextType = {
  theme: 'galaxy',
  setTheme: () => {},
  animations: true,
  setAnimations: () => {},
  highContrast: false,
  setHighContrast: () => {},
  density: 'comfortable',
  setDensity: () => {}
};

const ThemeContext = createContext<ThemeContextType>(defaultThemeContext);

export const useTheme = () => useContext(ThemeContext);

interface ThemeProviderProps {
  children: ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  // Load theme settings from localStorage or use defaults
  const [theme, setThemeState] = useState<ThemeType>(() => {
    const savedTheme = localStorage.getItem('theme');
    return (savedTheme as ThemeType) || 'galaxy';
  });
  
  const [animations, setAnimationsState] = useState<boolean>(() => {
    const savedAnimations = localStorage.getItem('animations');
    return savedAnimations ? savedAnimations === 'true' : true;
  });
  
  const [highContrast, setHighContrastState] = useState<boolean>(() => {
    const savedHighContrast = localStorage.getItem('highContrast');
    return savedHighContrast ? savedHighContrast === 'true' : false;
  });
  
  const [density, setDensityState] = useState<DensityType>(() => {
    const savedDensity = localStorage.getItem('density');
    return (savedDensity as DensityType) || 'comfortable';
  });

  // Save theme settings to localStorage when they change
  useEffect(() => {
    localStorage.setItem('theme', theme);
  }, [theme]);
  
  useEffect(() => {
    localStorage.setItem('animations', animations.toString());
  }, [animations]);
  
  useEffect(() => {
    localStorage.setItem('highContrast', highContrast.toString());
  }, [highContrast]);
  
  useEffect(() => {
    localStorage.setItem('density', density);
  }, [density]);

  // Apply high contrast mode to the document
  useEffect(() => {
    if (highContrast) {
      document.documentElement.classList.add('high-contrast');
    } else {
      document.documentElement.classList.remove('high-contrast');
    }
  }, [highContrast]);

  // Wrapper functions to set state
  const setTheme = (newTheme: ThemeType) => {
    setThemeState(newTheme);
  };
  
  const setAnimations = (enabled: boolean) => {
    setAnimationsState(enabled);
  };
  
  const setHighContrast = (enabled: boolean) => {
    setHighContrastState(enabled);
  };
  
  const setDensity = (newDensity: DensityType) => {
    setDensityState(newDensity);
  };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        setTheme,
        animations,
        setAnimations,
        highContrast,
        setHighContrast,
        density,
        setDensity
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export default ThemeProvider;