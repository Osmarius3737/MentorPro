import React from 'react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Sparkles, Palette } from 'lucide-react';
import { useTheme } from '@/theme/ThemeContext';
import { themes } from '@/theme/courseThemes';

export const ThemeSwitcher = () => {
  const { currentThemeId, setTheme } = useTheme();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Palette className="h-4 w-4" />
          <span>Theme</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>Choose Theme</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {themes.map((theme) => (
          <DropdownMenuItem
            key={theme.id}
            className={`flex items-center gap-2 ${
              theme.id === currentThemeId ? 'bg-accent text-accent-foreground' : ''
            }`}
            onClick={() => setTheme(theme.id)}
          >
            <div 
              className="h-4 w-4 rounded-full" 
              style={{ 
                background: theme.colors.primary.background,
                border: `1px solid ${theme.colors.primary.border}` 
              }}
            />
            <span>{theme.name}</span>
            {theme.id === currentThemeId && (
              <Sparkles className="ml-auto h-4 w-4" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default ThemeSwitcher;